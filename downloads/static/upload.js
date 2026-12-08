/* 16 MiB requests remain below CDN upload limits. The APK never enters JS memory as a whole. */
(() => {
  const form = document.getElementById('editor');
  if (!form || !window.fetch) return;
  const status = document.getElementById('upload-status');
  const progress = document.getElementById('upload-progress');
  const button = document.getElementById('submit');
  form.addEventListener('submit', async (event) => {
    const file = form.elements.apk.files[0];
    if (!file) return;
    event.preventDefault();
    if (!file.name.toLowerCase().endsWith('.apk') || file.size > 2 * 1024 ** 3) {
      status.textContent = 'یک فایل APK تا حداکثر ۲ گیگابایت انتخاب کنید.';
      return;
    }
    const headers = {'X-CSRF-Token': form.elements.csrf.value};
    button.disabled = true;
    progress.hidden = false;
    try {
      const start = await fetch('/downloads/admin/uploads', {
        method: 'POST', headers: {...headers, 'Content-Type': 'application/json'},
        body: JSON.stringify({size: file.size}), credentials: 'same-origin'
      });
      if (!start.ok) {
        const error = await start.json().catch(() => ({}));
        throw new Error(error.error || 'شروع بارگذاری انجام نشد؛ ورود و اتصال خود را بررسی کنید.');
      }
      const {token} = await start.json();
      for (let offset = 0; offset < file.size;) {
        const end = Math.min(offset + 16 * 1024 ** 2, file.size);
        const response = await fetch(`/downloads/admin/uploads/${token}`, {
          method: 'POST', headers: {...headers, 'Content-Type': 'application/octet-stream', 'X-Upload-Offset': String(offset)},
          body: file.slice(offset, end), credentials: 'same-origin'
        });
        if (!response.ok) throw new Error('بارگذاری قطع شد؛ اتصال را بررسی و دوباره تلاش کنید.');
        offset = end;
        progress.value = Math.round(offset / file.size * 100);
        status.textContent = `در حال بارگذاری: ${progress.value}٪`;
      }
      status.textContent = 'بررسی امضای APK و ذخیره اطلاعات؛ لطفاً منتظر بمانید…';
      const data = new FormData(form);
      data.delete('apk');
      data.set('upload_token', token);
      const saved = await fetch(form.action, {method: 'POST', body: data, headers, credentials: 'same-origin'});
      if (saved.redirected) {
        location.assign(saved.url);
        return;
      }
      if (saved.status === 400) {
        // Server escapes all submitted fields and never echoes passwords.
        const html = await saved.text();
        const parsed = new DOMParser().parseFromString(html, 'text/html');
        status.textContent = parsed.querySelector('.notice.error')?.textContent || 'اطلاعات فرم معتبر نیست.';
        throw new Error(status.textContent);
      }
      if (!saved.ok) throw new Error('ذخیره انجام نشد. صفحه را تازه و دوباره تلاش کنید.');
      location.reload();
    } catch (error) {
      status.textContent = error.message || 'بارگذاری انجام نشد.';
      button.disabled = false;
    }
  });
})();
