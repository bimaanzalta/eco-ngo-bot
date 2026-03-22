<template>
  <div class="min-h-screen grid-bg overflow-x-hidden" style="background: linear-gradient(135deg, #020408 0%, #0a1628 50%, #022c22 100%);">

    <!-- ── Navbar ──────────────────────────────────────────────────────────── -->
    <header
      class="fixed top-0 inset-x-0 z-50 transition-all duration-300"
      :class="scrolled ? 'bg-dark-950/90 backdrop-blur-xl border-b border-forest-800/30 shadow-xl' : ''"
    >
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between h-16 lg:h-20">
        <!-- Logo -->
        <div class="flex items-center gap-3 flex-shrink-0">
          <div class="relative w-9 h-9 lg:w-10 lg:h-10 flex items-center justify-center rounded-xl" style="background: linear-gradient(135deg, #10b981, #22c55e);">
            <span class="text-xl">🌿</span>
            <div class="absolute inset-0 rounded-xl animate-glow-pulse" style="box-shadow: 0 0 20px rgba(16,185,129,0.5);" />
          </div>
          <div class="hidden sm:block">
            <p class="text-white font-bold text-sm leading-none">EcoNGO Bot</p>
            <p class="text-neon-700 text-xs">Donation Manager</p>
          </div>
        </div>

        <!-- Desktop Nav -->
        <nav class="hidden md:flex items-center gap-1">
          <a v-for="item in navLinks" :key="item.href" :href="item.href"
            class="px-4 py-2 rounded-lg text-sm text-neon-600 hover:text-neon-300 hover:bg-neon-900/20 transition-all">
            {{ item.label }}
          </a>
        </nav>

        <!-- CTA -->
        <div class="flex items-center gap-2 sm:gap-3">
          <NuxtLink to="/login" class="hidden sm:inline-flex btn-ghost text-sm px-4 py-2">
            Masuk
          </NuxtLink>
          <a :href="whatsappUrl" target="_blank" class="btn-neon text-sm px-4 py-2 flex items-center gap-1.5">
            <span>💬</span>
            <span class="hidden sm:inline">Donasi Sekarang</span>
            <span class="sm:hidden">Donasi</span>
          </a>
          <!-- Mobile menu toggle -->
          <button class="md:hidden p-2 rounded-lg text-neon-500" @click="menuOpen = !menuOpen">
            <span class="text-lg">{{ menuOpen ? '✕' : '☰' }}</span>
          </button>
        </div>
      </div>

      <!-- Mobile Nav -->
      <div v-if="menuOpen" class="md:hidden border-t border-forest-800/30 px-4 py-3 space-y-1" style="background: rgba(2,4,8,0.97);">
        <a v-for="item in navLinks" :key="item.href" :href="item.href"
          class="block px-4 py-3 rounded-xl text-sm text-neon-500 hover:text-neon-300 hover:bg-neon-900/20 transition-all"
          @click="menuOpen = false">
          {{ item.label }}
        </a>
        <NuxtLink to="/login" class="block px-4 py-3 rounded-xl text-sm text-neon-400 font-semibold" @click="menuOpen = false">
          Masuk Dashboard →
        </NuxtLink>
      </div>
    </header>

    <!-- ── Hero ───────────────────────────────────────────────────────────── -->
    <section id="home" class="relative pt-28 pb-20 lg:pt-40 lg:pb-32 px-4 sm:px-6 lg:px-8 overflow-hidden">
      <!-- Background blobs -->
      <div class="absolute top-0 left-1/4 w-96 h-96 rounded-full blur-3xl opacity-10 pointer-events-none" style="background: radial-gradient(circle, #10b981, transparent);" />
      <div class="absolute bottom-0 right-1/4 w-80 h-80 rounded-full blur-3xl opacity-8 pointer-events-none" style="background: radial-gradient(circle, #22c55e, transparent);" />

      <div class="max-w-7xl mx-auto">
        <div class="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          <!-- Left: Text -->
          <div class="text-center lg:text-left">
            <div class="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold mb-6"
              style="background: rgba(16,185,129,0.12); border: 1px solid rgba(16,185,129,0.25); color: #4ade80;">
              <span class="w-1.5 h-1.5 rounded-full bg-neon-400 animate-pulse" />
              Bot WhatsApp Aktif 24/7
            </div>

            <h1 class="text-4xl sm:text-5xl lg:text-6xl font-bold text-white leading-tight mb-6">
              Donasi Lebih
              <span class="block" style="background: linear-gradient(135deg, #10b981, #4ade80); -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text;">
                Mudah & Cepat
              </span>
              Lewat WhatsApp
            </h1>

            <p class="text-neon-600 text-lg lg:text-xl leading-relaxed mb-8 max-w-lg mx-auto lg:mx-0">
              Platform donasi berbasis AI yang memungkinkan siapa pun berdonasi untuk program konservasi lingkungan hanya lewat chat WhatsApp — tanpa aplikasi tambahan.
            </p>

            <div class="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
              <a :href="whatsappUrl" target="_blank"
                class="btn-neon flex items-center justify-center gap-2 text-base px-8 py-4">
                <span class="text-xl">💬</span>
                Mulai Donasi via WhatsApp
              </a>
              <a href="#cara-kerja" class="btn-ghost flex items-center justify-center gap-2 text-base px-8 py-4">
                Lihat Cara Kerja
                <span>↓</span>
              </a>
            </div>

            <!-- Trust indicators -->
            <div class="flex items-center gap-4 mt-8 justify-center lg:justify-start text-xs text-neon-700">
              <span class="flex items-center gap-1.5"><span class="text-neon-400">✓</span> 100% Transparan</span>
              <span class="w-px h-4 bg-forest-800/60" />
              <span class="flex items-center gap-1.5"><span class="text-neon-400">✓</span> Verifikasi Manual</span>
              <span class="w-px h-4 bg-forest-800/60" />
              <span class="flex items-center gap-1.5"><span class="text-neon-400">✓</span> AI Powered</span>
            </div>
          </div>

          <!-- Right: Mock WA Chat -->
          <div class="relative flex justify-center lg:justify-end animate-float">
            <div class="w-72 sm:w-80 rounded-3xl overflow-hidden shadow-2xl" style="background: #111b21; border: 1px solid rgba(16,185,129,0.2);">
              <!-- WA Header -->
              <div class="flex items-center gap-3 px-4 py-3" style="background: #202c33;">
                <div class="w-10 h-10 rounded-full flex items-center justify-center text-xl" style="background: linear-gradient(135deg, #10b981, #22c55e);">🌿</div>
                <div class="flex-1">
                  <p class="text-white text-sm font-semibold">EcoNGO Bot</p>
                  <p class="text-xs" style="color: #8696a0;">● Online sekarang</p>
                </div>
              </div>
              <!-- Chat messages -->
              <div class="px-4 py-4 space-y-3 text-sm" style="background: #0b141a; min-height: 280px;">
                <div v-for="msg in chatDemo" :key="msg.id"
                  :class="msg.from === 'bot' ? 'flex justify-start' : 'flex justify-end'">
                  <div
                    class="max-w-[80%] px-3.5 py-2.5 rounded-xl text-xs leading-relaxed"
                    :style="msg.from === 'bot'
                      ? 'background: #202c33; color: #e9edef; border-radius: 0 12px 12px 12px;'
                      : 'background: #005c4b; color: #e9edef; border-radius: 12px 0 12px 12px;'"
                  >
                    {{ msg.text }}
                    <span class="block text-right mt-1 opacity-50" style="font-size: 10px;">{{ msg.time }}</span>
                  </div>
                </div>
                <!-- Typing indicator -->
                <div class="flex justify-start">
                  <div class="px-4 py-3 rounded-xl" style="background: #202c33; border-radius: 0 12px 12px 12px;">
                    <div class="flex gap-1.5 items-center">
                      <span class="w-1.5 h-1.5 rounded-full bg-neon-500 animate-bounce" style="animation-delay:0ms" />
                      <span class="w-1.5 h-1.5 rounded-full bg-neon-500 animate-bounce" style="animation-delay:150ms" />
                      <span class="w-1.5 h-1.5 rounded-full bg-neon-500 animate-bounce" style="animation-delay:300ms" />
                    </div>
                  </div>
                </div>
              </div>
              <!-- Input bar -->
              <div class="flex items-center gap-2 px-3 py-2.5" style="background: #202c33;">
                <div class="flex-1 rounded-full px-4 py-2 text-xs" style="background: #2a3942; color: #8696a0;">
                  Ketik pesan...
                </div>
                <div class="w-8 h-8 rounded-full flex items-center justify-center text-sm" style="background: #00a884;">💬</div>
              </div>
            </div>

            <!-- Floating badges -->
            <div class="absolute -top-4 -right-4 glass-card px-4 py-2.5 rounded-xl text-xs font-semibold text-neon-400 shadow-neon-sm">
              ✅ Bukti diterima!
            </div>
            <div class="absolute -bottom-4 -left-4 glass-card px-4 py-2.5 rounded-xl text-xs font-semibold text-amber-400">
              ⚡ Respon &lt; 5 detik
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- ── Stats Bar ───────────────────────────────────────────────────────── -->
    <section class="py-12 px-4 sm:px-6 lg:px-8 border-y border-forest-800/20" style="background: rgba(16,185,129,0.03);">
      <div class="max-w-7xl mx-auto grid grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-0 lg:divide-x lg:divide-forest-800/30">
        <div v-for="stat in statsDisplay" :key="stat.label" class="text-center py-2 lg:px-8">
          <p class="text-3xl lg:text-4xl font-bold text-white glow-text">{{ stat.value }}</p>
          <p class="text-neon-600 text-sm mt-1">{{ stat.label }}</p>
        </div>
      </div>
    </section>

    <!-- ── Cara Kerja ──────────────────────────────────────────────────────── -->
    <section id="cara-kerja" class="py-20 lg:py-28 px-4 sm:px-6 lg:px-8">
      <div class="max-w-7xl mx-auto">
        <div class="text-center mb-14">
          <p class="text-neon-500 text-sm font-semibold uppercase tracking-widest mb-3">Cara Kerja</p>
          <h2 class="text-3xl sm:text-4xl font-bold text-white mb-4">3 Langkah Mudah Berdonasi</h2>
          <p class="text-neon-600 max-w-xl mx-auto">Tidak perlu daftar akun atau unduh aplikasi baru. Cukup WhatsApp yang sudah ada di ponselmu.</p>
        </div>

        <!-- Steps -->
        <div class="grid sm:grid-cols-3 gap-6 lg:gap-8 relative">
          <!-- Connector line (desktop) -->
          <div class="hidden sm:block absolute top-14 left-1/4 right-1/4 h-px" style="background: linear-gradient(90deg, transparent, rgba(16,185,129,0.4), transparent);" />

          <div v-for="(step, i) in steps" :key="i" class="glass-card p-6 lg:p-8 text-center relative">
            <div class="w-14 h-14 rounded-2xl mx-auto mb-5 flex items-center justify-center text-2xl relative"
              style="background: linear-gradient(135deg, rgba(16,185,129,0.2), rgba(5,150,105,0.1)); border: 1px solid rgba(16,185,129,0.3);">
              {{ step.icon }}
              <div class="absolute -top-2 -right-2 w-6 h-6 rounded-full text-xs font-bold flex items-center justify-center"
                style="background: linear-gradient(135deg, #10b981, #22c55e); color: #020408;">
                {{ i + 1 }}
              </div>
            </div>
            <h3 class="text-white font-bold text-lg mb-2">{{ step.title }}</h3>
            <p class="text-neon-600 text-sm leading-relaxed">{{ step.desc }}</p>
          </div>
        </div>
      </div>
    </section>

    <!-- ── Fitur ───────────────────────────────────────────────────────────── -->
    <section id="fitur" class="py-20 lg:py-28 px-4 sm:px-6 lg:px-8" style="background: rgba(16,185,129,0.02);">
      <div class="max-w-7xl mx-auto">
        <div class="text-center mb-14">
          <p class="text-neon-500 text-sm font-semibold uppercase tracking-widest mb-3">Fitur Unggulan</p>
          <h2 class="text-3xl sm:text-4xl font-bold text-white mb-4">Platform Donasi Modern</h2>
          <p class="text-neon-600 max-w-xl mx-auto">Dibangun dengan teknologi terkini untuk pengalaman donasi yang seamless dan transparan.</p>
        </div>

        <div class="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <div v-for="feat in features" :key="feat.title"
            class="glass-card p-6 group hover:border-neon-500/40 transition-all duration-300 hover:-translate-y-1">
            <div class="text-3xl mb-4">{{ feat.icon }}</div>
            <h3 class="text-white font-bold mb-2">{{ feat.title }}</h3>
            <p class="text-neon-600 text-sm leading-relaxed">{{ feat.desc }}</p>
          </div>
        </div>
      </div>
    </section>

    <!-- ── Campaign Aktif ──────────────────────────────────────────────────── -->
    <section id="campaign" class="py-20 lg:py-28 px-4 sm:px-6 lg:px-8">
      <div class="max-w-7xl mx-auto">
        <div class="flex flex-col sm:flex-row sm:items-end justify-between mb-12 gap-4">
          <div>
            <p class="text-neon-500 text-sm font-semibold uppercase tracking-widest mb-3">Program Aktif</p>
            <h2 class="text-3xl sm:text-4xl font-bold text-white">Campaign Berlangsung</h2>
          </div>
          <a :href="whatsappUrl" target="_blank" class="btn-ghost text-sm self-start sm:self-auto">
            Donasi Sekarang →
          </a>
        </div>

        <div v-if="campaigns?.length" class="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          <div v-for="c in campaigns" :key="c.id" class="glass-card overflow-hidden group hover:-translate-y-1 transition-all duration-300">
            <!-- Category banner -->
            <div class="h-2" style="background: linear-gradient(90deg, #10b981, #22c55e, #4ade80);" />
            <div class="p-5 lg:p-6">
              <div class="flex items-start justify-between mb-3">
                <span class="text-xs px-2.5 py-1 rounded-full font-medium"
                  style="background: rgba(16,185,129,0.12); color: #6ee7b7; border: 1px solid rgba(16,185,129,0.2);">
                  {{ c.category }}
                </span>
                <span v-if="c.location" class="text-xs text-neon-700">📍 {{ c.location }}</span>
              </div>
              <h3 class="text-white font-bold text-base mb-2 line-clamp-2 leading-snug">{{ c.name }}</h3>
              <p class="text-neon-600 text-xs leading-relaxed mb-4 line-clamp-3">{{ c.description }}</p>

              <!-- Progress -->
              <div class="space-y-2">
                <div class="flex justify-between text-xs">
                  <span class="text-neon-400 font-semibold">{{ formatRupiah(c.currentAmount) }}</span>
                  <span class="text-neon-700">{{ c.progress }}%</span>
                </div>
                <div class="progress-bar h-1.5">
                  <div class="progress-fill" :style="{ width: `${c.progress}%` }" />
                </div>
                <p class="text-neon-800 text-xs">Target: {{ formatRupiah(c.targetAmount) }}</p>
              </div>

              <!-- Days left -->
              <div v-if="c.endDate" class="mt-4 text-xs text-neon-700">
                ⏱ {{ daysLeft(c.endDate) }} hari lagi
              </div>
            </div>
          </div>
        </div>

        <!-- Empty state -->
        <div v-else class="text-center py-16">
          <p class="text-4xl mb-3">🌱</p>
          <p class="text-neon-600">Memuat kampanye aktif...</p>
        </div>
      </div>
    </section>

    <!-- ── Tech Stack ──────────────────────────────────────────────────────── -->
    <section class="py-16 px-4 sm:px-6 lg:px-8 border-y border-forest-800/20" style="background: rgba(16,185,129,0.02);">
      <div class="max-w-7xl mx-auto">
        <p class="text-center text-neon-700 text-sm mb-8 uppercase tracking-widest">Ditenagai oleh teknologi terpercaya</p>
        <div class="flex flex-wrap justify-center gap-4 sm:gap-6">
          <div v-for="tech in techStack" :key="tech"
            class="px-5 py-3 rounded-xl text-sm font-mono text-neon-600 transition-all hover:text-neon-300"
            style="background: rgba(16,185,129,0.06); border: 1px solid rgba(16,185,129,0.15);">
            {{ tech }}
          </div>
        </div>
      </div>
    </section>

    <!-- ── CTA ─────────────────────────────────────────────────────────────── -->
    <section id="donasi" class="py-24 lg:py-32 px-4 sm:px-6 lg:px-8 text-center relative overflow-hidden">
      <div class="absolute inset-0 pointer-events-none">
        <div class="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full blur-3xl opacity-10"
          style="background: radial-gradient(circle, #10b981, transparent);" />
      </div>
      <div class="max-w-3xl mx-auto relative">
        <div class="text-6xl mb-6 animate-float">🌿</div>
        <h2 class="text-3xl sm:text-4xl lg:text-5xl font-bold text-white mb-6 leading-tight">
          Bersama Jaga Bumi<br>
          <span style="background: linear-gradient(135deg, #10b981, #4ade80); -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text;">
            Indonesia
          </span>
        </h2>
        <p class="text-neon-600 text-lg mb-10 max-w-xl mx-auto">
          Setiap donasi, sekecil apapun, berarti besar bagi kelestarian lingkungan kita. Mulai sekarang lewat WhatsApp.
        </p>
        <div class="flex flex-col sm:flex-row gap-4 justify-center">
          <a :href="whatsappUrl" target="_blank"
            class="btn-neon text-lg px-10 py-4 flex items-center justify-center gap-2">
            <span class="text-2xl">💬</span>
            Chat WhatsApp Sekarang
          </a>
          <NuxtLink to="/login" class="btn-ghost text-lg px-10 py-4">
            Dashboard Admin →
          </NuxtLink>
        </div>
      </div>
    </section>

    <!-- ── Footer ─────────────────────────────────────────────────────────── -->
    <footer class="border-t border-forest-800/30 py-10 px-4 sm:px-6 lg:px-8" style="background: rgba(2,4,8,0.8);">
      <div class="max-w-7xl mx-auto">
        <div class="grid sm:grid-cols-2 lg:grid-cols-4 gap-8 mb-10">
          <!-- Brand -->
          <div class="sm:col-span-2 lg:col-span-1">
            <div class="flex items-center gap-3 mb-4">
              <div class="w-9 h-9 rounded-xl flex items-center justify-center" style="background: linear-gradient(135deg, #10b981, #22c55e);">
                <span class="text-xl">🌿</span>
              </div>
              <div>
                <p class="text-white font-bold text-sm">EcoNGO Bot</p>
                <p class="text-neon-800 text-xs">by Yayasan Bumi Lestari</p>
              </div>
            </div>
            <p class="text-neon-700 text-xs leading-relaxed">
              Platform donasi berbasis WhatsApp AI untuk program konservasi lingkungan Indonesia.
            </p>
          </div>

          <!-- Program -->
          <div>
            <p class="text-neon-400 font-semibold text-sm mb-4">Program</p>
            <ul class="space-y-2 text-xs text-neon-700">
              <li v-for="c in (campaigns || []).slice(0, 4)" :key="c.id">{{ c.name }}</li>
            </ul>
          </div>

          <!-- Links -->
          <div>
            <p class="text-neon-400 font-semibold text-sm mb-4">Tautan</p>
            <ul class="space-y-2 text-xs text-neon-700">
              <li><a href="#cara-kerja" class="hover:text-neon-400 transition-colors">Cara Kerja</a></li>
              <li><a href="#fitur" class="hover:text-neon-400 transition-colors">Fitur</a></li>
              <li><a href="#campaign" class="hover:text-neon-400 transition-colors">Campaign</a></li>
              <li><NuxtLink to="/login" class="hover:text-neon-400 transition-colors">Dashboard Admin</NuxtLink></li>
            </ul>
          </div>

          <!-- Contact -->
          <div>
            <p class="text-neon-400 font-semibold text-sm mb-4">Kontak</p>
            <ul class="space-y-2 text-xs text-neon-700">
              <li class="flex items-center gap-2"><span>💬</span> WhatsApp Bot</li>
              <li class="flex items-center gap-2"><span>📧</span> info@bumilestari.id</li>
              <li class="flex items-center gap-2"><span>🏢</span> Jakarta, Indonesia</li>
            </ul>
          </div>
        </div>

        <div class="border-t border-forest-800/20 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-neon-800">
          <p>© {{ new Date().getFullYear() }} Yayasan Bumi Lestari. Hak cipta dilindungi.</p>
          <p class="font-mono">Powered by Baileys · OpenRouter · Nuxt 3</p>
        </div>
      </div>
    </footer>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: false, middleware: [] })

