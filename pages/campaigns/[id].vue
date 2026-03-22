<template>
  <div v-if="campaign" class="space-y-6">
    <!-- Back -->
    <NuxtLink to="/campaigns" class="flex items-center gap-2 text-neon-600 hover:text-neon-400 text-sm transition-colors w-fit">
      ← Kembali ke Campaigns
    </NuxtLink>

    <!-- Hero -->
    <div
      class="relative overflow-hidden rounded-2xl p-8"
      style="background: linear-gradient(135deg, rgba(16,185,129,0.15), rgba(2,44,34,0.4)); border: 1px solid rgba(16,185,129,0.3);"
    >
      <div class="absolute top-0 right-0 w-72 h-72 rounded-full opacity-10 blur-3xl" style="background: #10b981;" />

      <div class="relative z-10">
        <div class="flex items-start justify-between gap-4">
          <div>
            <span :class="statusClass" class="mb-3 inline-block">{{ campaign.status }}</span>
            <h1 class="text-white text-3xl font-bold">{{ campaign.name }}</h1>
            <p class="text-neon-500 mt-2 flex items-center gap-2">
              <span>📍</span> {{ campaign.location || 'Indonesia' }}
              <span class="text-neon-800">·</span>
              <span>🏷️</span> {{ campaign.category }}
            </p>
          </div>
          <div class="text-right flex-shrink-0">
            <p class="text-neon-400 font-bold text-3xl font-mono glow-text">{{ campaign.progress }}%</p>
            <p class="text-neon-700 text-sm">terkumpul</p>
          </div>
        </div>

        <!-- Progress -->
        <div class="mt-6">
          <div class="progress-bar h-3">
            <div class="progress-fill" :style="`width: ${campaign.progress}%`" />
          </div>
          <div class="flex justify-between mt-2">
            <span class="text-neon-400 font-bold">Rp{{ formatMoney(campaign.currentAmount) }}</span>
            <span class="text-neon-700">dari Rp{{ formatMoney(campaign.targetAmount) }}</span>
          </div>
        </div>
      </div>
    </div>

    <!-- Stats -->
    <div class="grid grid-cols-3 gap-4">
      <div class="glass-card p-4 text-center">
        <p class="text-neon-400 font-bold text-2xl font-mono">{{ campaign._count?.donations || 0 }}</p>
        <p class="text-neon-700 text-sm mt-1">Total Donasi</p>
      </div>
      <div class="glass-card p-4 text-center">
        <p class="text-neon-400 font-bold text-2xl font-mono">{{ daysLeft }}</p>
        <p class="text-neon-700 text-sm mt-1">Hari Tersisa</p>
      </div>
      <div class="glass-card p-4 text-center">
        <p class="text-neon-400 font-bold text-2xl font-mono">Rp{{ avgDonation }}</p>
        <p class="text-neon-700 text-sm mt-1">Rata-rata Donasi</p>
      </div>
    </div>

    <!-- Description & Donations -->
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div class="lg:col-span-2 space-y-6">
        <div class="glass-card p-6">
          <h2 class="text-white font-semibold mb-4">📋 Deskripsi Program</h2>
          <p class="text-neon-300/80 leading-relaxed text-sm">{{ campaign.description }}</p>
        </div>

        <div class="glass-card p-6">
          <h2 class="text-white font-semibold mb-4">💰 Donasi Terverifikasi Terbaru</h2>
          <div v-if="campaign.donations?.length" class="space-y-3">
            <div
              v-for="d in campaign.donations"
              :key="d.id"
              class="flex items-center gap-3 p-3 rounded-xl"
              style="border: 1px solid rgba(16,185,129,0.1);"
            >
              <div class="w-8 h-8 rounded-full bg-neon-900/50 flex items-center justify-center text-sm">👤</div>
              <div class="flex-1 min-w-0">
                <p class="text-neon-200 text-sm">{{ d.donor?.name || 'Anonim' }}</p>
                <p class="text-neon-700 text-xs font-mono">{{ formatDate(d.createdAt) }}</p>
              </div>
              <p class="text-neon-400 font-bold text-sm font-mono">Rp{{ formatMoney(d.amount) }}</p>
            </div>
          </div>
          <p v-else class="text-neon-800 text-sm text-center py-8">Belum ada donasi terverifikasi</p>
        </div>
      </div>

      <!-- Sidebar info -->
      <div class="space-y-4">
        <div class="glass-card p-5">
          <h3 class="text-white font-semibold mb-3 text-sm">📅 Timeline</h3>
          <div class="space-y-2 text-sm">
            <div class="flex justify-between">
              <span class="text-neon-700">Mulai</span>
              <span class="text-neon-300 font-mono">{{ formatDate(campaign.startDate) }}</span>
            </div>
            <div v-if="campaign.endDate" class="flex justify-between">
              <span class="text-neon-700">Selesai</span>
              <span class="text-neon-300 font-mono">{{ formatDate(campaign.endDate) }}</span>
            </div>
            <div class="flex justify-between">
              <span class="text-neon-700">Status</span>
              <span :class="statusClass">{{ campaign.status }}</span>
            </div>
          </div>
        </div>

        <div class="glass-card p-5">
          <h3 class="text-white font-semibold mb-3 text-sm">🎯 Milestone</h3>
          <div class="space-y-2">
            <div
              v-for="milestone in milestones"
              :key="milestone.label"
              class="flex items-center gap-2 text-xs"
            >
              <span :class="campaign.progress >= milestone.pct ? 'text-neon-400' : 'text-neon-800'">
                {{ campaign.progress >= milestone.pct ? '✅' : '⬜' }}
              </span>
              <span :class="campaign.progress >= milestone.pct ? 'text-neon-300' : 'text-neon-800'">
                {{ milestone.label }} ({{ milestone.pct }}%)
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>

  <div v-else class="text-center py-20">
    <p class="text-4xl">❓</p>
    <p class="text-neon-600 mt-3">Campaign tidak ditemukan</p>
    <NuxtLink to="/campaigns" class="btn-ghost mt-4 inline-block">← Kembali</NuxtLink>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ middleware: ['auth'] })
const route = useRoute()
const { data: campaign } = await useFetch<any>(`/api/campaigns/${route.params.id}`)

const statusClass = computed(() => {
  const classes: Record<string, string> = {
    ACTIVE: 'badge-active',
    COMPLETED: 'badge-verified',
    PAUSED: 'badge-pending',
  }
  return classes[campaign.value?.status] || 'badge'
})

const daysLeft = computed(() => {
  if (!campaign.value?.endDate) return '∞'
  const diff = new Date(campaign.value.endDate).getTime() - Date.now()
  const days = Math.max(0, Math.ceil(diff / 86400000))
  return days
})

const avgDonation = computed(() => {
  if (!campaign.value?._count?.donations) return '0'
  const avg = campaign.value.currentAmount / campaign.value._count.donations
  if (avg >= 1_000_000) return (avg / 1_000_000).toFixed(0) + 'jt'
  return avg.toLocaleString('id-ID')
})

const milestones = [
  { pct: 25, label: 'Awal' },
  { pct: 50, label: 'Separuh jalan' },
  { pct: 75, label: 'Hampir selesai' },
  { pct: 100, label: 'Target tercapai!' },
]

function formatMoney(val: number) {
  if (val >= 1_000_000_000) return (val / 1_000_000_000).toFixed(1) + 'M'
  if (val >= 1_000_000) return (val / 1_000_000).toFixed(0) + 'jt'
  return val.toLocaleString('id-ID')
}

function formatDate(d: string | Date) {
  return new Date(d).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })
}
</script>
