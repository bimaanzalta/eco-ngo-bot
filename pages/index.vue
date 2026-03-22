<template>
  <div class="space-y-8">
    <!-- Hero Section -->
    <div
      class="relative overflow-hidden rounded-2xl p-8"
      style="background: linear-gradient(135deg, rgba(16,185,129,0.15) 0%, rgba(5,150,105,0.08) 50%, rgba(2,44,34,0.3) 100%); border: 1px solid rgba(16,185,129,0.3);"
    >
      <!-- BG grid pattern -->
      <div class="absolute inset-0 grid-bg opacity-30" />

      <!-- Glow orbs -->
      <div class="absolute top-0 right-0 w-64 h-64 rounded-full opacity-20 blur-3xl" style="background: radial-gradient(circle, #10b981, transparent);" />
      <div class="absolute bottom-0 left-0 w-48 h-48 rounded-full opacity-10 blur-3xl" style="background: radial-gradient(circle, #22c55e, transparent);" />

      <div class="relative z-10">
        <div class="flex items-start justify-between">
          <div>
            <div class="flex items-center gap-3 mb-3">
              <span class="text-4xl animate-float">🌿</span>
              <div>
                <h1 class="text-white text-3xl font-bold">EcoNGO Bot</h1>
                <p class="text-neon-500 font-mono text-sm">Sistem Donasi Otomatis</p>
              </div>
            </div>
            <p class="text-neon-300/80 max-w-lg text-sm leading-relaxed">
              Platform donasi berbasis WhatsApp AI untuk program konservasi lingkungan. Bot cerdas mengumpulkan bukti transfer secara otomatis dan mempermudah verifikasi admin.
            </p>
          </div>

          <!-- Live indicator -->
          <div
            class="flex items-center gap-2 px-4 py-2 rounded-full"
            style="background: rgba(16,185,129,0.1); border: 1px solid rgba(16,185,129,0.3);"
          >
            <span class="w-2 h-2 rounded-full bg-neon-400 animate-pulse" />
            <span class="text-neon-400 text-sm font-medium">Live</span>
          </div>
        </div>
      </div>
    </div>

    <!-- Stats Grid -->
    <div v-if="stats" class="grid grid-cols-2 lg:grid-cols-4 gap-4">
      <StatsCard
        label="Total Donasi"
        :value="stats.totalAmount"
        icon="💰"
        format="currency"
        color="#10b981"
        trend="Verified"
      />
      <StatsCard
        label="Donatur Aktif"
        :value="stats.totalDonors"
        icon="👥"
        color="#22c55e"
        trend="Total"
      />
      <StatsCard
        label="Menunggu Verifikasi"
        :value="stats.pendingDonations"
        icon="⏳"
        color="#f59e0b"
        trend="Pending"
      />
      <StatsCard
        label="Campaign Aktif"
        :value="stats.activeCampaigns"
        icon="🎯"
        color="#4ade80"
        trend="Active"
      />
    </div>

    <!-- Main Grid -->
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <!-- Recent Donations -->
      <div class="lg:col-span-2 glass-card p-6">
        <div class="flex items-center justify-between mb-6">
          <h2 class="text-white font-semibold flex items-center gap-2">
            <span>💰</span> Donasi Terbaru
          </h2>
          <NuxtLink to="/donations" class="text-neon-600 hover:text-neon-400 text-sm transition-colors">
            Lihat semua →
          </NuxtLink>
        </div>

        <div v-if="stats?.recentDonations?.length" class="space-y-3">
          <div
            v-for="d in stats.recentDonations"
            :key="d.id"
            class="flex items-center gap-4 p-3 rounded-xl transition-all hover:bg-neon-900/20"
            style="border: 1px solid rgba(16,185,129,0.1);"
          >
            <div
              class="w-10 h-10 rounded-xl flex items-center justify-center text-lg flex-shrink-0"
              style="background: rgba(16,185,129,0.1);"
            >
              {{ getStatusIcon(d.status) }}
            </div>
            <div class="flex-1 min-w-0">
              <p class="text-white text-sm font-medium truncate">{{ d.donor }}</p>
              <p class="text-neon-700 text-xs truncate">{{ d.campaign }}</p>
            </div>
            <div class="text-right flex-shrink-0">
              <p class="text-neon-400 font-bold text-sm font-mono">Rp{{ formatMoney(d.amount) }}</p>
              <span :class="getStatusClass(d.status)">{{ d.status }}</span>
            </div>
          </div>
        </div>

        <div v-else class="text-center py-12 text-neon-800">
          <p class="text-4xl mb-3">🌱</p>
          <p class="text-sm">Belum ada donasi masuk</p>
          <p class="text-xs mt-1">Bot akan segera aktif menerima donasi</p>
        </div>
      </div>

      <!-- Campaign Overview -->
      <div class="glass-card p-6">
        <div class="flex items-center justify-between mb-6">
          <h2 class="text-white font-semibold flex items-center gap-2">
            <span>🌿</span> Campaign
          </h2>
          <NuxtLink to="/campaigns" class="text-neon-600 hover:text-neon-400 text-sm transition-colors">
            Kelola →
          </NuxtLink>
        </div>

        <div v-if="campaigns?.length" class="space-y-4">
          <div
            v-for="c in campaigns.slice(0, 4)"
            :key="c.id"
            class="space-y-2"
          >
            <div class="flex justify-between items-center">
              <p class="text-neon-200 text-xs font-medium truncate pr-2">{{ c.name }}</p>
              <span class="text-neon-500 text-xs font-mono flex-shrink-0">{{ c.progress }}%</span>
            </div>
            <div class="progress-bar">
              <div class="progress-fill" :style="`width: ${c.progress}%`" />
            </div>
          </div>
        </div>

        <!-- Donation stats -->
        <div class="mt-6 pt-4 border-t border-forest-800/30 grid grid-cols-2 gap-3">
          <div class="text-center">
            <p class="text-neon-400 font-bold text-xl font-mono">{{ stats?.verifiedDonations || 0 }}</p>
            <p class="text-neon-700 text-xs mt-0.5">Terverifikasi</p>
          </div>
          <div class="text-center">
            <p class="text-amber-400 font-bold text-xl font-mono">{{ stats?.pendingDonations || 0 }}</p>
            <p class="text-neon-700 text-xs mt-0.5">Pending</p>
          </div>
        </div>
      </div>
    </div>

    <!-- Bot Flow Info -->
    <div class="glass-card p-6">
      <h2 class="text-white font-semibold mb-6 flex items-center gap-2">
        <span>🤖</span> Alur Bot WhatsApp
      </h2>
      <div class="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3">
        <div
          v-for="(step, i) in botSteps"
          :key="i"
          class="flex flex-col items-center gap-2 p-3 rounded-xl text-center group"
          style="background: rgba(16,185,129,0.05); border: 1px solid rgba(16,185,129,0.15);"
        >
          <div
            class="w-10 h-10 rounded-full flex items-center justify-center text-lg"
            style="background: rgba(16,185,129,0.15); border: 1px solid rgba(16,185,129,0.3);"
          >
            {{ step.icon }}
          </div>
          <p class="text-neon-300 text-xs font-semibold">{{ step.label }}</p>
          <p class="text-neon-700 text-xs leading-tight">{{ step.desc }}</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ middleware: ['auth'] })
