# 🌿 EcoNGO Bot — WhatsApp Donation Manager

Platform donasi otomatis berbasis WhatsApp AI untuk program konservasi lingkungan NGO. Donatur cukup chat WhatsApp — bot AI akan memandu seluruh proses donasi secara otomatis.

---

## ✨ Fitur Utama

| Fitur | Deskripsi |
|-------|-----------|
| 🤖 **AI Chatbot 24/7** | Percakapan cerdas via OpenRouter (Claude / Gemini / Llama) memandu donatur step-by-step |
| 📱 **Multi Akun WhatsApp** | Kelola beberapa nomor bot sekaligus, masing-masing dapat ditugaskan ke campaign tertentu |
| 📸 **Bukti Transfer Otomatis** | Donatur kirim foto bukti, tersimpan langsung ke database |
| ✅ **Verifikasi Dashboard** | Admin verify/reject donasi dengan notifikasi otomatis ke donatur via WhatsApp |
| 🔐 **Auth Berlapis (RBAC)** | Tiga role: Super Admin, Admin, Verifikator — masing-masing dengan akses halaman berbeda |
| 🌐 **Landing Page Publik** | Halaman publik responsif dengan informasi NGO, campaign aktif, dan CTA donasi |
| 🌿 **Multi Campaign** | Kelola banyak program donasi secara paralel |
| 📊 **Dashboard Real-time** | Statistik donasi, status bot, riwayat percakapan |

---

## 🏗️ Tech Stack

| Layer | Teknologi |
|-------|-----------|
| **Frontend** | Nuxt 3, Vue 3, TailwindCSS |
| **Backend** | Nuxt Server Routes (Nitro) |
| **Database** | MySQL + Prisma ORM |
| **WhatsApp** | @whiskeysockets/baileys |
| **AI** | OpenRouter (Claude / Gemini / Llama) |
| **Auth** | JWT (jose) + bcryptjs, httpOnly cookie |

---

## 🚀 Quick Start

### 1. Clone & Install

```bash
git clone <repo-url> whatsapp-ai
cd whatsapp-ai
npm install
```

### 2. Konfigurasi Environment

```bash
cp .env.example .env
```

Edit `.env`:

```env
# Database
DATABASE_URL="mysql://user:password@localhost:3306/ngo_donation_bot"

# OpenRouter AI
OPENROUTER_API_KEY="sk-or-v1-xxxx"
OPENROUTER_MODEL="anthropic/claude-3.5-haiku"

# Auth — ganti dengan secret yang kuat!
JWT_SECRET="your-super-secret-key-min-32-chars"

# App
APP_NAME="EcoNGO Bot"
APP_URL="http://localhost:3000"
```

### 3. Setup Database

```bash
# Push schema ke MySQL
npm run db:push

# Seed data awal (campaigns, konfigurasi bot, default users)
npm run db:seed
```

### 4. Jalankan

```bash
# Development
npm run dev

# Production
NODE_OPTIONS="--max-old-space-size=4096" npm run build
node .output/server/index.mjs
```

### 5. Hubungkan WhatsApp

1. Login ke dashboard → `http://localhost:3000/login`
2. Pergi ke menu **WhatsApp Bots** → klik **Scan QR**
3. Scan QR dengan WhatsApp → Settings → Linked Devices → Link a Device
4. Bot otomatis aktif dan siap menerima pesan 🟢

---

## 🔐 Sistem Auth & Role

### Default Credentials (dari seeder)

| Email | Password | Role | Akses |
|-------|----------|------|-------|
| `superadmin@econgobot.com` | `superadmin123` | **Super Admin** | Semua fitur + manajemen pengguna |
| `admin@econgobot.com` | `admin123` | **Admin** | Dashboard, campaign, donasi, WA, settings |
| `verifier@econgobot.com` | `verifier123` | **Verifikator** | Dashboard + verifikasi donasi saja |

> ⚠️ Ganti password default setelah login pertama melalui halaman **Pengguna**.

### Akses per Role

| Halaman | Super Admin | Admin | Verifikator |
|---------|:-----------:|:-----:|:-----------:|
| Dashboard | ✅ | ✅ | ✅ |
| Donasi | ✅ | ✅ | ✅ |
| Campaigns | ✅ | ✅ | ❌ |
| Percakapan | ✅ | ✅ | ❌ |
| WhatsApp Bots | ✅ | ✅ | ❌ |
| Pengaturan | ✅ | ✅ | ❌ |
| Pengguna | ✅ | ❌ | ❌ |

---

## 🌐 Halaman

| URL | Akses | Deskripsi |
|-----|-------|-----------|
| `/landing` | Publik | Landing page NGO — informasi, campaign, CTA donasi |
| `/login` | Publik | Halaman login dashboard |
| `/` | Auth | Dashboard statistik |
| `/campaigns` | Admin+ | Manajemen campaign |
| `/donations` | Semua | Verifikasi donasi |
| `/conversations` | Admin+ | Riwayat percakapan bot |
| `/whatsapp` | Admin+ | Manajemen akun WhatsApp bot |
| `/settings` | Admin+ | Konfigurasi bot (bank, greeting, AI model) |
| `/users` | Super Admin | Manajemen pengguna |

---

## 🤖 Alur Bot WhatsApp

