"""Private APK distribution. Run behind the supplied Nginx internal-file location."""
import functools
import hashlib
import hmac
import io
import os
from pathlib import Path
import re
import secrets
import shutil
import sqlite3
import subprocess
import time
import zipfile
from datetime import datetime, timezone, timedelta
from contextlib import closing

from flask import Flask, abort, flash, g, redirect, render_template, request, session, send_file
from PIL import Image, UnidentifiedImageError
from werkzeug.security import check_password_hash, generate_password_hash
from werkzeug.exceptions import HTTPException
from werkzeug.datastructures import FileStorage

SLUG = re.compile(r"[a-z0-9][a-z0-9-]{2,79}\Z")
MAX_APK = 2 * 1024**3


def create_app(config=None):
    app = Flask(__name__, static_url_path="/downloads/assets")
    app.config.from_mapping(
        SECRET_KEY=os.environ.get("DOWNLOADS_SECRET"),
        DATA_DIR=os.environ.get("DOWNLOADS_DATA", "/var/lib/novatech-downloads"),
        ADMIN_USER=os.environ.get("DOWNLOADS_ADMIN_USER", "admin"),
        ADMIN_HASH=os.environ.get("DOWNLOADS_ADMIN_HASH"),
        USE_ACCEL=os.environ.get("DOWNLOADS_ACCEL", "1") == "1",
        APKSIGNER=os.environ.get("DOWNLOADS_APKSIGNER", "/usr/bin/apksigner"),
        SESSION_COOKIE_NAME="novatech_downloads",
        SESSION_COOKIE_PATH="/downloads",
        SESSION_COOKIE_HTTPONLY=True,
        SESSION_COOKIE_SECURE=True,
        SESSION_COOKIE_SAMESITE="Strict",
        PERMANENT_SESSION_LIFETIME=timedelta(hours=1),
        MAX_CONTENT_LENGTH=MAX_APK + 8 * 1024**2,
        MAX_FORM_MEMORY_SIZE=64 * 1024,
        MAX_FORM_PARTS=25,
        TRUSTED_HOSTS=["novatechsoft.com", "www.novatechsoft.com", "127.0.0.1", "localhost"],
    )
    if config:
        app.config.update(config)
    if not app.config["SECRET_KEY"] or len(app.config["SECRET_KEY"]) < 40 or not app.config["ADMIN_HASH"]:
        raise RuntimeError("Configure a strong DOWNLOADS_SECRET and DOWNLOADS_ADMIN_HASH before startup")
    root = Path(app.config["DATA_DIR"])
    root.mkdir(parents=True, exist_ok=True, mode=0o750)
    for folder in ("files", "logos", "staging"):
        (root / folder).mkdir(exist_ok=True, mode=0o750)

    def connect():
        conn = sqlite3.connect(root / "downloads.sqlite3", timeout=30)
        conn.row_factory = sqlite3.Row
        conn.execute("PRAGMA foreign_keys=ON")
        return conn

    with closing(connect()) as db:
        db.executescript("""
        PRAGMA journal_mode=WAL;
        CREATE TABLE IF NOT EXISTS apps (
          slug TEXT PRIMARY KEY, name TEXT NOT NULL, version TEXT NOT NULL,
          channel TEXT NOT NULL, client TEXT NOT NULL DEFAULT '',
          public INTEGER NOT NULL DEFAULT 0, enabled INTEGER NOT NULL DEFAULT 1,
          expires REAL, password_hash TEXT NOT NULL DEFAULT '',
          revision TEXT NOT NULL, file TEXT NOT NULL, logo TEXT NOT NULL DEFAULT '',
          bytes INTEGER NOT NULL, sha256 TEXT NOT NULL, release_date TEXT NOT NULL,
          downloads INTEGER NOT NULL DEFAULT 0
        );
        CREATE TABLE IF NOT EXISTS attempts (key TEXT PRIMARY KEY, started REAL NOT NULL, count INTEGER NOT NULL);
        CREATE TABLE IF NOT EXISTS audit (id INTEGER PRIMARY KEY, at TEXT NOT NULL, action TEXT NOT NULL, slug TEXT);
        CREATE TABLE IF NOT EXISTS uploads (id TEXT PRIMARY KEY, owner TEXT NOT NULL, total INTEGER NOT NULL, offset INTEGER NOT NULL DEFAULT 0, created REAL NOT NULL);
        """)
        db.execute("BEGIN IMMEDIATE")
        if "description" not in {row[1] for row in db.execute("PRAGMA table_info(apps)")}:
            db.execute("ALTER TABLE apps ADD COLUMN description TEXT NOT NULL DEFAULT ''")
        db.commit()

    def db():
        if "db" not in g:
            g.db = connect()
        return g.db

    @app.teardown_appcontext
    def close(_error):
        if "db" in g:
            g.db.close()

    def csrf():
        if "csrf" not in session:
            session["csrf"] = secrets.token_urlsafe(32)
        return session["csrf"]

    def admin_ok():
        # Rotating the admin password immediately invalidates existing sessions.
        return session.get("admin") == hashlib.sha256(app.config["ADMIN_HASH"].encode()).hexdigest()

    def admin_required(fn):
        @functools.wraps(fn)
        def wrapped(*args, **kwargs):
            if not admin_ok():
                return redirect("/downloads/admin/login", code=303)
            return fn(*args, **kwargs)
        return wrapped

    @app.before_request
    def protect():
        # Authenticate before parsing any potentially large multipart body.
        if request.path.startswith("/downloads/admin") and request.path != "/downloads/admin/login":
            if not admin_ok():
                return redirect("/downloads/admin/login", code=303)
        if request.method == "POST":
            if request.path == "/downloads/admin/login" or not request.path.startswith("/downloads/admin/"):
                # Anonymous password forms never need an APK-sized body.
                request.max_content_length = 16 * 1024
            origin = request.headers.get("Origin")
            if origin and origin not in ("https://novatechsoft.com", "https://www.novatechsoft.com"):
                abort(403)
            if not session.get("csrf"):
                abort(403)
            submitted = request.headers.get("X-CSRF-Token") or request.form.get("csrf", "")
            if not hmac.compare_digest(session["csrf"], submitted):
                abort(403)

    @app.after_request
    def headers(response):
        response.headers["Cache-Control"] = "private, no-store, max-age=0"
        response.headers["X-Robots-Tag"] = "noindex, nofollow, noarchive, nosnippet"
        response.headers["X-Content-Type-Options"] = "nosniff"
        # no-referrer turns browser form-navigation Origin into "null". Keep
        # same-origin form Origin usable while never leaking private URLs off-site.
        response.headers["Referrer-Policy"] = "same-origin"
        response.headers["X-Frame-Options"] = "DENY"
        response.headers["Content-Security-Policy"] = "default-src 'none'; style-src 'self'; script-src 'self'; connect-src 'self'; img-src 'self'; font-src 'self'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'"
        response.headers["Strict-Transport-Security"] = "max-age=63072000; includeSubDomains"
        return response

    def audit(action, slug):
        db().execute("INSERT INTO audit(at,action,slug) VALUES(?,?,?)", (datetime.now(timezone.utc).isoformat(), action, slug))

    def rate_limit(scope, limit):
        # Nginx overwrites X-Real-IP. The service binds to loopback only.
        ip = request.headers.get("X-Real-IP", request.remote_addr or "unknown")
        key = hmac.new(app.config["SECRET_KEY"].encode(), (scope + ":" + ip).encode(), hashlib.sha256).hexdigest()
        now = time.time()
        conn = db()
        with conn:
            conn.execute("DELETE FROM attempts WHERE started < ?", (now - 900,))
            conn.execute("INSERT INTO attempts VALUES(?,?,1) ON CONFLICT(key) DO UPDATE SET count=count+1", (key, now))
            count = conn.execute("SELECT count FROM attempts WHERE key=?", (key,)).fetchone()[0]
        if count > limit:
            abort(429)

    def active_app(slug):
        row = db().execute("SELECT * FROM apps WHERE slug=?", (slug,)).fetchone()
        if not row or not row["enabled"] or (row["expires"] and row["expires"] <= time.time()):
            abort(404)
        return dict(row)

    def unlocked(item):
        return not item["password_hash"] or session.get("grant") == [item["slug"], item["revision"]]

    app.jinja_env.globals.update(csrf=csrf)
    app.jinja_env.filters["filesize"] = lambda size: f"{size / 1024**2:,.1f} MB"
    app.jinja_env.filters["utcdate"] = lambda value: datetime.fromtimestamp(value, timezone.utc).strftime("%Y-%m-%d %H:%M")

    def public_metadata(item):
        return {key: item[key] for key in ("slug", "name", "version", "channel", "description", "bytes", "release_date", "sha256")} | {
            "logo": bool(item["logo"]), "requires_password": bool(item["password_hash"]), "unlocked": unlocked(item)}

    # Loopback-only metadata for the actual Next.js website. Nginx never routes
    # /internal/ to this service. Storage names, client details and hashes of
    # passwords are never sent to the website/browser.
    @app.get("/internal/downloads")
    def website_catalogue():
        rows = db().execute("SELECT * FROM apps WHERE public=1 AND enabled=1 AND password_hash='' AND (expires IS NULL OR expires>?) ORDER BY release_date DESC", (time.time(),)).fetchall()
        return {"applications": [public_metadata(dict(row)) for row in rows]}

    @app.get("/internal/downloads/<slug>")
    def website_application(slug):
        return public_metadata(active_app(slug))

    @app.route("/downloads/<slug>/access", methods=["GET", "POST"])
    def website_access(slug):
        item = active_app(slug)
        if request.method == "GET":
            return {"csrf": csrf(), "unlocked": unlocked(item)}
        rate_limit("password:" + slug, 10)
        if not item["password_hash"] or check_password_hash(item["password_hash"], request.form.get("password", "")[:256]):
            session.permanent = True
            session["grant"] = [slug, item["revision"]]
            return {"unlocked": True}
        return {"error": "رمز عبور درست نیست."}, 403

    @app.get("/downloads")
    @app.get("/downloads/")
    def index():
        items = db().execute("SELECT * FROM apps WHERE public=1 AND enabled=1 AND (expires IS NULL OR expires>?) ORDER BY release_date DESC", (time.time(),)).fetchall()
        return render_template("index.html", apps=items)

    @app.route("/downloads/<slug>", methods=["GET", "POST"])
    def download(slug):
        item = active_app(slug)
        if request.method == "POST":
            rate_limit("password:" + slug, 10)
            if not check_password_hash(item["password_hash"], request.form.get("password", "")[:256]):
                flash("رمز عبور درست نیست.", "error")
                return render_template("download.html", app=item, unlocked=False), 403
            session.permanent = True
            session["grant"] = [slug, item["revision"]]
            return redirect("/downloads/" + slug, code=303)
        return render_template("download.html", app=item, unlocked=unlocked(item))

    @app.get("/downloads/<slug>/file")
    def apk_file(slug):
        item = active_app(slug)
        if not unlocked(item):
            abort(403)
        path = root / "files" / item["file"]
        if not path.is_file():
            abort(404)
        # Count initiated full GETs, excluding HEAD, range resumes and conditional probes.
        if request.method == "GET" and not request.headers.get("Range") and not request.headers.get("If-None-Match") and not request.headers.get("If-Modified-Since"):
            with db():
                db().execute("UPDATE apps SET downloads=downloads+1 WHERE slug=?", (slug,))
        if app.config["USE_ACCEL"]:
            response = app.response_class(mimetype="application/vnd.android.package-archive")
            response.headers["X-Accel-Redirect"] = "/_novatech_private_apk/" + item["file"]
            response.headers["Content-Disposition"] = f'attachment; filename="{slug}.apk"'
            return response
        return send_file(path, mimetype="application/vnd.android.package-archive", as_attachment=True, download_name=slug + ".apk", conditional=True)

    @app.get("/downloads/<slug>/logo")
    def logo(slug):
        item = active_app(slug)
        if not unlocked(item):
            abort(403)
        if not item["logo"]:
            abort(404)
        return send_file(root / "logos" / item["logo"], mimetype="image/png")

    @app.route("/downloads/admin/login", methods=["GET", "POST"])
    def login():
        if request.method == "POST":
            rate_limit("admin", 8)
            valid_password = check_password_hash(app.config["ADMIN_HASH"], request.form.get("password", "")[:256])
            if not hmac.compare_digest(request.form.get("username", ""), app.config["ADMIN_USER"]) or not valid_password:
                flash("نام کاربری یا رمز عبور درست نیست.", "error")
                return render_template("login.html"), 403
            session.clear()
            session.permanent = True
            session["admin"] = hashlib.sha256(app.config["ADMIN_HASH"].encode()).hexdigest()
            with db():
                audit("login", None)
            return redirect("/downloads/admin", code=303)
        return render_template("login.html")

    @app.post("/downloads/admin/logout")
    def logout():
        session.clear()
        return redirect("/downloads/admin/login", code=303)

    @app.get("/downloads/admin")
    @admin_required
    def admin():
        rows = [dict(row) for row in db().execute("SELECT * FROM apps ORDER BY release_date DESC")]
        for item in rows:
            item["expired"] = bool(item["expires"] and item["expires"] <= time.time())
        return render_template("admin.html", apps=rows)

    def cleanup_uploads():
        # A fresh upload replaces abandoned uploads from the same administrator.
        with db():
            rows = db().execute("SELECT id FROM uploads WHERE created<? OR owner=?", (time.time()-86400, session["admin"])).fetchall()
            for row in rows:
                (root / "staging" / (row["id"] + ".part")).unlink(missing_ok=True)
                db().execute("DELETE FROM uploads WHERE id=?", (row["id"],))

    @app.post("/downloads/admin/uploads")
    @admin_required
    def begin_upload():
        payload = request.get_json(silent=True) or {}
        size = payload.get("size")
        if not isinstance(size, int) or isinstance(size, bool) or not 100 <= size <= MAX_APK:
            abort(400)
        cleanup_uploads()
        if shutil.disk_usage(root).free < size * 2 + 1024**3:
            return {"error": "فضای کافی برای بارگذاری امن موجود نیست؛ با پشتیبانی تماس بگیرید."}, 507
        token = secrets.token_hex(24)
        (root / "staging" / (token + ".part")).touch(mode=0o600)
        with db():
            db().execute("INSERT INTO uploads(id,owner,total,created) VALUES(?,?,?,?)", (token, session["admin"], size, time.time()))
        return {"token": token}, 201

    @app.post("/downloads/admin/uploads/<token>")
    @admin_required
    def upload_chunk(token):
        length = request.content_length
        if length is None or not 0 < length <= 16 * 1024**2:
            abort(413)
        try:
            offset = int(request.headers.get("X-Upload-Offset", "-1"))
        except ValueError:
            abort(400)
        conn = db()
        conn.execute("BEGIN IMMEDIATE")
        try:
            upload = conn.execute("SELECT * FROM uploads WHERE id=? AND owner=?", (token, session["admin"])).fetchone()
            if not upload or upload["created"] < time.time()-86400:
                abort(404)
            if offset != upload["offset"] or offset + length > upload["total"]:
                abort(409)
            path = root / "staging" / (token + ".part")
            with path.open("r+b") as stream:
                stream.seek(offset)
                written = 0
                while chunk := request.stream.read(min(1024**2, length-written)):
                    stream.write(chunk)
                    written += len(chunk)
                    if written == length:
                        break
                if written != length:
                    abort(400)
                stream.flush()
            conn.execute("UPDATE uploads SET offset=? WHERE id=?", (offset+length, token))
            conn.commit()
        except BaseException:
            conn.rollback()
            raise
        return {"offset": offset+length}

    def save_apk(upload):
        if not upload.filename.lower().endswith(".apk"):
            raise ValueError("فقط فایل APK پذیرفته می‌شود.")
        name = secrets.token_hex(24) + ".apk"
        path = root / "staging" / name
        digest, size = hashlib.sha256(), 0
        try:
            with path.open("xb") as stream:
                while chunk := upload.stream.read(1024**2):
                    size += len(chunk)
                    if size > MAX_APK:
                        raise ValueError("حداکثر حجم فایل ۲ گیگابایت است.")
                    if shutil.disk_usage(root).free < 1024**3:
                        raise ValueError("فضای کافی برای تکمیل بارگذاری موجود نیست؛ با پشتیبانی تماس بگیرید.")
                    digest.update(chunk)
                    stream.write(chunk)
            if size < 100:
                raise ValueError("فایل APK معتبر نیست.")
            with path.open("rb") as stream:
                if stream.read(4) != b"PK\x03\x04":
                    raise ValueError("فایل APK معتبر نیست.")
            with zipfile.ZipFile(path) as archive:
                entries = archive.infolist()
                names = [entry.filename for entry in entries]
                if len(entries) > 100000 or len(set(names)) != len(names) or "AndroidManifest.xml" not in names:
                    raise ValueError("ساختار APK معتبر نیست.")
                for entry in entries:
                    if entry.flag_bits & 1 or entry.filename.startswith("/") or ".." in entry.filename.split("/") or "\\" in entry.filename:
                        raise ValueError("ساختار APK امن نیست.")
                manifest = archive.getinfo("AndroidManifest.xml")
                if manifest.file_size > 4 * 1024**2:
                    raise ValueError("ساختار APK معتبر نیست.")
                with archive.open(manifest) as stream:
                    if stream.read(4) != b"\x03\x00\x08\x00":
                        raise ValueError("AndroidManifest معتبر نیست.")
            try:
                result = subprocess.run([app.config["APKSIGNER"], "verify", str(path)], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, timeout=120)
            except (OSError, subprocess.TimeoutExpired) as error:
                raise ValueError("بررسی امضای APK انجام نشد؛ با پشتیبانی تماس بگیرید.") from error
            if result.returncode:
                raise ValueError("امضای APK معتبر نیست. فایل امضاشده اندروید را انتخاب کنید.")
            os.chmod(path, 0o640)
            path.replace(root / "files" / name)
            return name, size, digest.hexdigest()
        except (zipfile.BadZipFile, KeyError) as error:
            raise ValueError("فایل APK معتبر نیست.") from error
        finally:
            path.unlink(missing_ok=True)

    def save_logo(upload):
        raw = upload.stream.read(5 * 1024**2 + 1)
        if len(raw) > 5 * 1024**2:
            raise ValueError("حداکثر حجم لوگو ۵ مگابایت است.")
        try:
            with Image.open(io.BytesIO(raw)) as image:
                if image.format not in ("PNG", "JPEG", "WEBP") or image.width * image.height > 16000000:
                    raise ValueError("لوگو باید تصویر PNG، JPG یا WebP معتبر باشد.")
                image.thumbnail((512, 512))
                name = secrets.token_hex(24) + ".png"
                image.convert("RGBA").save(root / "logos" / name, "PNG")
                os.chmod(root / "logos" / name, 0o640)
                return name
        except (UnidentifiedImageError, OSError, Image.DecompressionBombError) as error:
            raise ValueError("فایل لوگو معتبر نیست.") from error

    @app.route("/downloads/admin/new", methods=["GET", "POST"])
    @app.route("/downloads/admin/<slug>", methods=["GET", "POST"])
    @admin_required
    def edit(slug=None):
        old = dict(row) if slug and (row := db().execute("SELECT * FROM apps WHERE slug=?", (slug,)).fetchone()) else None
        if slug and not old:
            abort(404)
        if request.method == "GET":
            item = dict(old) if old else None
            if item:
                item["expires_input"] = datetime.fromtimestamp(item["expires"], timezone.utc).strftime("%Y-%m-%dT%H:%M") if item["expires"] else ""
            return render_template("edit.html", app=item)
        created = []
        staged_stream = None
        staged_path = None
        try:
            name, version = request.form.get("name", "").strip(), request.form.get("version", "").strip()
            client = request.form.get("client", "").strip()
            description = request.form.get("description", "").strip()
            if len(description) > 3000:
                raise ValueError("توضیحات اپلیکیشن باید حداکثر ۳۰۰۰ کاراکتر باشد.")
            if not name or len(name) > 120 or not version or len(version) > 40 or len(client) > 160:
                raise ValueError("نام، نسخه و نام مشتری را بررسی کنید.")
            channel = request.form.get("channel")
            if channel not in ("trial", "final"):
                raise ValueError("وضعیت نسخه را انتخاب کنید.")
            slug = old["slug"] if old else (request.form.get("slug", "").strip() or secrets.token_hex(16))
            if not SLUG.fullmatch(slug) or slug in ("admin", "assets"):
                raise ValueError("شناسه لینک: ۳ تا ۸۰ حرف کوچک انگلیسی، عدد یا خط تیره.")
            expires_text = request.form.get("expires", "").strip()
            expires = datetime.fromisoformat(expires_text).replace(tzinfo=timezone.utc).timestamp() if expires_text else None
            password = request.form.get("password", "")
            if password and not 8 <= len(password) <= 128:
                raise ValueError("رمز مشتری باید ۸ تا ۱۲۸ کاراکتر باشد.")
            password_hash = generate_password_hash(password) if password else (old["password_hash"] if old else "")
            if request.form.get("clear_password") and not password:
                password_hash = ""
            upload = request.files.get("apk")
            token = request.form.get("upload_token", "")
            if token:
                staged = db().execute("SELECT * FROM uploads WHERE id=? AND owner=?", (token, session["admin"])).fetchone()
                if not staged or staged["offset"] != staged["total"] or staged["created"] < time.time()-86400:
                    raise ValueError("بارگذاری کامل نشده است؛ فایل را دوباره انتخاب کنید.")
                staged_path = root / "staging" / (token + ".part")
                staged_stream = staged_path.open("rb")
                upload = FileStorage(stream=staged_stream, filename="upload.apk")
            if upload and upload.filename:
                file, size, digest = save_apk(upload)
                created.append(root / "files" / file)
                release_date = datetime.now(timezone.utc).strftime("%Y-%m-%d")
            elif old:
                file, size, digest, release_date = (old[k] for k in ("file", "bytes", "sha256", "release_date"))
            else:
                raise ValueError("فایل APK را انتخاب کنید.")
            logo_file = old["logo"] if old else ""
            image = request.files.get("logo")
            if image and image.filename:
                logo_file = save_logo(image)
                created.append(root / "logos" / logo_file)
            if request.form.get("clear_logo"):
                logo_file = ""
            values = dict(slug=slug, name=name, version=version, channel=channel, client=client, description=description,
                public=int(bool(request.form.get("public"))), enabled=int(bool(request.form.get("enabled"))),
                expires=expires, password_hash=password_hash, revision=secrets.token_hex(16),
                file=file, logo=logo_file, bytes=size, sha256=digest, release_date=release_date)
            with db():
                if old:
                    # Preserve downloads even when a download races this edit.
                    columns = [key for key in values if key != "slug"]
                    db().execute("UPDATE apps SET " + ",".join(key + "=?" for key in columns) + " WHERE slug=?", [values[key] for key in columns] + [slug])
                else:
                    db().execute("INSERT INTO apps (" + ",".join(values) + ") VALUES (" + ",".join("?" for _ in values) + ")", list(values.values()))
                audit("update" if old else "create", slug)
            created.clear()
            if old:
                if old["file"] != file:
                    (root / "files" / old["file"]).unlink(missing_ok=True)
                if old["logo"] and old["logo"] != logo_file:
                    (root / "logos" / old["logo"]).unlink(missing_ok=True)
            flash("ذخیره شد. لینک صفحه دانلود ثابت است.", "success")
            return redirect("/downloads/admin/" + slug, code=303)
        except (ValueError, sqlite3.IntegrityError) as error:
            flash("این شناسه لینک قبلاً استفاده شده است." if isinstance(error, sqlite3.IntegrityError) else str(error), "error")
            # Never render submitted passwords back into HTML.
            item = dict(old or {}) | {key: request.form.get(key, "") for key in ("name", "version", "client", "channel", "slug", "description")}
            item["expires_input"] = request.form.get("expires", "")
            item["enabled"] = bool(request.form.get("enabled"))
            item["public"] = bool(request.form.get("public"))
            return render_template("edit.html", app=item, is_new=old is None), 400
        finally:
            if staged_stream:
                staged_stream.close()
            if staged_path:
                staged_path.unlink(missing_ok=True)
                with db():
                    db().execute("DELETE FROM uploads WHERE id=?", (token,))
            for path in created:
                path.unlink(missing_ok=True)

    @app.post("/downloads/admin/<slug>/delete")
    @admin_required
    def delete(slug):
        if request.form.get("confirm") != "DELETE":
            abort(400)
        item = db().execute("SELECT * FROM apps WHERE slug=?", (slug,)).fetchone()
        if not item:
            abort(404)
        with db():
            db().execute("DELETE FROM apps WHERE slug=?", (slug,))
            audit("delete", slug)
        (root / "files" / item["file"]).unlink(missing_ok=True)
        if item["logo"]:
            (root / "logos" / item["logo"]).unlink(missing_ok=True)
        flash("فایل و لینک حذف شدند.", "success")
        return redirect("/downloads/admin", code=303)

    @app.errorhandler(HTTPException)
    def http_error(error):
        messages = {400: "اطلاعات درخواست معتبر نیست.", 403: "دسترسی مجاز نیست؛ صفحه را دوباره باز کنید.",
                    404: "این لینک موجود نیست یا در دسترس قرار ندارد.", 413: "حجم فایل بیش از حد مجاز است.",
                    429: "تعداد تلاش‌ها زیاد است. ۱۵ دقیقه بعد دوباره تلاش کنید."}
        return render_template("error.html", message=messages.get(error.code, "درخواست انجام نشد.")), error.code

    return app
