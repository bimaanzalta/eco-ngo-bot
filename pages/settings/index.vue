<template>
  <div class="space-y-6 max-w-2xl">
    <div>
      <h1 class="text-white text-2xl font-bold">Pengaturan</h1>
      <p class="text-neon-700 text-sm mt-1">Konfigurasi bot, rekening, dan AI</p>
    </div>

    <!-- WhatsApp Status Card -->
    <div class="glass-card p-6">
      <h2 class="text-white font-semibold mb-4 flex items-center gap-2">
        <span>📱</span> Status WhatsApp Bot
      </h2>

      <div class="flex items-center gap-4 mb-4">
        <div
          class="w-12 h-12 rounded-xl flex items-center justify-center text-2xl"
          style="background: rgba(16,185,129,0.15); border: 1px solid rgba(16,185,129,0.3);"
        >
          {{ statusEmoji }}
        </div>
        <div>
          <p class="text-white font-semibold">{{ statusText }}</p>
          <p class="text-neon-700 text-sm font-mono">{{ botStatus?.phone ? `+${botStatus.phone}` : 'Tidak terhubung' }}</p>
        </div>
        <div class="ml-auto">
          <button class="btn-ghost text-sm py-2" @click="showQRModal = true">
            {{ botStatus?.status === 'connected' ? '🔄 Reconect' : '📱 Connect' }}
          </button>
        </div>
      </div>

      <!-- QR Code -->
      <div v-if="showQRModal || botStatus?.status !== 'connected'" class="mt-4">
        <div v-if="qrLoading" class="flex justify-center py-8">
          <div class="text-3xl animate-spin">⏳</div>
        </div>
        <div v-else-if="qrData?.qrImage" class="flex flex-col items-center">
          <p class="text-neon-600 text-sm mb-3">Scan QR code dengan WhatsApp:</p>
          <img
            :src="qrData.qrImage"
            alt="WhatsApp QR"
            class="rounded-xl"
            style="border: 2px solid rgba(16,185,129,0.4); max-width: 280px;"
          >
          <button class="btn-ghost text-sm mt-4 py-2 px-4" @click="fetchQR">🔄 Refresh QR</button>
        </div>
        <div v-else-if="qrData?.status === 'connected'" class="text-center py-4">
          <p class="text-neon-400 font-semibold">✅ Bot terhubung!</p>
        </div>
      </div>
    </div>

    <!-- Bot Configuration -->
    <div class="glass-card p-6">
      <h2 class="text-white font-semibold mb-6 flex items-center gap-2">
        <span>🤖</span> Konfigurasi Bot
      </h2>

      <form class="space-y-4" @submit.prevent="saveConfig">
        <div>
          <label class="text-neon-500 text-sm mb-2 block">Nama NGO</label>
          <input v-model="config.ngo_name" class="input-field" placeholder="Yayasan Bumi Lestari">
        </div>

        <div class="grid grid-cols-2 gap-4">
          <div>
            <label class="text-neon-500 text-sm mb-2 block">Nama Bank</label>
            <input v-model="config.ngo_bank_name" class="input-field" placeholder="BCA">
          </div>
          <div>
            <label class="text-neon-500 text-sm mb-2 block">No. Rekening</label>
            <input v-model="config.ngo_bank_account" class="input-field font-mono" placeholder="1234567890">
          </div>
        </div>

        <div>
          <label class="text-neon-500 text-sm mb-2 block">Atas Nama</label>
          <input v-model="config.ngo_bank_holder" class="input-field" placeholder="Yayasan Bumi Lestari">
        </div>

        <div>
          <label class="text-neon-500 text-sm mb-2 block">Donasi Minimum (Rp)</label>
          <input v-model="config.min_donation" type="number" class="input-field font-mono" placeholder="10000">
        </div>

        <div>
          <label class="text-neon-500 text-sm mb-2 block">Pesan Sambutan</label>
          <textarea
            v-model="config.greeting_message"
            class="input-field min-h-[120px] text-sm"
            placeholder="Halo! Selamat datang..."
          />
          <p class="text-neon-800 text-xs mt-1">Gunakan *teks* untuk bold, _teks_ untuk italic di WhatsApp</p>
        </div>

        <div class="flex items-center gap-3">
          <button type="submit" class="btn-neon" :disabled="saving">
            {{ saving ? '⏳ Menyimpan...' : '💾 Simpan Konfigurasi' }}
          </button>
          <span v-if="saved" class="text-neon-400 text-sm">✅ Tersimpan!</span>
        </div>
      </form>
    </div>

    <!-- Test Bot -->
    <div class="glass-card p-6">
      <h2 class="text-white font-semibold mb-4 flex items-center gap-2">
        <span>🧪</span> Test Kirim Pesan
      </h2>
      <div class="flex gap-3">
        <input v-model="testPhone" class="input-field flex-1" placeholder="62812xxxxxx (tanpa +)">
        <input v-model="testMsg" class="input-field flex-1" placeholder="Pesan test...">
        <button class="btn-ghost flex-shrink-0" @click="sendTest" :disabled="!testPhone || !testMsg">
          Kirim
        </button>
      </div>
      <p v-if="testResult" class="text-neon-500 text-sm mt-2">{{ testResult }}</p>
    </div>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ middleware: ['auth'] })
const saving = ref(false)
const saved = ref(false)
const qrLoading = ref(false)
const qrData = ref<any>(null)
const showQRModal = ref(false)
const testPhone = ref('')
const testMsg = ref('')
const testResult = ref('')

const { data: botStatus, refresh: refreshStatus } = await useFetch<any>('/api/whatsapp/status')
const { data: configData } = await useFetch<any>('/api/config')

const config = reactive({
  ngo_name: '',
  ngo_bank_name: '',
  ngo_bank_account: '',
  ngo_bank_holder: '',
  min_donation: '',
  greeting_message: '',
})

watchEffect(() => {
  if (configData.value) Object.assign(config, configData.value)
})

const statusEmoji = computed(() => {
  return { connected: '🟢', qr_ready: '🟡', connecting: '⏳', disconnected: '🔴' }[botStatus.value?.status] || '⚪'
})
const statusText = computed(() => {
  return { connected: 'Terhubung', qr_ready: 'QR Siap Scan', connecting: 'Menghubungkan...', disconnected: 'Terputus' }[botStatus.value?.status] || 'Unknown'
})

async function fetchQR() {
  qrLoading.value = true
  try {
    qrData.value = await $fetch('/api/whatsapp/qr')
  } finally {
    qrLoading.value = false
  }
}

async function saveConfig() {
  saving.value = true
  try {
    await $fetch('/api/config', {
      method: 'PUT',
      body: { ...config },
    })
    saved.value = true
    setTimeout(() => { saved.value = false }, 3000)
  } finally {
    saving.value = false
  }
}

async function sendTest() {
  try {
    await $fetch('/api/whatsapp/send', {
      method: 'POST',
      body: { phone: testPhone.value, message: testMsg.value },
    })
    testResult.value = '✅ Pesan berhasil dikirim!'
  } catch (e: any) {
    testResult.value = '❌ Gagal: ' + (e.data?.message || e.message)
  }
  setTimeout(() => { testResult.value = '' }, 4000)
}

// Auto-fetch QR if not connected
onMounted(() => {
  if (botStatus.value?.status !== 'connected') fetchQR()
  const interval = setInterval(() => refreshStatus(), 5000)
  onUnmounted(() => clearInterval(interval))
})
</script>