const { data: stats } = await useFetch('/api/stats', { default: () => null as any })
const { data: campaigns } = await useFetch('/api/campaigns', { default: () => [] as any[] })

function formatMoney(val: number) {
  if (val >= 1_000_000_000) return (val / 1_000_000_000).toFixed(1) + 'M'
  if (val >= 1_000_000) return (val / 1_000_000).toFixed(0) + 'jt'
  return val.toLocaleString('id-ID')
}

function getStatusIcon(status: string) {
  return { PENDING: '⏳', VERIFIED: '✅', REJECTED: '❌' }[status] || '❓'
}

function getStatusClass(status: string) {
  return { PENDING: 'badge-pending', VERIFIED: 'badge-verified', REJECTED: 'badge-rejected' }[status] || 'badge'
}

const botSteps = [
  { icon: '👋', label: 'Sapa', desc: 'Sambut donatur' },
  { icon: '🎯', label: 'Pilih Campaign', desc: 'Tampilkan opsi' },
  { icon: '👤', label: 'Data Donatur', desc: 'Nama/anonim' },
  { icon: '💵', label: 'Jumlah', desc: 'Input nominal' },
  { icon: '🏦', label: 'Info Transfer', desc: 'No. rekening' },
  { icon: '📸', label: 'Bukti Transfer', desc: 'Upload foto' },
  { icon: '✅', label: 'Konfirmasi', desc: 'Selesai!' },
]
</script>
