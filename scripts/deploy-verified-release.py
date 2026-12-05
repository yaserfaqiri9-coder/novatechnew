#!/usr/bin/env python3
"""Stage and activate a source archive for novatechsoft.com, with guarded rollback.

Run on the audited server as root. No DNS, Cloudflare, database, nginx or service
configuration is changed. The previous release and hashed assets are retained.
"""
import argparse
import hashlib
import json
import os
import pathlib
import pwd
import shutil
import signal
import socket
import subprocess
import tarfile
import time
import urllib.request

SITE = pathlib.Path('/home/novatechsoft.com')
CURRENT = SITE / 'current'
RELEASES = SITE / 'releases'
SERVICE = 'novatechsoft-site.service'
USER = 'novat6247'
ROUTES = ['/', '/about', '/contact', '/web-design', '/accounting-software',
          '/oil-and-gas-software', '/portfolio', '/successful-launches',
          '/client-appreciations', '/client-appreciations/almas-sharq',
          '/client-appreciations/afghan-ariana', '/portfolio/arg-company',
          '/portfolio/mirwais-yaqoobi', '/en/oil-and-gas-erp-afghanistan',
          '/ps/oil-and-gas-erp-afghanistan', '/robots.txt', '/sitemap.xml']


def sha(file):
    with open(file, 'rb') as stream:
        return hashlib.file_digest(stream, 'sha256').hexdigest()


def run(*args, **kwargs):
    return subprocess.run(args, check=True, **kwargs)


def save(file, value):
    temporary = file.with_suffix('.tmp')
    temporary.write_text(json.dumps(value, indent=2))
    temporary.replace(file)


def check(base):
    results = []
    for route in ROUTES:
        request = urllib.request.Request(base + route, headers={'User-Agent': 'Novatech-Release-Verification'})
        with urllib.request.urlopen(request, timeout=30) as response:
            body = response.read()
            assert response.status == 200 and body, route
            if route == '/':
                text = body.decode()
                for name in ['یاسر فقیری', 'علی احمد بختیاری', 'احمد فضیل امیری',
                             'عبدالصبور فیضی', 'محمد نسیم اکبری', 'مصطفی کاتبی',
                             'احمد سعید نظری', 'احمد هدیر امینی', 'سید مهدی کاظمی']:
                    assert name in text, 'Team member missing'
                assert 'home-specialists-track' in text
                assert 'client-appreciations-heading' in text
            results.append({'route': route, 'status': response.status})
    return results


def wait(base):
    for attempt in range(45):
        try:
            with urllib.request.urlopen(base, timeout=3) as response:
                if response.status == 200:
                    return
        except Exception:
            time.sleep(1)
    raise RuntimeError('Preview did not become healthy')


def point(target):
    temporary = SITE / ('current-' + str(os.getpid()) + '.tmp')
    os.symlink(target, temporary)
    os.replace(temporary, CURRENT)


def stop_preview(record):
    try:
        os.killpg(record['previewPid'], signal.SIGTERM)
    except ProcessLookupError:
        pass


