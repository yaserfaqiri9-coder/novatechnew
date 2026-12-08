"""Add the application pages to the exact live website, preserving unrelated source.
Initial stage/activation are separate so the full candidate can be reviewed locally.
"""
import argparse
import hashlib
from html.parser import HTMLParser
import json
import os
from pathlib import Path
import pwd
import shutil
import socket
import subprocess
import tarfile
import time
import urllib.request

SITE=Path('/home/novatechsoft.com')
CURRENT=SITE/'current'
SERVICE=Path('/opt/novatech-downloads/current').resolve()
ROUTES=['/','/portfolio','/web-design','/about','/contact','/accounting-software','/oil-and-gas-software','/robots.txt','/sitemap.xml']
WEBSITE_FILES=['next.config.ts','lib/breadcrumbs.ts','lib/download-applications.ts',
 'components/downloads/ApplicationPage.tsx','components/downloads/ApplicationPage.module.css','components/downloads/ApplicationAccess.tsx',
 'app/(fa)/downloads/page.tsx','app/(fa)/downloads/[slug]/page.tsx','app/(fa)/downloads/error.tsx']
BACKEND_FILES=['app.py','templates/edit.html','static/style.css','test_downloads.py','nginx-https.conf','nginx-website.conf']


def run(*args,**kw):return subprocess.run(args,check=True,**kw)
def sha(path):
    with path.open('rb') as stream:return hashlib.file_digest(stream,'sha256').hexdigest()
def save(path,obj):path.write_text(json.dumps(obj,indent=2))
def get(url):
    req=urllib.request.Request(url,headers={'User-Agent':'Mozilla/5.0 Novatech-Release-Verification'})
    with urllib.request.urlopen(req,timeout=30) as response:return response.read()


class Visible(HTMLParser):
    def __init__(self):super().__init__();self.skip=0;self.text=[];self.links=[];self.meta=[]
    def handle_starttag(self,tag,attrs):
        if tag in ('script','style'):self.skip+=1
        a=dict(attrs)
        if tag=='a':self.links.append(a.get('href',''))
        if tag=='meta' and a.get('name') in ('description','robots'):self.meta.append([a.get('name'),a.get('content')])
        if tag=='link' and a.get('rel')=='canonical':self.meta.append(['canonical',a.get('href')])
    def handle_endtag(self,tag):
        if tag in ('script','style'):self.skip=max(0,self.skip-1)
    def handle_data(self,data):
        if not self.skip:self.text.append(data)


def semantic(body,route):
    if route in ('/robots.txt','/sitemap.xml'):return body.decode()
    p=Visible();p.feed(body.decode());return {'text':' '.join(' '.join(p.text).split()),'links':p.links,'meta':p.meta}


def pointer(target):
    temp=SITE/'current-applications.tmp'
    assert not temp.exists()
    os.symlink(target,temp);os.replace(temp,CURRENT)


