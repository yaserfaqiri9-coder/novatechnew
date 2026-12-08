"""Exercise a real signed APK through HTTP, auth, chunk upload and Nginx.

Run as root on the audited server with --credentials <root-only-file> --apk <apk>.
Only a randomly named, private, password-protected test record is created;
it is deleted in finally. Never prints credentials or authentication cookies.
"""
import argparse
import hashlib
import http.client
import json
from pathlib import Path
import re
import secrets
import sqlite3
import time
from urllib.parse import urlencode, urlsplit


def main(args):
    base=urlsplit(args.base)
    cls=http.client.HTTPSConnection if base.scheme=='https' else http.client.HTTPConnection
    creds=dict(line.split(': ',1) for line in args.credentials.read_text().splitlines())
    cookie=''
    results=[]
    slug='verification-'+secrets.token_hex(16)
    created=False

    def request(method,path,body=None,headers=None,auth=True):
        nonlocal cookie
        conn=cls(base.hostname,base.port,timeout=180)
        hdr={'Host':'novatechsoft.com','User-Agent':'Mozilla/5.0 Novatech-Download-Verification'}
        if auth and cookie:hdr['Cookie']=cookie
        if headers:hdr.update(headers)
        conn.request(method,path,body,headers=hdr)
        response=conn.getresponse()
        data=response.read()
        status=response.status
        meta={key.title():value for key,value in response.getheaders()}
        if auth and response.getheader('Set-Cookie'):
            cookie=response.getheader('Set-Cookie').split(';',1)[0]
        conn.close()
        return status,meta,data

    def check(label,condition):
        assert condition,label
        results.append(label)

    def csrf(path):
        status,headers,data=request('GET',path)
        assert status==200,(path,status)
        return re.search(rb'name="csrf" value="([^"]+)"',data)[1].decode()

    def post(path,fields):
        return request('POST',path,urlencode(fields),{'Content-Type':'application/x-www-form-urlencoded'})

    def upload(token):
        raw=args.apk.read_bytes()
        status,_,data=request('POST','/downloads/admin/uploads',json.dumps({'size':len(raw)}),{'X-CSRF-Token':token,'Content-Type':'application/json'})
        assert status==201,(status,data[:100])
        upload_token=json.loads(data)['token']
        for offset in range(0,len(raw),2*1024**2):
            part=raw[offset:offset+2*1024**2]
            status,_,_=request('POST','/downloads/admin/uploads/'+upload_token,part,{'X-CSRF-Token':token,'X-Upload-Offset':str(offset),'Content-Type':'application/octet-stream'})
            assert status==200,status
        return upload_token

    token=csrf('/downloads/admin/login')
    status,headers,_=post('/downloads/admin/login',dict(csrf=token,username=creds['Username'],password=creds['Password']))
    check('admin_login',status==303)
    check('secure_cookie','Secure' in headers['Set-Cookie'] and 'HttpOnly' in headers['Set-Cookie'] and 'SameSite=Strict' in headers['Set-Cookie'])
    token=csrf('/downloads/admin/new')
    password=secrets.token_urlsafe(16)
    fields=dict(csrf=token,name='Temporary verification — F-Droid',version='verification',channel='trial',client='temporary QA',slug=slug,enabled='1',password=password)
    try:
        fields['upload_token']=upload(token)
        status,_,data=post('/downloads/admin/new',fields)
        check('real_signed_apk_and_multichunk_upload',status==303)
        created=True
        fields.pop('upload_token')
        fields['password']=''
        page='/downloads/'+slug
        check('not_in_public_catalogue',slug.encode() not in request('GET','/downloads',auth=False)[2])
        check('unauthorized_file_denied',request('GET',page+'/file',auth=False)[0]==403)
        check('unauthorized_head_denied',request('HEAD',page+'/file',auth=False)[0]==403)
        # Separate customer cookie jar from administrator for password checks.
        admin_cookie=cookie
        cookie=''
        guest_csrf=csrf(page)
        check('wrong_password_denied',post(page,dict(csrf=guest_csrf,password='incorrect'))[0]==403)
        check('customer_unlock',post(page,dict(csrf=guest_csrf,password=password))[0]==303)
        status,headers,raw=request('GET',page+'/file')
        check('actual_download_200',status==200)
        check('download_sha256_matches',hashlib.sha256(raw).digest()==hashlib.sha256(args.apk.read_bytes()).digest())
        check('apk_mime_and_attachment','android.package-archive' in headers.get('Content-Type','') and 'attachment' in headers.get('Content-Disposition',''))
        check('private_no_cache_noindex','no-store' in headers.get('Cache-Control','') and 'noindex' in headers.get('X-Robots-Tag',''))
        status,headers,part=request('GET',page+'/file',headers={'Range':'bytes=0-63'})
        check('nginx_range_resume',status==206 and part==raw[:64] and headers.get('Content-Range','').startswith('bytes 0-63/'))
        check('head_download',request('HEAD',page+'/file')[0]==200)
        with sqlite3.connect('/var/lib/novatech-downloads/downloads.sqlite3') as db:
            db.row_factory=sqlite3.Row
            row=dict(db.execute('SELECT * FROM apps WHERE slug=?',(slug,)).fetchone())
        check('counter_excludes_head_and_resume',row['downloads']==1)
        check('direct_storage_url_denied',request('GET','/_novatech_private_apk/'+row['file'],auth=False)[0]==404)
        check('logo_without_unlock_denied',request('GET',page+'/logo',auth=False)[0]==403)
        guest_cookie=cookie
        cookie=admin_cookie
        fields['upload_token']=upload(token)
        status,_,_=post('/downloads/admin/'+slug,fields)
        check('file_replaced_page_unchanged',status==303 and request('GET',page,auth=False)[0]==200)
        fields.pop('upload_token')
        check('old_storage_file_removed',not (Path('/var/lib/novatech-downloads/files')/row['file']).exists())
        admin_cookie=cookie
        cookie=guest_cookie
        check('replacement_revokes_prior_unlock',request('GET',page+'/file')[0]==403)
        cookie=admin_cookie
        fields['enabled']=''
        check('disable_saved',post('/downloads/admin/'+slug,fields)[0]==303)
        check('disabled_page_and_file_denied',all(request('GET',page+suffix,auth=False)[0]==404 for suffix in ('','/file','/logo')))
        fields['enabled']='1'
        fields['expires']='2020-01-01T00:00'
        post('/downloads/admin/'+slug,fields)
        check('expired_link_denied',request('GET',page+'/file',auth=False)[0]==404)
        fields['expires']=''
        fields['password']=secrets.token_urlsafe(16)
        post('/downloads/admin/'+slug,fields)
        cookie=guest_cookie
        check('changed_password_revokes_old_cookie',request('GET',page+'/file')[0]==403)
        cookie=admin_cookie
        check('csrf_missing_denied',post('/downloads/admin/'+slug,{'name':'bad'})[0]==403)
        check('cross_origin_denied',request('POST','/downloads/admin/'+slug,urlencode(fields),{'Content-Type':'application/x-www-form-urlencoded','Origin':'https://evil.example'})[0]==403)
    finally:
        if created:
            cookie=admin_cookie if 'admin_cookie' in locals() else cookie
            status,_,_=post('/downloads/admin/'+slug+'/delete',dict(csrf=token,confirm='DELETE'))
            check('test_record_deleted',status==303)
            check('deleted_page_404',request('GET','/downloads/'+slug,auth=False)[0]==404)
    print(json.dumps({'base':args.base,'passed':len(results),'checks':results,'testRecordRemoved':True},indent=2))


if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('--base',default='https://novatechsoft.com')
    parser.add_argument('--credentials',type=Path,required=True)
    parser.add_argument('--apk',type=Path,required=True)
    main(parser.parse_args())