def stage(args):
    old = CURRENT.resolve(strict=True)
    assert str(old) == args.expected and old.parent == RELEASES
    archive_path = pathlib.Path(args.archive).resolve(strict=True)
    assert sha(archive_path) == args.sha256
    assert subprocess.check_output(['systemctl', 'is-active', SERVICE], text=True).strip() == 'active'
    with socket.socket() as sock:
        assert sock.connect_ex(('127.0.0.1', 4199)) != 0, 'Preview port occupied'
    name = 'performance-team-' + time.strftime('%Y%m%dT%H%M%SZ', time.gmtime())
    new = RELEASES / name
    backup = SITE / 'backups' / name
    backup.mkdir(mode=0o700, parents=True)
    # The complete deployed source/build and private env are preserved server-side.
    snapshot = backup / 'previous-release.tar.gz'
    run('tar', '-czf', str(snapshot), '--exclude=./node_modules', '--exclude=./.next/cache', '-C', str(old), '.')
    with tarfile.open(snapshot) as archive:
        assert archive.getmember('./.next/BUILD_ID').isfile()
    (backup / 'SHA256SUMS').write_text(sha(snapshot) + '  previous-release.tar.gz\n')
    for config in [pathlib.Path('/etc/systemd/system') / SERVICE,
                   pathlib.Path('/etc/nginx/sites-available/novatechsoft.com')]:
        if config.is_file():
            shutil.copy2(config, backup / config.name)
    new.mkdir()
    with tarfile.open(archive_path) as archive:
        archive.extractall(new, filter='data')
    manifest = json.loads((new / 'DEPLOY-SOURCE-MANIFEST.json').read_text())
    for file, digest in manifest.items():
        assert sha(new / file) == digest, file
    assert sha(old / 'package-lock.json') == sha(new / 'package-lock.json'), 'Dependency lock differs'
    # Turbopack's explicit project root rejects an out-of-root dependency
    # symlink. Copy the verified tree so builds and rollback remain isolated.
    shutil.copytree((old / 'node_modules').resolve(), new / 'node_modules', symlinks=True)
    for private in old.glob('.env*'):
        if private.is_file() and private.name != '.env.example':
            shutil.copy2(private, new / private.name)
    identity = pwd.getpwnam(USER)
    for root, dirs, files in os.walk(new, followlinks=False):
        os.chown(root, identity.pw_uid, identity.pw_gid)
        for item in dirs + files:
            os.chown(pathlib.Path(root) / item, identity.pw_uid, identity.pw_gid, follow_symlinks=False)
    environment = dict(os.environ, NODE_ENV='production', NEXT_TELEMETRY_DISABLED='1')
    with open(backup / 'build.log', 'wb') as log:
        run('runuser', '-u', USER, '--', '/usr/bin/npm', 'run', 'build', cwd=new, env=environment, stdout=log, stderr=subprocess.STDOUT)
    # Old HTML may still be cached at the edge or in a browser: keep its hashes.
    preserved = 0
    for file in (old / '.next/static').rglob('*'):
        if not file.is_file():
            continue
        destination = new / '.next/static' / file.relative_to(old / '.next/static')
        if destination.exists():
            assert sha(file) == sha(destination), 'Hashed asset collision'
        else:
            destination.parent.mkdir(parents=True, exist_ok=True)
            shutil.copy2(file, destination)
            os.chown(destination, identity.pw_uid, identity.pw_gid)
            preserved += 1
    with open(backup / 'preview.log', 'ab') as log:
        preview = subprocess.Popen(['runuser', '-u', USER, '--', '/usr/bin/node',
            str(new / 'node_modules/next/dist/bin/next'), 'start', '-H', '127.0.0.1', '-p', '4199'],
            cwd=new, env=environment, stdin=subprocess.DEVNULL, stdout=log, stderr=log, start_new_session=True)
    record = {'old': str(old), 'new': str(new), 'backup': str(backup), 'previewPid': preview.pid,
              'build': (new / '.next/BUILD_ID').read_text().strip(), 'archiveSha256': args.sha256,
              'preservedAssets': preserved, 'status': 'PREPARING'}
    save(backup / 'deployment.json', record)
    try:
        wait('http://127.0.0.1:4199/')
        record['candidateChecks'] = check('http://127.0.0.1:4199')
        record['status'] = 'PREPARED'
    except Exception:
        stop_preview(record)
        record['status'] = 'PREFLIGHT_FAILED'
        raise
    finally:
        save(backup / 'deployment.json', record)
    print(json.dumps(record, indent=2))


def activate(args):
    file = pathlib.Path(args.record).resolve(strict=True)
    record = json.loads(file.read_text())
    assert record['status'] == 'PREPARED'
    old, new = pathlib.Path(record['old']), pathlib.Path(record['new'])
    assert CURRENT.resolve() == old and new.parent == RELEASES
    assert (new / '.next/BUILD_ID').read_text().strip() == record['build']
    check('http://127.0.0.1:4199')
    try:
        point(new)
        run('systemctl', 'restart', SERVICE)
        wait('http://127.0.0.1:4180/')
        record['originChecks'] = check('http://127.0.0.1:4180')
        record['publicChecks'] = check('https://novatechsoft.com')
        run('systemctl', 'is-active', '--quiet', SERVICE)
        record['status'] = 'DEPLOYED_SMOKE_VERIFIED'
    except Exception:
        point(old)
        run('systemctl', 'restart', SERVICE)
        wait('http://127.0.0.1:4180/')
        record['status'] = 'ROLLED_BACK'
        raise
    finally:
        stop_preview(record)
        save(file, record)
        print(json.dumps(record, indent=2))


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    commands = parser.add_subparsers(dest='command', required=True)
    staging = commands.add_parser('stage')
    staging.add_argument('--archive', required=True)
    staging.add_argument('--sha256', required=True)
    staging.add_argument('--expected', required=True)
    activation = commands.add_parser('activate')
    activation.add_argument('--record', required=True)
    arguments = parser.parse_args()
    (stage if arguments.command == 'stage' else activate)(arguments)