def stage(archive,resume=None):
    assert os.geteuid()==0
    old=CURRENT.resolve(strict=True)
    assert old.parent==SITE/'releases'
    for port in [4199,4197]:
        with socket.socket() as sock:assert sock.connect_ex(('127.0.0.1',port))!=0,'Preview port occupied'
    if resume:
        record=json.loads(resume.read_text())
        assert record['status']=='BACKING_UP' and Path(record['old'])==old
        backup=Path(record['backup']);new=Path(record['new']);record_file=resume
        assert backup.parent==SITE/'backups' and new.parent==SITE/'releases'
        for name,digest in json.loads((backup/'SHA256SUMS.json').read_text()).items():
            assert sha(backup/name)==digest
    else:
        name='novatech-applications-'+time.strftime('%Y%m%dT%H%M%SZ',time.gmtime())
        backup=SITE/'backups'/name;backup.mkdir(mode=0o700)
        new=SITE/'releases'/name
        record={'old':str(old),'new':str(new),'backup':str(backup),'status':'BACKING_UP'}
        record_file=backup/'integration.json';save(record_file,record)
    # Both immutable site and mutable APK metadata are protected before changes.
    if not resume:
        run('tar','-czf',str(backup/'website-before.tar.gz'),'--exclude=./node_modules','--exclude=./.next/cache','-C',str(old),'.')
        run('tar','-tzf',str(backup/'website-before.tar.gz'),stdout=subprocess.DEVNULL)
        run('/opt/novatech-downloads/venv/bin/python',str(SERVICE/'backup.py'),str(backup/'download-data'))
        run('tar','-czf',str(backup/'download-service-before.tar.gz'),'--exclude=__pycache__','-C',str(SERVICE),'.')
        for file in ['novatech-downloads-https.conf','novatech-downloads-proxy.conf']:
            shutil.copy2(Path('/etc/nginx/snippets')/file,backup/file)
        save(backup/'SHA256SUMS.json',{name:sha(backup/name) for name in ['website-before.tar.gz','download-service-before.tar.gz']})
    record['before']={route:semantic(get('http://127.0.0.1:4180'+route),route) for route in ROUTES}
    save(record_file,record)
    if not resume:
        shutil.copytree(old,new,symlinks=True,ignore=shutil.ignore_patterns('node_modules','.next','.git','.work','qa-artifacts','backups'))
        os.symlink((old/'node_modules').resolve(),new/'node_modules')
    else:
        # Repair the earlier candidate only; preserve every live public asset.
        shutil.copytree(old/'public',new/'public',symlinks=True,dirs_exist_ok=True)
    payload=backup/'payload';payload.mkdir(exist_ok=True)
    with tarfile.open(archive) as pack:pack.extractall(payload,filter='data')
    for name in WEBSITE_FILES:
        target=new/name;target.parent.mkdir(parents=True,exist_ok=True)
        if name=='next.config.ts':
            original=(old/name).read_text()
            marker='      ...["/downloads", "/downloads/:path*"].map'
            overlay=(payload/name).read_text();start=overlay.index(marker)
            addition=overlay[start:overlay.index('    ];',start)]
            assert marker not in original
            position=original.rindex('    ];')
            target.write_text(original[:position]+addition+original[position:])
        elif name=='lib/breadcrumbs.ts':
            original=(old/name).read_text()
            overlay=(payload/name).read_text()
            addition=next(line for line in overlay.splitlines(True) if '"/downloads":' in line)
            marker='export const ROUTE_LABELS: Readonly<Record<string, string>> = {\n'
            assert marker in original and '"/downloads":' not in original
            target.write_text(original.replace(marker,marker+addition,1))
        else:shutil.copy2(payload/name,target)
    # Guard the complete existing page/content/design source; only the two
    # reviewed integration additions are allowed to change existing files.
    modified={'next.config.ts','lib/breadcrumbs.ts'}
    for top in ['app','components','lib','public']:
        for file in (old/top).rglob('*'):
            if file.is_file() and str(file.relative_to(old)) not in modified:
                assert sha(file)==sha(new/file.relative_to(old)),str(file)
    for name in BACKEND_FILES:
        target=SERVICE/name;target.parent.mkdir(exist_ok=True,parents=True);shutil.copy2(payload/'downloads'/name,target)
    run('systemctl','restart','novatech-downloads.service')
    run('/opt/novatech-downloads/venv/bin/python','-m','unittest','-v','test_downloads',cwd=SERVICE)
    identity=pwd.getpwnam('novat6247')
    for root,dirs,files in os.walk(new,followlinks=False):
        os.chown(root,identity.pw_uid,identity.pw_gid)
        for name in dirs+files:os.chown(Path(root)/name,identity.pw_uid,identity.pw_gid,follow_symlinks=False)
    env=dict(os.environ,NODE_ENV='production',NEXT_TELEMETRY_DISABLED='1')
    with (backup/'build.log').open('wb') as log:
        run('runuser','-u','novat6247','--','/usr/bin/npm','run','build','--','--webpack',cwd=new,env=env,stdout=log,stderr=subprocess.STDOUT)
    for file in (old/'.next/static').rglob('*'):
        if file.is_file():
            target=new/'.next/static'/file.relative_to(old/'.next/static')
            if target.exists():assert sha(file)==sha(target)
            else:target.parent.mkdir(parents=True,exist_ok=True);shutil.copy2(file,target)
    run('systemd-run','--unit=novatech-applications-preview','--uid=novat6247','--property=Type=exec','--working-directory='+str(new),
        '--setenv=NODE_ENV=production','/usr/bin/node',str(new/'node_modules/next/dist/bin/next'),'start','-H','127.0.0.1','-p','4199')
    for _ in range(40):
        try:get('http://127.0.0.1:4199/downloads');break
        except Exception:time.sleep(1)
    else:raise RuntimeError('Candidate not healthy')
    for route in ROUTES:
        assert semantic(get('http://127.0.0.1:4199'+route),route)==record['before'][route],'Existing page differs: '+route
    preview=backup/'preview-website.conf'
    preview.write_text((SERVICE/'nginx-website.conf').read_text().replace('127.0.0.1:4180','127.0.0.1:4199'))
    locations=(SERVICE/'nginx-https.conf').read_text().replace('/etc/nginx/snippets/novatech-downloads-website.conf',str(preview))
    Path('/etc/nginx/conf.d/novatech-applications-preview.conf').write_text('server { listen 127.0.0.1:4197; server_name localhost;\n'+locations+'\n location / { proxy_pass http://127.0.0.1:4199; proxy_set_header Host $host; }\n}\n')
    run('nginx','-t',stderr=subprocess.DEVNULL);run('systemctl','reload','nginx')
    record['status']='PREPARED';record['build']=(new/'.next/BUILD_ID').read_text().strip();save(record_file,record)
    print(json.dumps({'status':'PREPARED','record':str(record_file),'new':str(new),'preview':'127.0.0.1:4197'}),flush=True)


