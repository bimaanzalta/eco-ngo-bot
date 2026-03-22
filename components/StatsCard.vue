<template>
  <div class="stat-card group hover:scale-[1.02] transition-all duration-300 cursor-default">
    <!-- Glow effect on hover -->
    <div
      class="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"
      :style="`box-shadow: inset 0 0 30px ${glowColor}20;`"
    />

    <div class="flex items-start justify-between relative z-10">
      <div class="text-3xl">{{ icon }}</div>
      <div
        class="text-xs px-2 py-1 rounded-lg font-mono font-semibold"
        :style="`background: ${glowColor}15; color: ${glowColor}; border: 1px solid ${glowColor}30;`"
      >
        {{ trend }}
      </div>
    </div>

    <div class="relative z-10">
      <p class="text-dark-300 text-xs font-medium uppercase tracking-wider">{{ label }}</p>
      <p
        class="text-2xl font-bold mt-1 glow-text"
        :style="`color: ${glowColor}; text-shadow: 0 0 20px ${glowColor}50;`"
      >
        {{ formattedValue }}
      </p>
    </div>

    <!-- Bottom border glow -->
    <div
      class="absolute bottom-0 left-6 right-6 h-px opacity-30"
      :style="`background: linear-gradient(90deg, transparent, ${glowColor}, transparent);`"
    />
  </div>
</template>

<script setup lang="ts">
const props = defineProps<{
  label: string
  value: number | string
  icon: string
  trend?: string
  format?: 'number' | 'currency' | 'percent'
  color?: string
}>()

const glowColor = computed(() => props.color || '#10b981')

const formattedValue = computed(() => {
  if (typeof props.value === 'string') return props.value
  if (props.format === 'currency') {
    return 'Rp' + Number(props.value).toLocaleString('id-ID')
  }
  if (props.format === 'percent') {
    return props.value + '%'
  }
  return Number(props.value).toLocaleString('id-ID')
})
</script>
