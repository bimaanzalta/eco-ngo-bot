<template>
  <aside
    class="w-64 flex-shrink-0 flex flex-col border-r border-forest-800/30"
    style="background: rgba(2, 4, 8, 0.9); backdrop-filter: blur(20px);"
  >
    <!-- Logo -->
    <div class="p-6 border-b border-forest-800/30">
      <div class="flex items-center gap-3">
        <div class="relative w-10 h-10 flex items-center justify-center rounded-xl" style="background: linear-gradient(135deg, #10b981, #22c55e);">
          <span class="text-xl">🌿</span>
          <div class="absolute inset-0 rounded-xl animate-glow-pulse" style="box-shadow: 0 0 20px rgba(16, 185, 129, 0.5);" />
        </div>
        <div>
          <h1 class="text-white font-bold text-sm leading-none">EcoNGO Bot</h1>
          <p class="text-neon-600 text-xs mt-0.5">Donation Manager</p>
        </div>
      </div>
    </div>

    <!-- Navigation -->
    <nav class="flex-1 p-4 space-y-1">
      <NuxtLink
        v-for="item in navItems"
        :key="item.to"
        :to="item.to"
        class="nav-item group flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 text-sm"
        active-class="nav-active"
      >
        <span class="text-lg w-5 text-center flex-shrink-0">{{ item.icon }}</span>
        <span class="font-medium">{{ item.label }}</span>
        <span
          v-if="item.badge"
          class="ml-auto text-xs px-2 py-0.5 rounded-full font-bold"
          :class="item.badgeClass"
        >
          {{ item.badge }}
        </span>
      </NuxtLink>
    </nav>

    <!-- WhatsApp Status -->
    <div class="p-4 border-t border-forest-800/30">
      <WhatsAppStatusBadge />
    </div>

    <!-- Footer -->
    <div class="px-4 pb-4">
      <NuxtLink to="/landing"
        class="flex items-center justify-center gap-1.5 text-xs text-neon-800 hover:text-neon-600 transition-colors mb-2">
        <span>🌐</span> Landing Page
      </NuxtLink>
      <div class="text-center text-dark-400 text-xs">
        <p class="text-neon-600 font-mono">Baileys + OpenRouter</p>
      </div>
    </div>
  </aside>
</template>

<script setup lang="ts">
const { data: stats } = await useFetch('/api/stats', { default: () => ({}) as any })
const { can } = useAuth()

const navItems = computed(() => [
  { to: '/', icon: '📊', label: 'Dashboard', show: true },
  { to: '/campaigns', icon: '🌿', label: 'Campaigns', show: can.value.manageCampaigns },
  {
    to: '/donations',
    icon: '💰',
    label: 'Donasi',
    badge: (stats.value as any)?.pendingDonations || null,
    badgeClass: 'bg-amber-500/20 text-amber-400 border border-amber-500/30',
    show: can.value.manageDonations,
  },
  { to: '/whatsapp', icon: '📱', label: 'WhatsApp Bots', show: can.value.manageWhatsApp },
  { to: '/conversations', icon: '💬', label: 'Percakapan', show: can.value.manageCampaigns },
  { to: '/settings', icon: '⚙️', label: 'Pengaturan', show: can.value.manageSettings },
  { to: '/users', icon: '👥', label: 'Pengguna', show: can.value.manageUsers },
].filter(item => item.show))
</script>

<style scoped>
.nav-item {
  color: #6ee7b7;
}
.nav-item:hover {
  background: rgba(16, 185, 129, 0.08);
  color: #a7f3d0;
}
.nav-active {
  background: rgba(16, 185, 129, 0.15) !important;
  color: #4ade80 !important;
  border: 1px solid rgba(16, 185, 129, 0.3);
  box-shadow: 0 0 20px rgba(16, 185, 129, 0.1);
}
</style>