```
Donatur kirim pesan
        ↓
AI sambut & perkenalkan NGO
        ↓
Pilih Campaign (daftar program aktif)
        ↓
Input Nama (atau anonim)
        ↓
Input Jumlah (minimal sesuai konfigurasi)
        ↓
Bot kirim info rekening bank
        ↓
Donatur transfer & kirim foto bukti
        ↓
Bot konfirmasi penerimaan + beri ID donasi
        ↓
Admin verify/reject di dashboard
        ↓
Notifikasi otomatis ke donatur via WhatsApp
```

---

## 📁 Struktur Project

```
whatsapp-ai/
├── server/
│   ├── api/
│   │   ├── auth/           # Login, logout, me
│   │   ├── campaigns/      # CRUD campaign
│   │   ├── donations/      # List & verifikasi donasi
│   │   ├── sessions/       # Riwayat percakapan
│   │   ├── users/          # Manajemen pengguna (Super Admin)
│   │   ├── whatsapp/       # Akun bot & status
│   │   ├── public/         # Endpoint publik (tanpa auth)
│   │   ├── config/         # Konfigurasi bot
│   │   └── stats.get.ts    # Statistik dashboard
│   ├── middleware/
│   │   └── 01.auth.ts      # JWT guard semua /api/*
│   ├── services/
│   │   ├── ai.service.ts       # Integrasi OpenRouter
│   │   ├── whatsapp.service.ts # Manajemen socket Baileys
│   │   └── donation.service.ts # Logika proses donasi
│   ├── plugins/
│   │   └── whatsapp.ts     # Auto-start bot saat server up
│   └── utils/
│       ├── prisma.ts        # Singleton Prisma client
│       └── auth.ts          # JWT sign/verify, hash password
├── pages/
│   ├── landing.vue          # Landing page publik
│   ├── login.vue            # Halaman login
│   ├── index.vue            # Dashboard
│   ├── campaigns/
│   ├── donations/
│   ├── conversations/
│   ├── whatsapp/
│   ├── settings/
│   └── users/               # Manajemen pengguna
├── middleware/
│   └── auth.ts              # Nuxt route middleware (client-side)
├── composables/
│   └── useAuth.ts           # State auth global (user, can, logout)
├── components/
│   ├── AppSidebar.vue       # Nav dengan filter role
│   ├── AppHeader.vue        # Header + user info + logout
│   └── ...
├── layouts/
│   └── default.vue
├── prisma/
│   ├── schema.prisma
│   └── seed.js
└── assets/css/main.css
```

---

## 🔌 API Endpoints

### Public (tanpa autentikasi)

| Method | Path | Deskripsi |
|--------|------|-----------|
| POST | `/api/auth/login` | Login, set cookie JWT |
| POST | `/api/auth/logout` | Logout, hapus cookie |
| GET | `/api/public/stats` | Statistik publik untuk landing page |
| GET | `/api/public/campaigns` | Daftar campaign aktif untuk landing page |

### Protected (butuh login)

| Method | Path | Deskripsi |
|--------|------|-----------|
| GET | `/api/auth/me` | Info user yang sedang login |
| GET | `/api/stats` | Statistik dashboard |
| GET/POST | `/api/campaigns` | List / buat campaign |
| GET | `/api/campaigns/:id` | Detail campaign |
| GET | `/api/donations` | List donasi (filterable) |
| POST | `/api/donations/:id/verify` | Verifikasi atau tolak donasi |
| GET/PUT | `/api/config` | Baca / update konfigurasi bot |
| GET | `/api/sessions` | Daftar sesi percakapan |
| GET | `/api/sessions/:id/messages` | Riwayat pesan satu sesi |
| GET/POST | `/api/whatsapp/accounts` | List / tambah akun WhatsApp bot |
| PUT | `/api/whatsapp/accounts/:id` | Edit akun |
| DELETE | `/api/whatsapp/accounts/:id` | Hapus akun (soft delete) |
| GET | `/api/whatsapp/accounts/:id/qr` | QR code untuk scan |
| POST | `/api/whatsapp/accounts/:id/restart` | Restart koneksi bot |
| POST | `/api/whatsapp/accounts/:id/send` | Kirim pesan manual |
| GET/POST | `/api/users` | List / tambah pengguna (Super Admin) |
| PUT | `/api/users/:id` | Edit pengguna |
| DELETE | `/api/users/:id` | Hapus pengguna |

---

## 🛠️ Scripts

```bash
npm run dev          # Development server (hot reload)
npm run build        # Build production
npm run preview      # Preview build lokal
npm run db:push      # Sync schema ke database
npm run db:generate  # Generate Prisma client
npm run db:seed      # Seed data awal
npm run db:studio    # Buka Prisma Studio (GUI database)
```

---

## 📦 Dependencies Utama

```
@whiskeysockets/baileys  — WhatsApp Web API
@prisma/client           — ORM database
jose                     — JWT sign/verify (ESM-compatible)
bcryptjs                 — Hash password
openrouter               — AI model API (via axios)
qrcode                   — Generate QR image
sharp                    — Resize gambar bukti
```

---

Lihat [DEPLOYMENT.md](./DEPLOYMENT.md) untuk panduan deploy ke production server.


---

## Support

If you find this project helpful, consider supporting the developer:

<div align="center">

[![ko-fi](https://ko-fi.com/img/githubbutton_sm.svg)](https://ko-fi.com/T6T61WHJPX)
&nbsp;
<a href="https://trakteer.id/bima_anzalta" target="_blank"><img src="https://edge-cdn.trakteer.id/images/embed/trbtn-red-1.png?v=14-05-2025" height="40" style="border:0px;height:40px;" alt="Trakteer Saya"></a>

</div>