// ── Data ──────────────────────────────────────────────────────────────────────
const { data: publicStats } = await useFetch('/api/public/stats', { default: () => ({ totalDonations: 0, totalCampaigns: 0, totalDonors: 0, totalAmount: 0 }) })
const { data: campaigns }   = await useFetch<any[]>('/api/public/campaigns', { default: () => [] })

// ── State ─────────────────────────────────────────────────────────────────────
const scrolled  = ref(false)
const menuOpen  = ref(false)

const whatsappUrl = 'https://wa.me/628123456789?text=Halo%20EcoNGO%2C%20saya%20ingin%20berdonasi!'

onMounted(() => {
  window.addEventListener('scroll', () => { scrolled.value = window.scrollY > 20 })
})

// ── Nav ───────────────────────────────────────────────────────────────────────
const navLinks = [
  { href: '#home',      label: 'Beranda' },
  { href: '#cara-kerja',label: 'Cara Kerja' },
  { href: '#fitur',     label: 'Fitur' },
  { href: '#campaign',  label: 'Campaign' },
  { href: '#donasi',    label: 'Donasi' },
]

// ── Stats ─────────────────────────────────────────────────────────────────────
const statsDisplay = computed(() => [
  { label: 'Donasi Terverifikasi',   value: publicStats.value.totalDonations.toLocaleString('id-ID') },
  { label: 'Campaign Aktif',         value: publicStats.value.totalCampaigns },
  { label: 'Total Donatur',          value: publicStats.value.totalDonors.toLocaleString('id-ID') },
  { label: 'Dana Terkumpul',         value: formatRupiahShort(publicStats.value.totalAmount) },
])

