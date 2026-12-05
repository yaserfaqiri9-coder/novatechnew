# راهنمای استقرار production نواتیک

این پروژه با Next.js 16 و Node.js اجرا می‌شود و برای استقرار روی یک سرور Linux آماده است.

## نیازمندی‌های سرور

- Ubuntu 22.04 یا جدیدتر
- Node.js 20 یا جدیدتر (ترجیحاً نسخه LTS)
- یک دامنه که به IP سرور اشاره کند؛ مقدار فعلی پروژه `novatechsoft.com` است
- Nginx و گواهی SSL معتبر

## نصب اولیه روی سرور

```bash
sudo apt update
sudo apt install -y nginx git curl

# نصب Node.js LTS با nvm یا روش رسمی مورد اعتماد شما
# سپس بررسی نسخه‌ها:
node --version
npm --version

sudo mkdir -p /var/www/novatech
sudo chown -R "$USER":"$USER" /var/www/novatech
git clone https://github.com/yasinfaqiri96-afk/novatech.git /var/www/novatech
cd /var/www/novatech
npm ci
```

## تنظیم متغیرهای محیطی

فایل محیطی را فقط روی خود سرور ایجاد کنید و در Git commit نکنید:

```bash
cp .env.example .env.local
nano .env.local
```

حداقل مقدار پیشنهادی:

```dotenv
NEXT_PUBLIC_SITE_URL=https://novatechsoft.com
```

برای فرم تماس، در صورت نیاز `LEAD_WEBHOOK_URL` یا متغیرهای WhatsApp را نیز مقداردهی کنید. توکن‌ها و مقادیر خصوصی را در چت، Git یا لاگ‌ها قرار ندهید.

## ساخت و اجرای production

```bash
cd /var/www/novatech
npm ci
npm run lint
npm run typecheck
npm run build
npm run start
```

برنامه به‌صورت پیش‌فرض روی `127.0.0.1:3000` اجرا می‌شود. برای اجرای دائمی، از systemd استفاده کنید.

## سرویس systemd

فایل `/etc/systemd/system/novatech.service` را با محتوای زیر بسازید و مسیر `WorkingDirectory` و `User` را در صورت نیاز تغییر دهید:

```ini
[Unit]
Description=Novatech Next.js website
After=network.target

[Service]
Type=simple
User=www-data
WorkingDirectory=/var/www/novatech
Environment=NODE_ENV=production
Environment=PORT=3000
EnvironmentFile=/var/www/novatech/.env.local
ExecStart=/usr/bin/npm run start
Restart=always
RestartSec=5
NoNewPrivileges=true
PrivateTmp=true

[Install]
WantedBy=multi-user.target
```

سپس:

```bash
sudo chown -R www-data:www-data /var/www/novatech
sudo systemctl daemon-reload
sudo systemctl enable --now novatech
sudo systemctl status novatech
```

بررسی محلی سرویس:

```bash
curl -I http://127.0.0.1:3000
```

## پیکربندی Nginx

فایل `/etc/nginx/sites-available/novatech`:

```nginx
server {
    listen 80;
    listen [::]:80;
    server_name novatechsoft.com www.novatechsoft.com;

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
    }
}
```

فعال‌سازی:

```bash
sudo ln -s /etc/nginx/sites-available/novatech /etc/nginx/sites-enabled/novatech
sudo nginx -t
sudo systemctl reload nginx
```

پس از اطمینان از DNS، SSL رایگان Let's Encrypt را فعال کنید:

```bash
sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx -d novatechsoft.com -d www.novatechsoft.com
```

## روند انتشار نسخه جدید

```bash
cd /var/www/novatech
sudo systemctl stop novatech
git pull --ff-only origin main
npm ci
npm run lint
npm run typecheck
npm run build
sudo systemctl start novatech
sudo systemctl status novatech
```

بعد از انتشار، این مسیرها را بررسی کنید:

```bash
curl -I https://novatechsoft.com/
curl -I https://novatechsoft.com/robots.txt
curl -I https://novatechsoft.com/sitemap.xml
```

برای مشاهده خطاها:

```bash
sudo journalctl -u novatech -n 100 --no-pager
sudo journalctl -u novatech -f
```

## سرعت: کش HTML در Cloudflare

همهٔ صفحات هنگام build به HTML ثابت تبدیل می‌شوند. Nginx روی HTML این هدر را می‌فرستد (از ۲۰۲۶-۱۰-۲۱ روی سرور اعمال شده):

