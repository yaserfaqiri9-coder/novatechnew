"""Root-only consistent backup of download metadata, APKs and logos.

Run with the service venv: python backup.py /home/novatechsoft.com/backups/<unique-folder>
Writers are briefly locked while referenced immutable files are archived.
"""
from contextlib import closing
import hashlib
import json
import os
from pathlib import Path
import shutil
import sqlite3
import sys
import tarfile


def backup(destination):
    if os.geteuid() != 0:
        raise SystemExit('Run as root.')
    data = Path('/var/lib/novatech-downloads')
    destination.mkdir(mode=0o700,parents=True,exist_ok=False)
    os.chmod(destination,0o700)
    with closing(sqlite3.connect(data/'downloads.sqlite3',timeout=60)) as lock:
        lock.row_factory=sqlite3.Row
        lock.execute('BEGIN IMMEDIATE')
        rows=[dict(row) for row in lock.execute('SELECT * FROM apps')]
        required=sum(row['bytes'] for row in rows) + 128*1024**2
        if shutil.disk_usage(destination).free < required+1024**3:
            raise RuntimeError('Insufficient free disk for backup plus 1 GiB reserve')
        with closing(sqlite3.connect(data/'downloads.sqlite3')) as source, closing(sqlite3.connect(destination/'downloads.sqlite3')) as target:
            source.backup(target)
        with tarfile.open(destination/'files.tar.gz','w:gz') as archive:
            for row in rows:
                archive.add(data/'files'/row['file'],arcname='files/'+row['file'])
                if row['logo']:
                    archive.add(data/'logos'/row['logo'],arcname='logos/'+row['logo'])
        lock.rollback()
    shutil.copy2('/etc/novatech-downloads.env',destination/'private.env')
    shutil.copy2('/etc/systemd/system/novatech-downloads.service',destination/'novatech-downloads.service')
    hashes={}
    for path in destination.iterdir():
        if path.is_file():
            with path.open('rb') as stream:
                hashes[path.name]=hashlib.file_digest(stream,'sha256').hexdigest()
    (destination/'manifest.json').write_text(json.dumps({'apps':len(rows),'sha256':hashes},indent=2))
    for path in destination.iterdir():os.chmod(path,0o600)
    print(json.dumps({'backup':str(destination),'apps':len(rows),'verifiedFiles':len(hashes)}))


if __name__=='__main__':
    backup(Path(sys.argv[1]))