// ── Content ───────────────────────────────────────────────────────────────────
const chatDemo = [
  { id: 1, from: 'bot',  text: 'Halo! 🌿 Selamat datang di EcoNGO Bot. Saya siap membantu Anda berdonasi untuk program konservasi Indonesia.', time: '09:01' },
  { id: 2, from: 'user', text: 'Saya mau donasi untuk reboisasi hutan', time: '09:02' },
  { id: 3, from: 'bot',  text: '🌳 Pilihan yang luar biasa! Program Reboisasi Hutan Kalimantan sudah terkumpul Rp1,25M dari target Rp5M. Berapa yang ingin Anda sumbangkan?', time: '09:02' },
]

const steps = [
  { icon: '💬', title: 'Chat WhatsApp Bot', desc: 'Mulai percakapan dengan bot kami. AI akan menyambut dan menjelaskan program donasi yang tersedia.' },
  { icon: '🌿', title: 'Pilih Program Donasi', desc: 'Pilih campaign yang ingin Anda dukung — reboisasi, konservasi laut, satwa liar, dan lainnya.' },
  { icon: '✅', title: 'Transfer & Kirim Bukti', desc: 'Transfer ke rekening yang diberikan, lalu kirim foto bukti transfer. Bot akan memproses verifikasi.' },
]

