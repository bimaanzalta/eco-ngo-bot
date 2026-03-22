<template>
  <NuxtLink :to="`/campaigns/${campaign.id}`" class="block">
    <div class="glass-card p-5 h-full flex flex-col gap-4 hover:scale-[1.02] transition-all duration-300 group">
      <!-- Header -->
      <div class="flex items-start gap-3">
        <div
          class="w-12 h-12 rounded-xl flex items-center justify-center text-xl flex-shrink-0"
          style="background: rgba(16, 185, 129, 0.15); border: 1px solid rgba(16, 185, 129, 0.3);"
        >
          {{ categoryIcon }}
        </div>
        <div class="flex-1 min-w-0">
          <h3 class="text-white font-semibold text-sm leading-snug group-hover:text-neon-400 transition-colors line-clamp-2">
            {{ campaign.name }}
          </h3>
          <p class="text-neon-700 text-xs mt-1">📍 {{ campaign.location || 'Indonesia' }}</p>
        </div>
        <span :class="statusClass">{{ campaign.status }}</span>
      </div>

      <!-- Description -->
      <p class="text-dark-300 text-xs leading-relaxed line-clamp-2 flex-1">{{ campaign.description }}</p>

      <!-- Progress -->
      <div>
        <div class="flex justify-between items-center mb-2">
          <span class="text-neon-400 font-bold text-sm font-mono">
            Rp{{ formatMoney(campaign.currentAmount) }}
          </span>
          <span class="text-dark-400 text-xs">{{ campaign.progress }}%</span>
        </div>
        <div class="progress-bar">
          <div class="progress-fill" :style="`width: ${campaign.progress}%`" />
        </div>
        <div class="flex justify-between mt-1.5">
          <span class="text-dark-400 text-xs">Target: Rp{{ formatMoney(campaign.targetAmount) }}</span>
          <span class="text-dark-400 text-xs">{{ campaign.donationCount }} donatur</span>
        </div>
      </div>

      <!-- Footer -->
      <div class="flex items-center justify-between pt-2 border-t border-forest-800/30">
        <span
          class="text-xs px-2 py-1 rounded-lg"
          style="background: rgba(16, 185, 129, 0.1); color: #6ee7b7; border: 1px solid rgba(16, 185, 129, 0.2);"
        >
          🏷️ {{ campaign.category }}
        </span>
        <span class="text-neon-600 text-xs">Lihat detail →</span>
      </div>
    </div>
  </NuxtLink>
</template>

<script setup lang="ts">
const props = defineProps<{
  campaign: {
    id: number
    name: string
    description: string
    targetAmount: number
    currentAmount: number
    progress: number
    status: string
    category: string
    location?: string | null
    donationCount: number
  }
}>()

const categoryIcons: Record<string, string> = {
  'Reboisasi': '🌳',
  'Konservasi Laut': '🐠',
  'Satwa Liar': '🦧',
  'Ekosistem Pesisir': '🌊',
  'Energi Bersih': '☀️',
  'Lingkungan': '♻️',
}

const categoryIcon = computed(() => categoryIcons[props.campaign.category] || '🌿')

const statusClass = computed(() => {
  const classes: Record<string, string> = {
    ACTIVE: 'badge-active',
    COMPLETED: 'badge-verified',
    PAUSED: 'badge-pending',
    DRAFT: 'badge',
  }
  return classes[props.campaign.status] || 'badge'
})

function formatMoney(val: number) {
  if (val >= 1_000_000_000) return (val / 1_000_000_000).toFixed(1) + 'M'
  if (val >= 1_000_000) return (val / 1_000_000).toFixed(0) + 'jt'
  return val.toLocaleString('id-ID')
}
</script>