```nginx
proxy_hide_header Cache-Control;
add_header Cache-Control "public, max-age=0, s-maxage=600, stale-while-revalidate=86400" always;
```

- مرورگر هر بار با ETag بررسی می‌کند (`max-age=0`) و دکمهٔ Back از bfcache فوری باز می‌شود.
- Cloudflare می‌تواند هر صفحه را ۱۰ دقیقه نگه دارد و در حین تازه‌سازی، نسخهٔ قبلی را فوراً بدهد.
- مسیر `/api/` در `location ^~ /api/` جدا با `no-store` است و هرگز کش نمی‌شود.
- در هر انتشار، فایل‌های `.next/static` نسخه‌های قبلی به نسخهٔ جدید کپی می‌شوند (`cp -an`) تا HTML کش‌شدهٔ قدیمی هرگز به فایل JS/CSS حذف‌شده اشاره نکند.

### قاعدهٔ ۱: API هرگز کش نشود (اول ساخته شود)

Caching → Cache Rules → Create rule

- نام: `bypass-api`
- عبارت: `starts_with(http.request.uri.path, "/api/")`
- Cache eligibility: **Bypass cache**

این قانون فقط همان محافظت هدر `Cache-Control: no-store` را در لبه هم تحمیل می‌کند؛ فرم تماس و درخواست‌های API هیچ‌وقت از کش داده نمی‌شوند.

### قاعدهٔ ۲: کش HTML با TTL ده دقیقه

- نام: `cache-html-safe`
- عبارت:

```
(host eq "novatechsoft.com" or host eq "www.novatechsoft.com")
and not starts_with(http.request.uri.path, "/api/")
and not any(http.request.uri.query contains "_rsc")
```

- Cache eligibility: **Eligible for cache**
- Edge TTL: **Use cache-control header if present; bypass cache if not** (همان `s-maxage=600` که Nginx می‌فرستد)
- Browser TTL: **Respect origin**
- Cache key: پیش‌فرض (پرس‌وجو بخشی از کلید است، پس `?_rsc=` با HTML قاطی نمی‌شود؛ با این حال در عبارت بالا هم مستثنی شده است)

نتیجه: HTML صفحه‌ها ۱۰ دقیقه در لبه می‌ماند و `TTFB` از ۰٫۴–۰٫۶ ثانیه به چند ده میلی‌ثانیه می‌رسد؛ تصاویر و فونت‌ها طبق هدر یک‌سالهٔ خودشان کش می‌شوند. چون TTL کوتاه است، بعد از هر انتشار پاک کردن کش الزامی نیست؛ برای دیدن فوری تغییرات: Caching → Configuration → **Purge Everything**.

### قاعدهٔ ۳: ریدایرکت www در لبه

`next.config.ts` خودش www را با ۳۰۱ به دامنهٔ اصلی می‌فرستد، اما اگر روزی هدر Host در Cloudflare بازنویسی شود این قانون در لبه تضمین می‌کند:

- Rules → Redirect Rules → Create rule
- عبارت: `http.host eq "www.novatechsoft.com"`
- Type: **Static**, URL: `https://novatechsoft.com`
- Status code: **301**, Preserve query string ✅ (مسیر به‌صورت خودکار حفظ می‌شود)

### قاعدهٔ ۴: HSTS در لبه

SSL/TLS → Edge Certificates → **HSTS**: Enable، `max-age` دوازده ماه، Include subdomains ✅، Preload ❌ (تصمیم یک‌طرفه و فقط با درخواست مالک).
همین هدر در `next.config.ts` هم فرستاده می‌شود، پس حتی بدون این تنظیم، پاسخ‌های عبوری از Cloudflare آن را دارند.

### بررسی پس از اعمال

```bash
# کش HTML: درخواست دوم باید HIT بدهد
curl -sI https://novatechsoft.com/ | grep -i "cf-cache-status\|cache-control\|strict-transport"
# ریدایرکت www
curl -sI https://www.novatechsoft.com/about | grep -i "^HTTP\|^location"
# ۴۰۴ فارسی با کد ۴۰۴
curl -s -o /dev/null -w "%{http_code}\n" https://novatechsoft.com/this-page-does-not-exist
curl -s https://novatechsoft.com/this-page-does-not-exist | grep -o "این صفحه پیدا نشد"
# API نباید کش شود
curl -sI https://novatechsoft.com/api/contact | grep -i "cf-cache-status\|cache-control"
```

## سرعت: فشرده‌سازی ویدیوها

