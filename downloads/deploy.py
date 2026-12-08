"""Root-only additive deployment. Keeps the Next.js release and running service intact.

Usage: python3 deploy.py stage --source /root/upload/downloads
       python3 deploy.py activate --record /home/novatechsoft.com/backups/<stamp>/downloads-deploy.json
"""
import argparse
import hashlib
import json
import os
from pathlib import Path
import pwd
import secrets
import shutil
import sqlite3
import subprocess
import time
import urllib.request

SITE=Path('/home/novatechsoft.com')
BASE=Path('/opt/novatech-downloads')
DATA=Path('/var/lib/novatech-downloads')
NGINX=Path('/etc/nginx/sites-available/novatechsoft.com')
SERVICE='novatech-downloads.service'


def run(*args,**kwargs):
    return subprocess.run(args,check=True,**kwargs)


def sha(path):
    with open(path,'rb') as stream:
        return hashlib.file_digest(stream,'sha256').hexdigest()


def record_write(path,record):
    path.write_text(json.dumps(record,indent=2))


def existing_snapshot():
    live=(SITE/'current').resolve(strict=True)
    assert live.parent==SITE/'releases','Unexpected website release target'
    # Exact source/static metadata proof; avoid mutable logs and Next cache.
    hashes={str(p.relative_to(live)):sha(p) for top in ['app','components','lib','public'] for p in (live/top).rglob('*') if p.is_file()}
    return {'release':str(live),'nextPid':subprocess.check_output(['systemctl','show','-p','MainPID','--value','novatechsoft-site.service'],text=True).strip(),'hashes':hashes}


def stage(source):
    assert os.geteuid()==0
    assert not (BASE/'current').exists(), 'Initial installer: existing download service needs an upgrade backup workflow'
    assert not Path('/etc/novatech-downloads.env').exists(), 'Existing credentials must never be replaced implicitly'
    stamp='downloads-'+time.strftime('%Y%m%dT%H%M%SZ',time.gmtime())
    backup=SITE/'backups'/stamp
    backup.mkdir(mode=0o700,parents=True)
    state={'status':'BACKING_UP','backup':str(backup),'before':existing_snapshot()}
    file=backup/'downloads-deploy.json'
    record_write(file,state)
    archive=backup/'website-before.tar.gz'
    run('tar','-czf',str(archive),'--exclude=./node_modules','--exclude=./.next/cache','-C',state['before']['release'],'.')
    run('tar','-tzf',str(archive),stdout=subprocess.DEVNULL)
    (backup/'SHA256SUMS').write_text(sha(archive)+'  website-before.tar.gz\n')
    for path in [NGINX,Path('/etc/systemd/system/novatechsoft-site.service')]:
        shutil.copy2(path,backup/path.name)
    state['nginxSha']=sha(NGINX)
    BASE.mkdir(parents=True,exist_ok=True)
    release=BASE/'releases'/stamp
    shutil.copytree(source,release,ignore=shutil.ignore_patterns('__pycache__','*.pyc'))
    if not (BASE/'venv').exists():
        run('python3','-m','venv',str(BASE/'venv'))
    run(str(BASE/'venv/bin/pip'),'install','--disable-pip-version-check','-r',str(release/'requirements.txt'))
    # Tests run against temporary databases before any live data is initialized.
    run(str(BASE/'venv/bin/python'),'-m','unittest','-v','test_downloads',cwd=release)
    try: identity=pwd.getpwnam('novatech-downloads')
    except KeyError:
        run('useradd','--system','--user-group','--home-dir','/nonexistent','--shell','/usr/sbin/nologin','novatech-downloads')
        identity=pwd.getpwnam('novatech-downloads')
    web=pwd.getpwnam('www-data')
    DATA.mkdir(mode=0o710,exist_ok=True)
    os.chown(DATA,identity.pw_uid,web.pw_gid)
    os.chmod(DATA,0o710)
    for folder in ['files','logos','staging']:
        path=DATA/folder
        path.mkdir(exist_ok=True)
        # Rename preserves the staging file's group. Both directories use the
        # Nginx group; staging itself remains accessible only to the uploader.
        os.chown(path,identity.pw_uid,web.pw_gid if folder in ('files','staging') else identity.pw_gid)
        os.chmod(path,0o2750 if folder=='files' else 0o2700 if folder=='staging' else 0o700)
    # Generate strong credentials once; plaintext stays in root-only handover file.
    password=secrets.token_urlsafe(27)
    hashed=subprocess.check_output([str(BASE/'venv/bin/python'),'-c','import sys; from werkzeug.security import generate_password_hash; print(generate_password_hash(sys.stdin.read()))'],input=password,text=True).strip()
    env=Path('/etc/novatech-downloads.env')
    env.write_text('DOWNLOADS_SECRET='+secrets.token_hex(48)+'\nDOWNLOADS_ADMIN_USER=admin\nDOWNLOADS_ADMIN_HASH='+hashed+'\nDOWNLOADS_DATA='+str(DATA)+'\nDOWNLOADS_ACCEL=1\n')
    os.chmod(env,0o600)
    credentials=backup/'ADMIN-CREDENTIALS.txt'
    credentials.write_text('URL: https://novatechsoft.com/downloads/admin\nUsername: admin\nPassword: '+password+'\n')
    os.chmod(credentials,0o600)
    os.symlink(release,BASE/'current')
    shutil.copy2(release/'novatech-downloads.service',Path('/etc/systemd/system')/SERVICE)
    run('systemctl','daemon-reload')
    run('systemctl','start',SERVICE)
    for _ in range(30):
        try:
            with urllib.request.urlopen('http://127.0.0.1:4198/downloads',timeout=3) as response:
                assert response.status==200
                break
        except Exception:time.sleep(1)
    else: raise RuntimeError('Download service did not start')
    state.update(status='PREPARED',release=str(release),credentials=str(credentials))
    record_write(file,state)
    print(json.dumps({'record':str(file),'status':state['status'],'credentials':str(credentials)}))


