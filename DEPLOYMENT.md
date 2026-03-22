# 🚀 Deployment Guide — EcoNGO Bot

Panduan lengkap deploy ke production server (Ubuntu/Debian). Panduan ini mencakup tiga opsi: **PM2 (VPS)**, **Docker**, dan **Docker Compose**.

---

## Prasyarat

| Komponen | Versi Minimum |
|----------|---------------|
| Node.js | 18.x LTS |
| npm | 9.x |
| MySQL | 8.0 |
| OS | Ubuntu 20.04+ / Debian 11+ |
| RAM | 1 GB (minimal), 2 GB (direkomendasikan) |

---

## Opsi 1 — PM2 di VPS (Direkomendasikan)

### 1. Persiapan Server

```bash
# Update paket
sudo apt update && sudo apt upgrade -y

# Install Node.js 20 LTS
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs

# Install PM2 secara global
sudo npm install -g pm2

# Install MySQL
sudo apt install -y mysql-server
sudo mysql_secure_installation
```

### 2. Setup Database

```sql
-- Buat database dan user khusus
CREATE DATABASE ngo_donation_bot CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'econgobot'@'localhost' IDENTIFIED BY 'password_kuat_di_sini';
GRANT ALL PRIVILEGES ON ngo_donation_bot.* TO 'econgobot'@'localhost';
FLUSH PRIVILEGES;
```

### 3. Deploy Aplikasi

```bash
# Clone repo
git clone <repo-url> /var/www/whatsapp-ai
cd /var/www/whatsapp-ai

# Install dependencies
npm install

# Buat file .env
cp .env.example .env
nano .env
```

Isi `.env` untuk production:

```env
DATABASE_URL="mysql://econgobot:password_kuat_di_sini@localhost:3306/ngo_donation_bot"

OPENROUTER_API_KEY="sk-or-v1-xxxx"
OPENROUTER_MODEL="anthropic/claude-3.5-haiku"

JWT_SECRET="random-string-sangat-panjang-dan-kuat-minimal-64-karakter"

APP_NAME="EcoNGO Bot"
APP_URL="https://yourdomain.com"

WHATSAPP_SESSION_DIR="/var/www/whatsapp-ai/whatsapp-session"
UPLOAD_DIR="/var/www/whatsapp-ai/public/uploads"
```

```bash
# Setup database
npm run db:push
npm run db:seed

# Build aplikasi
NODE_OPTIONS="--max-old-space-size=4096" npm run build
```

### 4. Konfigurasi PM2

Buat file `ecosystem.config.cjs` di root project:

```js
module.exports = {
  apps: [
    {
      name: 'econgobot',
      script: '.output/server/index.mjs',
      instances: 1,
      autorestart: true,
      watch: false,
      max_memory_restart: '1G',
      env: {
        NODE_ENV: 'production',
        PORT: 3000,
      },
      error_file: '/var/log/econgobot/err.log',
      out_file:   '/var/log/econgobot/out.log',
      log_date_format: 'YYYY-MM-DD HH:mm:ss',
    },
  ],
}
```

```bash
# Buat direktori log
sudo mkdir -p /var/log/econgobot
sudo chown $USER:$USER /var/log/econgobot

# Jalankan dengan PM2
pm2 start ecosystem.config.cjs

# Simpan konfigurasi PM2 agar auto-start setelah reboot
pm2 save
pm2 startup
# Jalankan perintah yang muncul dari pm2 startup
```

### 5. Konfigurasi Nginx (Reverse Proxy)

```bash
sudo apt install -y nginx
sudo nano /etc/nginx/sites-available/econgobot
```

```nginx
server {
    listen 80;
    server_name yourdomain.com www.yourdomain.com;

    # Redirect ke HTTPS
    return 301 https://$host$request_uri;
}

server {
    listen 443 ssl http2;
    server_name yourdomain.com www.yourdomain.com;

    ssl_certificate     /etc/letsencrypt/live/yourdomain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/yourdomain.com/privkey.pem;

    # Keamanan tambahan
    add_header X-Frame-Options "SAMEORIGIN";
    add_header X-Content-Type-Options "nosniff";
    add_header X-XSS-Protection "1; mode=block";

    # Upload limit (untuk bukti transfer)
    client_max_body_size 10M;

    location / {
        proxy_pass         http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header   Upgrade $http_upgrade;
        proxy_set_header   Connection 'upgrade';
        proxy_set_header   Host $host;
        proxy_set_header   X-Real-IP $remote_addr;
        proxy_set_header   X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header   X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
        proxy_read_timeout 86400s;
    }

    # Cache aset statis
    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff2)$ {
        proxy_pass       http://localhost:3000;
        proxy_set_header Host $host;
        expires          30d;
        add_header       Cache-Control "public, no-transform";
    }
}
```

