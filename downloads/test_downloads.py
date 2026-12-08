"""Isolated security and lifecycle tests; no production data or public fixtures."""
import io
import os
from pathlib import Path
import re
import sqlite3
import tempfile
import time
import unittest
from unittest.mock import patch
import zipfile
from contextlib import closing

from app import create_app
from werkzeug.security import generate_password_hash
from PIL import Image


class DownloadsTests(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.root = Path(self.tmp.name)
        self.app = create_app(dict(TESTING=True, SECRET_KEY="test-key-" * 8,
            ADMIN_HASH=generate_password_hash("test-admin-password"), DATA_DIR=self.tmp.name,
            USE_ACCEL=False, SESSION_COOKIE_SECURE=False))
        self.client = self.app.test_client()
        self.guest = self.app.test_client()

    def tearDown(self):
        self.tmp.cleanup()

    def csrf(self, client=None, url="/downloads/admin/login"):
        client = client or self.client
        response = client.get(url)
        token = re.search(rb'name="csrf" value="([^"]+)"', response.data)
        if token:
            return token[1].decode()
        with client.session_transaction() as session:
            return session["csrf"]

    def login(self):
        token = self.csrf()
        response = self.client.post("/downloads/admin/login", data=dict(csrf=token, username="admin", password="test-admin-password"))
        self.assertEqual(response.status_code, 303)
        return self.csrf(url="/downloads/admin/new")

    def apk(self, suffix=b"one"):
        # Structural fixture only. Signature subprocess is mocked in unit tests;
        # integration tests require an actual, externally signed APK.
        data = io.BytesIO()
        with zipfile.ZipFile(data, "w") as archive:
            archive.writestr(zipfile.ZipInfo("AndroidManifest.xml"), b"\x03\x00\x08\x00" + b"\x00" * 128)
            archive.writestr(zipfile.ZipInfo("classes.dex"), suffix)
        return data.getvalue()

    def create(self, **overrides):
        token = self.login()
        fields = dict(csrf=token, name="Isolated test", version="1.0", channel="trial", client="test",
            slug="isolated-test", enabled="1", password="client-pass", apk=(io.BytesIO(self.apk()), "app.apk"))
        fields.update(overrides)
        with patch("app.subprocess.run") as signer:
            signer.return_value.returncode = 0
            response = self.client.post("/downloads/admin/new", data=fields)
        self.assertEqual(response.status_code, 303, response.data.decode())
        return token

    def row(self):
        with closing(sqlite3.connect(self.root / "downloads.sqlite3")) as db:
            db.row_factory = sqlite3.Row
            return dict(db.execute("SELECT * FROM apps").fetchone())

    def test_auth_csrf_and_no_leak(self):
        self.assertEqual(self.guest.get("/downloads/admin").status_code, 303)
        self.assertEqual(self.guest.post("/downloads/admin/new", data=b"unparsed body").status_code, 303)
        self.assertEqual(self.guest.post("/downloads/admin/login", data={}).status_code, 403)
        token = self.login()
        self.assertEqual(self.client.post("/downloads/admin/new", data={"csrf": token}, headers={"Origin":"https://evil.example"}).status_code, 403)
        self.assertEqual(self.client.post("/downloads/admin/login",data={"csrf":token,"password":"x"*20000}).status_code,413)
        self.create()
        self.assertNotIn(b"Isolated test", self.guest.get("/downloads").data)
        for method in (self.guest.get, self.guest.head):
            self.assertEqual(method("/downloads/isolated-test/file").status_code, 403)
        response = self.guest.get("/downloads/isolated-test")
        self.assertIn("noindex", response.headers["X-Robots-Tag"])
        self.assertIn("no-store", response.headers["Cache-Control"])
        self.assertNotIn(self.row()["file"].encode(), response.data)

    def test_lifecycle_replacement_revocation_expiry_delete(self):
        token = self.create()
        page = "/downloads/isolated-test"
        guest_csrf = self.csrf(self.guest, page)
        self.assertEqual(self.guest.post(page, data=dict(csrf=guest_csrf,password="wrong")).status_code, 403)
        self.assertEqual(self.guest.post(page, data=dict(csrf=guest_csrf,password="client-pass")).status_code, 303)
        with self.guest.get(page+"/file") as response:
            self.assertEqual(response.data, self.apk())
            self.assertIn("attachment", response.headers["Content-Disposition"])
        with self.guest.head(page+"/file") as response:
            self.assertEqual(response.status_code, 200)
        with self.guest.get(page+"/file", headers={"Range":"bytes=0-31"}) as response:
            self.assertEqual(response.status_code, 206)
            self.assertEqual(response.data, self.apk()[:32])
        self.assertEqual(self.row()["downloads"], 1)
        old_file = self.row()["file"]
        fields = dict(csrf=token,name="Isolated test", version="2.0",channel="final",enabled="1",
            apk=(io.BytesIO(self.apk(b"two")),"replacement.apk"))
        with patch("app.subprocess.run") as signer:
            signer.return_value.returncode=0
            self.assertEqual(self.client.post("/downloads/admin/isolated-test",data=fields).status_code,303)
        self.assertFalse((self.root/"files"/old_file).exists())
        self.assertEqual(self.row()["downloads"],1)
        self.assertEqual(self.guest.get(page+"/file").status_code,403)
        guest_csrf=self.csrf(self.guest,page)
        self.guest.post(page,data=dict(csrf=guest_csrf,password="client-pass"))
        with self.guest.get(page+"/file") as response:
            self.assertEqual(response.data,self.apk(b"two"))
        fields.pop("apk")
        fields["enabled"]=""
        self.client.post("/downloads/admin/isolated-test",data=fields)
        self.assertEqual(self.guest.get(page).status_code,404)
        self.assertEqual(self.guest.get(page+"/file").status_code,404)
        fields["enabled"]="1"
        fields["expires"]="2020-01-01T00:00"
        self.client.post("/downloads/admin/isolated-test",data=fields)
        self.assertEqual(self.guest.get(page+"/file").status_code,404)
        self.assertEqual(self.client.post("/downloads/admin/isolated-test/delete",data=dict(csrf=token,confirm="wrong")).status_code,400)
        self.assertEqual(self.client.post("/downloads/admin/isolated-test/delete",data=dict(csrf=token,confirm="DELETE")).status_code,303)
        self.assertEqual(list((self.root/"files").iterdir()),[])

    def test_reject_invalid_unsigned_and_logo_xss(self):
        token=self.login()
        for data,filename,code in [(b"<script>bad</script>","evil.apk",0),(self.apk(),"evil.php",0),(self.apk(),"unsigned.apk",1)]:
            fields=dict(csrf=token,name="test",version="1",channel="trial",enabled="1",apk=(io.BytesIO(data),filename))
            with patch("app.subprocess.run") as signer:
                signer.return_value.returncode=code
                self.assertEqual(self.client.post("/downloads/admin/new",data=fields).status_code,400)
            self.assertEqual(list((self.root/"files").iterdir()),[])
            self.assertEqual(list((self.root/"staging").iterdir()),[])
        fields=dict(csrf=token,name="test",version="1",channel="trial",enabled="1",apk=(io.BytesIO(self.apk()),"app.apk"),logo=(io.BytesIO(b'<svg onload="alert(1)"></svg>'),"logo.svg"))
        with patch("app.subprocess.run") as signer:
            signer.return_value.returncode=0
            self.assertEqual(self.client.post("/downloads/admin/new",data=fields).status_code,400)
        self.assertEqual(list((self.root/"files").iterdir()),[])

    def test_chunked_upload_offsets_auth_and_finalization(self):
        token=self.login()
        headers={"X-CSRF-Token":token}
        data=self.apk()
        self.assertEqual(self.guest.post("/downloads/admin/uploads",json={"size":len(data)}).status_code,303)
        response=self.client.post("/downloads/admin/uploads",json={"size":len(data)},headers=headers)
        self.assertEqual(response.status_code,201)
        upload=response.json["token"]
        endpoint="/downloads/admin/uploads/"+upload
        self.assertEqual(self.client.post(endpoint,data=data,headers=headers|{"X-Upload-Offset":"1"},content_type="application/octet-stream").status_code,409)
        self.assertEqual(self.client.post(endpoint,data=data[:100],headers=headers|{"X-Upload-Offset":"0"},content_type="application/octet-stream").status_code,200)
        self.assertEqual(self.client.post(endpoint,data=data[100:],headers=headers|{"X-Upload-Offset":"100"},content_type="application/octet-stream").status_code,200)
        with patch("app.subprocess.run") as signer:
            signer.return_value.returncode=0
            response=self.client.post("/downloads/admin/new",data=dict(csrf=token,name="test",version="1",channel="trial",enabled="1",upload_token=upload))
        self.assertEqual(response.status_code,303)
        self.assertEqual(list((self.root/"staging").iterdir()),[])

    def test_rate_limit_and_cookie_attributes(self):
        token=self.csrf()
        for _ in range(8):
            self.assertEqual(self.client.post("/downloads/admin/login",data=dict(csrf=token,username="admin",password="wrong")).status_code,403)
        self.assertEqual(self.client.post("/downloads/admin/login",data=dict(csrf=token,username="admin",password="wrong")).status_code,429)
        response=self.guest.get("/downloads/admin/login")
        cookie=response.headers["Set-Cookie"]
        self.assertIn("HttpOnly",cookie)
        self.assertIn("SameSite=Strict",cookie)
        self.assertIn("Path=/downloads",cookie)

    def test_logo_is_reencoded_private_and_user_content_is_escaped(self):
        png=io.BytesIO()
        Image.new('RGB',(16,16),(55,173,161)).save(png,'PNG')
        self.create(name='<script>alert(1)</script>',logo=(io.BytesIO(png.getvalue()),'logo.png'))
        page='/downloads/isolated-test'
        response=self.guest.get(page)
        self.assertNotIn(b'<script>alert(1)</script>',response.data)
        self.assertIn(b'&lt;script&gt;',response.data)
        self.assertEqual(self.guest.get(page+'/logo').status_code,403)
        token=self.csrf(self.guest,page)
        self.guest.post(page,data=dict(csrf=token,password='client-pass'))
        with self.guest.get(page+'/logo') as response:
            self.assertEqual(response.status_code,200)
            self.assertEqual(response.mimetype,'image/png')
            self.assertTrue(response.data.startswith(b'\x89PNG\r\n\x1a\n'))
        for path in ['/downloads/../files/test.apk','/downloads/isolated-test/../../files/test.apk','/downloads/%2e%2e/file']:
            self.assertGreaterEqual(self.guest.get(path).status_code,400)

    def test_website_metadata_and_inline_protected_access(self):
        token=self.create(description='Real administrator description',public='1')
        self.assertEqual(self.guest.get('/internal/downloads').json['applications'],[])
        item=self.guest.get('/internal/downloads/isolated-test').json
        self.assertEqual(item['description'],'Real administrator description')
        self.assertTrue(item['requires_password'])
        self.assertFalse(item['unlocked'])
        for private in ['file','password_hash','client','revision']:
            self.assertNotIn(private,item)
        access=self.guest.get('/downloads/isolated-test/access').json
        self.assertEqual(self.guest.post('/downloads/isolated-test/access',data={'password':'wrong'},headers={'X-CSRF-Token':access['csrf']}).status_code,403)
        self.assertEqual(self.guest.post('/downloads/isolated-test/access',data={'password':'client-pass'},headers={'X-CSRF-Token':access['csrf']}).status_code,200)
        cookie=self.guest.get_cookie('novatech_downloads',path='/downloads')
        website=self.app.test_client(use_cookies=False)
        self.assertTrue(website.get('/internal/downloads/isolated-test',headers={'Cookie':'novatech_downloads='+cookie.value}).json['unlocked'])
        fields=dict(csrf=token,name='Isolated test',version='1',channel='final',enabled='1',public='1',clear_password='1',description='Actual app description')
        self.assertEqual(self.client.post('/downloads/admin/isolated-test',data=fields).status_code,303)
        catalogue=self.guest.get('/internal/downloads').json['applications']
        self.assertEqual(len(catalogue),1)
        self.assertFalse(catalogue[0]['requires_password'])
        self.assertTrue(catalogue[0]['unlocked'])
        self.assertEqual(catalogue[0]['description'],'Actual app description')


if __name__ == "__main__":
    unittest.main(verbosity=2)