def activate(file):
    state=json.loads(file.read_text())
    assert state['status'] in ('PREPARED','ROLLED_BACK')
    assert sha(NGINX)==state['nginxSha'],'Nginx changed since backup'
    assert existing_snapshot()==state['before'],'Website changed since backup'
    release=Path(state['release'])
    snippets=Path('/etc/nginx/snippets')
    for name in ['proxy','https','http']:
        target=snippets/f'novatech-downloads-{name}.conf'
        assert not target.exists() or sha(target)==sha(release/f'nginx-{name}.conf'),'Existing snippet differs; stop for an upgrade audit'
        shutil.copy2(release/f'nginx-{name}.conf',target)
    original=NGINX.read_text()
    # Audited config has exactly one HTTP server and one HTTPS server.
    marker='    server_name novatechsoft.com www.novatechsoft.com;'
    assert original.count(marker)==2
    first=original.replace(marker,marker+'\n\n    include /etc/nginx/snippets/novatech-downloads-http.conf;',1)
    split=first.rfind(marker)
    candidate=first[:split]+first[split:].replace(marker,marker+'\n\n    include /etc/nginx/snippets/novatech-downloads-https.conf;',1)
    try:
        NGINX.write_text(candidate)
        run('nginx','-t')
        run('systemctl','reload','nginx')
        time.sleep(2)
        probe=urllib.request.Request('https://novatechsoft.com/downloads',headers={'User-Agent':'Mozilla/5.0 Novatech-Release-Verification'})
        with urllib.request.urlopen(probe,timeout=30) as response:
            assert response.status==200
            assert 'no-store' in response.headers['Cache-Control']
            assert 'noindex' in response.headers['X-Robots-Tag']
        assert existing_snapshot()==state['before'],'Existing website changed'
        run('systemctl','enable',SERVICE)
        state['status']='DEPLOYED'
    except BaseException:
        NGINX.write_text(original)
        run('nginx','-t')
        run('systemctl','reload','nginx')
        state['status']='ROLLED_BACK'
        raise
    finally:record_write(file,state)
    print(json.dumps({'status':state['status'],'record':str(file),'websiteUnchanged':True}))


if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('action',choices=['stage','activate'])
    parser.add_argument('--source',type=Path)
    parser.add_argument('--record',type=Path)
    args=parser.parse_args()
    stage(args.source.resolve(strict=True)) if args.action=='stage' else activate(args.record.resolve(strict=True))