```bash
# Aktifkan site
sudo ln -s /etc/nginx/sites-available/econgobot /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx

# Install SSL dengan Certbot
sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com
```

---

## Opsi 2 — Docker

### Dockerfile

Buat `Dockerfile` di root project:

```dockerfile
FROM node:20-alpine AS builder

WORKDIR /app
COPY package*.json ./
RUN npm ci

COPY . .
RUN NODE_OPTIONS="--max-old-space-size=4096" npm run build

# ── Production image ──────────────────────────────────────────────────────────
FROM node:20-alpine AS runner

WORKDIR /app

# Install dependencies runtime saja
COPY package*.json ./
RUN npm ci --omit=dev

# Copy build output
COPY --from=builder /app/.output ./.output
COPY --from=builder /app/prisma ./prisma
COPY --from=builder /app/node_modules/.prisma ./node_modules/.prisma

# Direktori persistent
RUN mkdir -p whatsapp-session public/uploads

EXPOSE 3000
ENV NODE_ENV=production

CMD ["node", ".output/server/index.mjs"]
```

### Build & Run

```bash
# Build image
docker build -t econgobot:latest .

# Run container
docker run -d \
  --name econgobot \
  --restart unless-stopped \
  -p 3000:3000 \
  -e DATABASE_URL="mysql://user:pass@host:3306/ngo_donation_bot" \
  -e OPENROUTER_API_KEY="sk-or-v1-xxxx" \
  -e JWT_SECRET="your-secret-here" \
  -e APP_URL="https://yourdomain.com" \
  -v econgobot-session:/app/whatsapp-session \
  -v econgobot-uploads:/app/public/uploads \
  econgobot:latest
```

---

## Opsi 3 — Docker Compose (Direkomendasikan untuk Docker)

Buat `docker-compose.yml` di root project:

```yaml
services:
  app:
    build: .
    container_name: econgobot_app
    restart: unless-stopped
    ports:
      - "3000:3000"
    environment:
      NODE_ENV: production
      DATABASE_URL: mysql://econgobot:${DB_PASSWORD}@db:3306/ngo_donation_bot
      OPENROUTER_API_KEY: ${OPENROUTER_API_KEY}
      OPENROUTER_MODEL: ${OPENROUTER_MODEL:-anthropic/claude-3.5-haiku}
      JWT_SECRET: ${JWT_SECRET}
      APP_NAME: ${APP_NAME:-EcoNGO Bot}
      APP_URL: ${APP_URL:-http://localhost:3000}
      WHATSAPP_SESSION_DIR: /app/whatsapp-session
      UPLOAD_DIR: /app/public/uploads
    volumes:
      - wa_session:/app/whatsapp-session
      - uploads:/app/public/uploads
    depends_on:
      db:
        condition: service_healthy

  db:
    image: mysql:8.0
    container_name: econgobot_db
    restart: unless-stopped
    environment:
      MYSQL_DATABASE: ngo_donation_bot
      MYSQL_USER: econgobot
      MYSQL_PASSWORD: ${DB_PASSWORD}
      MYSQL_ROOT_PASSWORD: ${DB_ROOT_PASSWORD}
    volumes:
      - mysql_data:/var/lib/mysql
    healthcheck:
      test: ["CMD", "mysqladmin", "ping", "-h", "localhost", "-u", "econgobot", "-p${DB_PASSWORD}"]
      interval: 10s
      timeout: 5s
      retries: 5

volumes:
  mysql_data:
  wa_session:
  uploads:
```

Buat `.env.docker`:

```env
DB_PASSWORD=password_database_kuat
DB_ROOT_PASSWORD=root_password_kuat
OPENROUTER_API_KEY=sk-or-v1-xxxx
JWT_SECRET=random-string-panjang-minimal-64-karakter
APP_URL=https://yourdomain.com
```

```bash
# Jalankan
docker compose --env-file .env.docker up -d

# Inisialisasi database (hanya pertama kali)
docker compose exec app npm run db:push
docker compose exec app npm run db:seed

# Lihat log
docker compose logs -f app

# Update ke versi baru
git pull
docker compose --env-file .env.docker up -d --build
```