ویدیوهای پس‌زمینه بعد از بارگذاری صفحه یا هنگام رسیدن به دید کاربر دانلود می‌شوند (`components/LazyVideo.tsx`) و برای کاربران Data Saver و اینترنت 2G اصلاً دانلود نمی‌شوند. در تاریخ ۲۰۲۶-۱۲-۰۱ پنج فایل ویدیویی بدون استفاده (۹ مگابایت) از `public/` حذف شد و حجم `public` از ۳۱ به ۲۲ مگابایت رسید. ویدیوی باقی‌ماندهٔ بزرگ، `novatech-portfolio-showreel.mp4` است که فقط در صفحهٔ اصلی و به‌صورت lazy بارگذاری می‌شود. اگر بعداً فایل تازه‌ای اضافه شد، با ffmpeg، بدون صدا و با `faststart` معمولاً به یک‌سوم حجم می‌رسد:

```bash
ffmpeg -i in.mp4 -an -vf "scale='min(1280,iw)':-2,fps=24" -c:v libx264 -crf 28 -preset slow -pix_fmt yuv420p -movflags +faststart out.mp4
```

خروجی را قبل از جایگزینی فایل اصلی، از نظر کیفیت بصری بررسی کنید.

## نکات امنیتی و عملیاتی

- فایل `.env.local` را در Git commit نکنید.
- پورت 3000 را عمومی نکنید؛ فقط Nginx باید به آن دسترسی داشته باشد.
- قبل از هر انتشار، از نسخه فعلی و فایل محیطی پشتیبان بگیرید.
- `npm audit` را دوره‌ای اجرا کنید و به‌روزرسانی‌های breaking را ابتدا در staging آزمایش کنید.
- در صورت خطا، نسخه قبلی را با `git checkout <commit>` برگردانید، سپس `npm ci` و `npm run build` را اجرا و سرویس را restart کنید.


## IndexNow ?? ?? ??? ????????

??? ????? Local ??? ? ?????? ??? ????. ???? `scripts/indexnow.mjs` ?????? [?????? ???? IndexNow](https://www.indexnow.org/documentation) ??? ??????. ???? ???? `public/novatech-3a0c267c758a4cb6a968ad2698785d12.txt` ????? ????? ??? ? ??? ???? ????.

??????? `scripts/deploy-novatech.py` ????? ?? ?? preflight ?? candidate? ? ??? ?? ????????? ?? ????? ????? snapshot ???????. ??? ?? ?? ?????? ??? ? health check? ?????? ????? ????? ?? ?????? ?? candidate ?????? ? URL??? ???? ?? ?????? ????????? ?? ????? ??????. ????? build ID? ???? chunk ?? ????? sitemap ???? ????? ???? ???????. ???? state ????? release ?? `/home/novatechsoft.com/indexnow-state.json` ???? ????? URL ?? ???? ????? ??????.

???????? ????? ???? ?? ???? ??? ???? ???? (?? ??????? baseline ? candidate ???? ??????):

```bash
# ??? ?? ?????????? ???? ??????? ?? ?? ????? backup ???? ?????? ??? ?????
node scripts/indexnow.mjs capture --base https://novatechsoft.com --output /BACKUP/indexnow-before.json
node scripts/indexnow.mjs capture --base http://127.0.0.1:4199 --output /BACKUP/indexnow-candidate.json
# ??? ??? ?? ????????? ? smoke check ????
node scripts/indexnow.mjs submit --before /BACKUP/indexnow-before.json --candidate /BACKUP/indexnow-candidate.json --state /home/novatechsoft.com/indexnow-state.json
```

??? CDN ???? ????? ???? ?? ????????? ???? ?? ????? ????? ?? IndexNow ??? ???? ????? ????? ? ????? `PENDING_RETRY` ??? ??????. ???? ????? Cloudflare/DNS? ?? ?? ????? ?? ????? submit ?? ?? ???? snapshot?? ????? ????. ???? ????? ??????? ???? ???? ?? rollback ???????. ???? 200 ?? 202 ?????? ??????? ??? ? ????? ?????? ?? ????? ?? ???? AI ????. ??? ?????????? URL??? ???? ? ??????????? sitemap ?? ???? ??????? ??? ????? ????? ????? ???????.

??????? ??? ????? ?????? ? QA ?????? ????? ??? ?? ????? ????? ???? ??? ???? ????? ?? ???? ???? ????? ???? ???. ????? ??????? IndexNow ??? ????? ????? Cloudflare ?? DNS ?? ???? ???????.