def activate(file):
    record=json.loads(file.read_text());assert record['status']=='PREPARED'
    old,new,backup=map(Path,[record['old'],record['new'],record['backup']])
    assert CURRENT.resolve()==old
    assert sha(Path('/etc/nginx/snippets/novatech-downloads-https.conf'))==sha(backup/'novatech-downloads-https.conf')
    for route in ROUTES:assert semantic(get('http://127.0.0.1:4180'+route),route)==record['before'][route],route
    try:
        shutil.copy2(SERVICE/'nginx-website.conf','/etc/nginx/snippets/novatech-downloads-website.conf')
        shutil.copy2(SERVICE/'nginx-https.conf','/etc/nginx/snippets/novatech-downloads-https.conf')
        run('nginx','-t',stderr=subprocess.DEVNULL)
        pointer(new);run('systemctl','restart','novatechsoft-site.service')
        for _ in range(35):
            try:get('http://127.0.0.1:4180/downloads');break
            except Exception:time.sleep(1)
        else:raise RuntimeError('Live website did not become healthy')
        run('systemctl','reload','nginx');time.sleep(2)
        body=get('https://novatechsoft.com/downloads').decode()
        assert 'data-applications-catalogue' in body and 'مرکز دانلود</small>' not in body
        for route in ROUTES:assert semantic(get('http://127.0.0.1:4180'+route),route)==record['before'][route],route
        record['status']='DEPLOYED'
    except BaseException:
        pointer(old);shutil.copy2(backup/'novatech-downloads-https.conf','/etc/nginx/snippets/novatech-downloads-https.conf')
        run('systemctl','restart','novatechsoft-site.service');run('nginx','-t',stderr=subprocess.DEVNULL);run('systemctl','reload','nginx')
        record['status']='ROLLED_BACK';raise
    finally:save(file,record)
    run('systemctl','stop','novatech-applications-preview')
    Path('/etc/nginx/conf.d/novatech-applications-preview.conf').unlink()
    run('nginx','-t',stderr=subprocess.DEVNULL);run('systemctl','reload','nginx')
    print(json.dumps({'status':record['status'],'record':str(file),'existingPagesPreserved':True}))


if __name__=='__main__':
    parser=argparse.ArgumentParser();parser.add_argument('action',choices=['stage','activate']);parser.add_argument('target',type=Path)
    parser.add_argument('--resume',type=Path)
    args=parser.parse_args();stage(args.target,args.resume) if args.action=='stage' else activate(args.target)
