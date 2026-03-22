<template>
  <div class="glass-card p-3 rounded-xl">
    <div class="flex items-center gap-2">
      <!-- Status dot -->
      <div
        class="w-2.5 h-2.5 rounded-full flex-shrink-0"
        :class="{
          'bg-neon-400 animate-pulse shadow-neon-sm': status === 'connected',
          'bg-amber-400 animate-pulse': status === 'qr_ready',
          'bg-red-400': status === 'disconnected',
          'bg-yellow-400 animate-pulse': status === 'connecting',
        }"
      />

      <div class="flex-1 min-w-0">
        <p class="text-xs font-semibold" :class="statusTextClass">{{ statusLabel }}</p>
        <p v-if="phone" class="text-xs text-neon-700 font-mono truncate">+{{ phone }}</p>
      </div>

      <!-- Connect button / QR viewer -->
      <button
        v-if="status !== 'connected'"
        class="text-xs px-2 py-1 rounded-lg text-neon-400 hover:text-neon-300 transition-colors"
        style="background: rgba(16, 185, 129, 0.1); border: 1px solid rgba(16, 185, 129, 0.2);"
        @click="showQR = true"
      >
        QR
      </button>
    </div>

    <!-- QR Modal -->
    <Teleport to="body">
      <div
        v-if="showQR"
        class="fixed inset-0 z-50 flex items-center justify-center"
        style="background: rgba(0,0,0,0.8); backdrop-filter: blur(10px);"
        @click.self="showQR = false"
      >
        <div class="glass-card p-8 rounded-2xl text-center max-w-sm w-full mx-4">
          <h3 class="text-white font-bold text-lg mb-2">Scan QR WhatsApp</h3>
          <p class="text-neon-600 text-sm mb-6">Buka WhatsApp → Perangkat Tertaut → Tautkan Perangkat</p>

          <div v-if="qrLoading" class="h-64 flex items-center justify-center">
            <div class="text-4xl animate-spin">🔄</div>
          </div>

          <div v-else-if="qrData?.qrImage" class="mb-4">
            <img
              :src="qrData.qrImage"
              alt="WhatsApp QR Code"
              class="rounded-xl mx-auto"
              style="border: 2px solid rgba(16, 185, 129, 0.4);"
            >
          </div>

          <div v-else-if="qrData?.status === 'connected'" class="h-32 flex flex-col items-center justify-center gap-3">
            <div class="text-5xl">✅</div>
            <p class="text-neon-400 font-semibold">Bot Terhubung!</p>
          </div>

          <div v-else class="h-32 flex flex-col items-center justify-center gap-3">
            <div class="text-4xl">⏳</div>
            <p class="text-neon-600 text-sm">Menunggu QR code...</p>
            <button class="btn-ghost text-sm py-2 px-4" @click="fetchQR">Refresh</button>
          </div>

          <button class="btn-ghost w-full mt-4" @click="showQR = false">Tutup</button>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
const showQR = ref(false)
const qrLoading = ref(false)
const qrData = ref<any>(null)

const { data: botStatus, refresh: refreshStatus } = await useFetch('/api/whatsapp/status', {
  default: () => ({ status: 'disconnected', phone: null }) as any,
  watch: false,
})

const status = computed(() => (botStatus.value as any)?.status || 'disconnected')
const phone = computed(() => (botStatus.value as any)?.phone)

const statusLabel = computed(() => {
  const labels: Record<string, string> = {
    connected: 'WhatsApp Terhubung',
    qr_ready: 'Scan QR Code',
    connecting: 'Menghubungkan...',
    disconnected: 'Tidak Terhubung',
  }
  return labels[status.value] || 'Unknown'
})

const statusTextClass = computed(() => {
  const classes: Record<string, string> = {
    connected: 'text-neon-400',
    qr_ready: 'text-amber-400',
    connecting: 'text-yellow-400',
    disconnected: 'text-red-400',
  }
  return classes[status.value] || 'text-gray-400'
})

async function fetchQR() {
  qrLoading.value = true
  try {
    qrData.value = await $fetch('/api/whatsapp/qr')
  } finally {
    qrLoading.value = false
  }
}

watch(showQR, (val) => {
  if (val) fetchQR()
})

// Poll status every 5s (client-only)
onMounted(() => {
  const interval = setInterval(() => refreshStatus(), 5000)
  onUnmounted(() => clearInterval(interval))
})
</script>