---

## Manajemen Setelah Deploy

### PM2 Commands

```bash
pm2 status                    # Status semua proses
pm2 logs econgobot            # Lihat log real-time
pm2 logs econgobot --lines 100 # 100 baris terakhir
pm2 restart econgobot         # Restart aplikasi
pm2 reload econgobot          # Zero-downtime reload
pm2 stop econgobot            # Stop aplikasi
pm2 monit                     # Monitor CPU & RAM
```

### Update Aplikasi (PM2)

```bash
cd /var/www/whatsapp-ai
git pull origin main
npm install
npm run db:push               # Jika ada perubahan schema
NODE_OPTIONS="--max-old-space-size=4096" npm run build
pm2 reload econgobot
```

### Backup Database

```bash
# Backup manual
mysqldump -u econgobot -p ngo_donation_bot > backup_$(date +%Y%m%d_%H%M%S).sql

# Crontab otomatis setiap hari jam 02:00
crontab -e
# Tambahkan baris berikut:
0 2 * * * mysqldump -u econgobot -pPASSWORD ngo_donation_bot | gzip > /backups/ngo_$(date +\%Y\%m\%d).sql.gz
```

### Reset Sesi WhatsApp

Jika bot tidak bisa connect atau diminta scan ulang:

```bash
# PM2: hapus folder sesi lalu restart
rm -rf /var/www/whatsapp-ai/whatsapp-session/bot-*/creds.json
pm2 restart econgobot

# Docker: hapus volume sesi
docker compose exec app rm -rf /app/whatsapp-session/bot-*/creds.json
docker compose restart app
```

---

## Keamanan Production

### Checklist Wajib

- [ ] Ganti semua password default seeder (`superadmin123`, `admin123`, `verifier123`)
- [ ] `JWT_SECRET` minimal 64 karakter random (`openssl rand -base64 64`)
- [ ] `DATABASE_URL` menggunakan user dengan hak akses minimal (bukan root)
- [ ] Aktifkan HTTPS dengan SSL/TLS (Certbot)
- [ ] Firewall: hanya buka port 80, 443, 22
- [ ] Nonaktifkan akses MySQL dari luar (bind-address = 127.0.0.1)
- [ ] Set `APP_URL` ke domain production (digunakan untuk cookie security)

### Generate JWT Secret yang Kuat

```bash
openssl rand -base64 64
```

### Konfigurasi Firewall (UFW)

```bash
sudo ufw allow 22/tcp    # SSH
sudo ufw allow 80/tcp    # HTTP
sudo ufw allow 443/tcp   # HTTPS
sudo ufw enable
sudo ufw status
```

---

## Monitoring & Logs

### Lokasi Log

| Log | Path (PM2) | Path (Docker) |
|-----|-----------|---------------|
| Aplikasi stdout | `/var/log/econgobot/out.log` | `docker compose logs app` |
| Aplikasi stderr | `/var/log/econgobot/err.log` | `docker compose logs app` |
| Nginx access | `/var/log/nginx/access.log` | — |
| Nginx error | `/var/log/nginx/error.log` | — |

### Cek Health

```bash
# Cek proses berjalan
pm2 status

# Cek port terbuka
ss -tlnp | grep 3000

# Cek koneksi database
mysql -u econgobot -p -e "SELECT 1"

# Test endpoint health
curl -s http://localhost:3000/api/public/stats | jq
```

---

## Troubleshooting

### Bot WhatsApp tidak connect

```
[WA #1] Timed Out / Error: Connection Failure
```

**Solusi:**
- Pastikan server punya akses internet ke `web.whatsapp.com`
- Coba scan ulang QR: hapus folder `whatsapp-session/bot-*/` lalu restart
- Jika di Docker: periksa DNS container bisa resolve `web.whatsapp.com`

### Build error: JavaScript heap out of memory

```bash
NODE_OPTIONS="--max-old-space-size=4096" npm run build
```

### Prisma Client tidak ter-generate

```bash
npm run db:generate
pm2 restart econgobot
```

### Cookie auth tidak tersimpan

Pastikan `APP_URL` di `.env` sesuai dengan domain yang diakses (termasuk `https://`). Cookie `SameSite=Strict` tidak akan dikirim jika domain tidak cocok.

### Error 401 setelah deploy ulang

JWT secret berubah akan membuat semua token lama invalid. Pengguna perlu login ulang — ini perilaku yang benar.
