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

Cloudflare بدون Cache Rule هیچ HTML را کش نمی‌کند (`cf-cache-status: DYNAMIC`). در پنل Cloudflare، Caching → Cache Rules یک قانون بسازید:

- شرط: `Hostname equals novatechsoft.com` و `URI Path does not start with /api/`
- Cache eligibility: `Eligible for cache`
- Edge TTL: `Use cache-control header if present, bypass cache if not` (همان s-maxage ده دقیقه‌ای)
- Browser TTL: `Respect origin`

درخواست‌های داخلی Next.js پارامتر `?_rsc=` دارند، پس با HTML در کش قاطی نمی‌شوند. چون TTL ده دقیقه است، بعد از انتشار پاک کردن کش لازم نیست؛ برای دیدن فوری تغییرات می‌توانید Purge Everything بزنید.

بررسی: درخواست دوم به یک صفحه باید `cf-cache-status: HIT` برگرداند:

```bash
curl -sI https://novatechsoft.com/ | grep -i cf-cache-status
```

## سرعت: فشرده‌سازی ویدیوها

ویدیوهای پس‌زمینه بعد از بارگذاری صفحه یا هنگام رسیدن به دید کاربر دانلود می‌شوند (`components/LazyVideo.tsx`) و برای کاربران Data Saver و اینترنت 2G اصلاً دانلود نمی‌شوند. حجم فایل‌ها هنوز زیاد است (`new-reference-home.mp4` حدود 4.2MB، `novatech-portfolio-showreel.mp4` حدود 3.5MB، `Comp-3.mp4` حدود 2.2MB). با ffmpeg، بدون صدا و با `faststart`، معمولاً به یک‌سوم حجم می‌رسند:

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