const features = [
  { icon: '🤖', title: 'AI Chatbot 24/7', desc: 'Bot berbasis AI selalu siap melayani donatur kapanpun, menjawab pertanyaan, dan memandu proses donasi.' },
  { icon: '🌿', title: 'Multi Campaign', desc: 'Kelola banyak program konservasi sekaligus. Setiap donatur dapat memilih cause yang paling mereka pedulikan.' },
  { icon: '⚡', title: 'Verifikasi Cepat', desc: 'Tim admin memverifikasi bukti transfer langsung dari dashboard. Donatur mendapat konfirmasi otomatis via WhatsApp.' },
  { icon: '📊', title: 'Laporan Real-time', desc: 'Dashboard admin dengan statistik lengkap — jumlah donasi, progress campaign, dan riwayat percakapan.' },
  { icon: '🔒', title: 'Akses Berlapis', desc: 'Sistem role Super Admin, Admin, dan Verifikator memastikan pengelolaan dana yang aman dan terstruktur.' },
  { icon: '📱', title: 'Multi Akun WA', desc: 'Dukung multiple nomor WhatsApp bot, masing-masing dapat ditugaskan ke campaign tertentu.' },
  { icon: '🌐', title: 'Tanpa Aplikasi', desc: 'Donatur hanya butuh WhatsApp. Tidak perlu install apapun atau membuat akun baru.' },
  { icon: '💾', title: 'Riwayat Lengkap', desc: 'Setiap percakapan dan transaksi tersimpan rapi dan dapat diaudit kapan saja.' },
]

const techStack = ['Nuxt 3', 'Baileys (WhatsApp)', 'OpenRouter AI', 'Prisma ORM', 'MySQL', 'TailwindCSS', 'TypeScript', 'Node.js']

// ── Helpers ───────────────────────────────────────────────────────────────────
function formatRupiah(n: number) {
  return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(n)
}

function formatRupiahShort(n: number) {
  if (n >= 1_000_000_000) return `Rp${(n / 1_000_000_000).toFixed(1)}M`
  if (n >= 1_000_000)     return `Rp${(n / 1_000_000).toFixed(0)}Jt`
  return formatRupiah(n)
}

function daysLeft(endDate: string) {
  const diff = new Date(endDate).getTime() - Date.now()
  return Math.max(0, Math.ceil(diff / 86_400_000))
}
</script>

<style scoped>
.line-clamp-2 {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.line-clamp-3 {
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
html {
  scroll-behavior: smooth;
}
</style>
