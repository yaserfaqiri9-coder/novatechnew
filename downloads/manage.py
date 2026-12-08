"""Root-only password rotation; no password is accepted through shell arguments."""
import getpass
import os
from pathlib import Path
import subprocess

if __name__ == '__main__':
    if os.geteuid() != 0:
        raise SystemExit('Run as root on the download server.')
    from werkzeug.security import generate_password_hash
    password = getpass.getpass('New admin password (16+ characters): ')
    if len(password) < 16 or len(password) > 128:
        raise SystemExit('Use 16 to 128 characters.')
    if password != getpass.getpass('Repeat new password: '):
        raise SystemExit('Passwords did not match.')
    target = Path('/etc/novatech-downloads.env')
    lines = target.read_text().splitlines()
    assert sum(line.startswith('DOWNLOADS_ADMIN_HASH=') for line in lines) == 1
    temporary = target.with_suffix('.env.new')
    fd = os.open(temporary, os.O_CREAT | os.O_EXCL | os.O_WRONLY, 0o600)
    with os.fdopen(fd, 'w') as stream:
        for line in lines:
            stream.write(('DOWNLOADS_ADMIN_HASH=' + generate_password_hash(password) if line.startswith('DOWNLOADS_ADMIN_HASH=') else line) + '\n')
    temporary.replace(target)
    subprocess.run(['systemctl', 'restart', 'novatech-downloads.service'], check=True)
    print('Password updated; previous admin sessions are invalidated.')
