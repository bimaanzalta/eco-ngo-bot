<template>
  <header
    class="flex items-center justify-between px-6 py-4 border-b border-forest-800/30 flex-shrink-0"
    style="background: rgba(2, 4, 8, 0.6); backdrop-filter: blur(20px);"
  >
    <!-- Page title -->
    <div>
      <h2 class="text-white font-semibold text-lg">{{ pageTitle }}</h2>
      <p class="text-neon-700 text-sm font-mono">
        {{ currentDate }} · EcoNGO Donation System
      </p>
    </div>

    <!-- Actions -->
    <div class="flex items-center gap-3">
      <!-- Pending badge -->
      <NuxtLink
        to="/donations?status=PENDING"
        class="relative flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all"
        style="background: rgba(245, 158, 11, 0.1); border: 1px solid rgba(245, 158, 11, 0.3); color: #fbbf24;"
      >
        <span>⏳</span>
        <span>{{ pendingCount }} Menunggu</span>
        <span
          v-if="pendingCount > 0"
          class="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-amber-400 animate-ping"
        />
      </NuxtLink>

      <!-- Refresh -->
      <button
        class="p-2 rounded-xl transition-all text-neon-600 hover:text-neon-400"
        style="background: rgba(16, 185, 129, 0.08); border: 1px solid rgba(16, 185, 129, 0.2);"
        @click="refresh"
      >
        <span :class="{ 'animate-spin': loading }">🔄</span>
      </button>

      <!-- User info & logout -->
      <div class="flex items-center gap-2 pl-2 border-l border-forest-800/40">
        <div class="text-right hidden sm:block">
          <p class="text-white text-xs font-semibold leading-none">{{ user?.name }}</p>
          <p class="text-neon-700 text-xs mt-0.5">{{ roleLabel }}</p>
        </div>
        <button
          class="p-2 rounded-xl transition-all text-red-400 hover:text-red-300"
          style="background: rgba(239,68,68,0.08); border: 1px solid rgba(239,68,68,0.15);"
          title="Keluar"
          @click="logout"
        >
          🚪
        </button>
      </div>
    </div>
  </header>
</template>

<script setup lang="ts">
const route = useRoute()
const loading = ref(false)
const { user, roleLabel, logout } = useAuth()

const pageTitles: Record<string, string> = {
  '/': 'Dashboard',
  '/campaigns': 'Campaign Manager',
  '/donations': 'Manajemen Donasi',
  '/conversations': 'Percakapan Bot',
  '/settings': 'Pengaturan',
  '/users': 'Manajemen Pengguna',
  '/whatsapp': 'WhatsApp Bots',
}

const pageTitle = computed(() => pageTitles[route.path] || 'EcoNGO Bot')

const currentDate = computed(() => {
  return new Date().toLocaleDateString('id-ID', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
})

const { data: stats, refresh: refreshStats } = await useFetch('/api/stats', {
  default: () => ({ pendingDonations: 0 }) as any,
})

const pendingCount = computed(() => (stats.value as any)?.pendingDonations || 0)

async function refresh() {
  loading.value = true
  await refreshStats()
  loading.value = false
}
</script>
