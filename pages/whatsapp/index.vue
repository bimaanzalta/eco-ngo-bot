<template>
  <div class="space-y-6">
    <!-- Header -->
    <div class="flex items-center justify-between">
      <div>
        <h1 class="text-white text-2xl font-bold">WhatsApp Accounts</h1>
        <p class="text-neon-700 text-sm mt-1">Kelola multiple nomor WhatsApp bot</p>
      </div>
      <button class="btn-neon flex items-center gap-2" @click="showAdd = true">
        <span>+</span> Tambah Nomor
      </button>
    </div>

    <!-- Account Cards -->
    <div v-if="accounts?.length" class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
      <div
        v-for="acc in accounts"
        :key="acc.id"
        class="glass-card p-5 flex flex-col gap-4"
      >
        <!-- Header -->
        <div class="flex items-start justify-between">
          <div class="flex items-center gap-3">
            <div
              class="w-12 h-12 rounded-xl flex items-center justify-center text-2xl flex-shrink-0"
              style="background: rgba(16,185,129,0.12); border: 1px solid rgba(16,185,129,0.25);"
            >
              📱
            </div>
            <div>
              <h3 class="text-white font-semibold">{{ acc.name }}</h3>
              <p class="text-neon-700 text-xs font-mono mt-0.5">
                {{ acc.phone ? `+${acc.phone}` : 'Belum terhubung' }}
              </p>
            </div>
          </div>
          <!-- Status dot -->
          <div class="flex items-center gap-1.5 mt-1">
            <span
              class="w-2.5 h-2.5 rounded-full flex-shrink-0"
              :class="{
                'bg-neon-400 animate-pulse shadow-neon-sm': acc.status === 'connected',
                'bg-amber-400 animate-pulse': acc.status === 'qr_ready',
                'bg-yellow-400 animate-pulse': acc.status === 'connecting',
                'bg-red-400': acc.status === 'disconnected',
              }"
            />
            <span class="text-xs" :class="statusTextClass(acc.status)">
              {{ statusLabel(acc.status) }}
            </span>
          </div>
        </div>

        <!-- Campaign assignments -->
        <div>
          <p class="text-neon-700 text-xs mb-1.5">Campaign yang ditangani:</p>
          <div class="flex flex-wrap gap-1.5">
            <span
              v-if="!acc.campaignIds?.length"
              class="text-xs px-2 py-0.5 rounded-full"
              style="background: rgba(16,185,129,0.08); color: #6ee7b7; border: 1px solid rgba(16,185,129,0.15);"
            >
              Semua campaign
            </span>
            <span
              v-for="cid in acc.campaignIds"
              :key="cid"
              class="text-xs px-2 py-0.5 rounded-full"
              style="background: rgba(16,185,129,0.12); color: #4ade80; border: 1px solid rgba(16,185,129,0.25);"
            >
              {{ getCampaignName(cid) }}
            </span>
          </div>
        </div>

        <!-- Stats -->
        <div class="flex items-center gap-3 text-xs text-neon-700 pt-1 border-t border-forest-800/20">
          <span>💬 {{ acc.sessionCount }} sesi</span>
          <span class="text-neon-800">·</span>
          <span class="font-mono text-neon-800 text-xs truncate">{{ acc.sessionDir }}</span>
        </div>

        <!-- Actions -->
        <div class="flex gap-2">
          <button
            v-if="acc.status !== 'connected'"
            class="flex-1 py-2 rounded-xl text-xs font-semibold transition-all"
            style="background: rgba(16,185,129,0.12); color: #4ade80; border: 1px solid rgba(16,185,129,0.25);"
            @click="openQR(acc.id)"
          >
            📱 Scan QR
          </button>
          <button
            v-else
            class="flex-1 py-2 rounded-xl text-xs font-semibold transition-all"
            style="background: rgba(16,185,129,0.08); color: #6ee7b7; border: 1px solid rgba(16,185,129,0.15);"
            @click="openTest(acc.id)"
          >
            🧪 Test Kirim
          </button>
          <button
            class="px-3 py-2 rounded-xl text-xs transition-all"
            style="background: rgba(245,158,11,0.1); color: #fbbf24; border: 1px solid rgba(245,158,11,0.2);"
            :disabled="restarting === acc.id"
            @click="restart(acc.id)"
          >
            {{ restarting === acc.id ? '⏳' : '🔄' }}
          </button>
          <button
            class="px-3 py-2 rounded-xl text-xs transition-all"
            style="background: rgba(239,68,68,0.1); color: #f87171; border: 1px solid rgba(239,68,68,0.2);"
            @click="remove(acc.id, acc.name)"
          >
            🗑️
          </button>
        </div>
      </div>
    </div>

    <!-- Empty state -->
    <div v-else class="text-center py-20">
      <p class="text-6xl mb-4">📱</p>
      <p class="text-neon-600 text-lg font-medium">Belum ada akun WhatsApp</p>
      <p class="text-neon-800 text-sm mt-2">Tambah nomor untuk mulai menerima donasi via bot</p>
      <button class="btn-neon mt-6" @click="showAdd = true">+ Tambah Nomor Pertama</button>
    </div>

    <!-- ── Add Account Modal ─────────────────────────────────────────────── -->
    <Teleport to="body">
      <div
        v-if="showAdd"
        class="fixed inset-0 z-50 flex items-center justify-center p-4"
        style="background: rgba(0,0,0,0.85); backdrop-filter: blur(10px);"
        @click.self="showAdd = false"
      >
        <div class="glass-card p-8 rounded-2xl w-full max-w-md">
          <h3 class="text-white font-bold text-xl mb-6">📱 Tambah Nomor WhatsApp</h3>

          <form class="space-y-4" @submit.prevent="addAccount">
            <div>
              <label class="text-neon-500 text-sm mb-2 block">Label / Nama Bot *</label>
              <input
                v-model="addForm.name"
                class="input-field"
                placeholder="Bot Hutan, Bot Laut, Bot Utama..."
                required
              >
              <p class="text-neon-800 text-xs mt-1">Label untuk identifikasi bot ini di dashboard</p>
            </div>

            <div>
              <label class="text-neon-500 text-sm mb-2 block">Campaign yang Ditangani</label>
              <div class="space-y-2 max-h-40 overflow-y-auto">
                <label
                  v-for="c in campaigns"
                  :key="c.id"
                  class="flex items-center gap-3 p-2 rounded-lg cursor-pointer transition-all hover:bg-neon-900/20"
                  style="border: 1px solid rgba(16,185,129,0.1);"
                >
                  <input
                    type="checkbox"
                    :value="c.id"
                    v-model="addForm.campaignIds"
                    class="accent-neon-500"
                  >
                  <span class="text-neon-300 text-sm">{{ c.name }}</span>
                </label>
              </div>
              <p class="text-neon-800 text-xs mt-2">Kosong = handle semua campaign</p>
            </div>

            <div class="flex gap-3 pt-2">
              <button type="button" class="btn-ghost flex-1" @click="showAdd = false">Batal</button>
              <button type="submit" class="btn-neon flex-1" :disabled="adding">
                {{ adding ? '⏳ Membuat...' : '✅ Buat & Mulai' }}
              </button>
            </div>
          </form>
        </div>
      </div>
    </Teleport>

    <!-- ── QR Modal ──────────────────────────────────────────────────────── -->
    <Teleport to="body">
      <div
        v-if="qrModal !== null"
        class="fixed inset-0 z-50 flex items-center justify-center p-4"
        style="background: rgba(0,0,0,0.9); backdrop-filter: blur(10px);"
        @click.self="qrModal = null"
      >
        <div class="glass-card p-8 rounded-2xl max-w-sm w-full text-center">
          <h3 class="text-white font-bold text-lg mb-1">Scan QR WhatsApp</h3>
          <p class="text-neon-600 text-sm mb-2">
            {{ accounts.find(a => a.id === qrModal)?.name }}
          </p>
          <p class="text-neon-700 text-xs mb-6">
            WhatsApp → Settings → Linked Devices → Link a Device
          </p>

          <div v-if="qrLoading" class="h-64 flex items-center justify-center">
            <div class="text-4xl animate-spin">⏳</div>
          </div>
          <div v-else-if="qrData?.qrImage">
            <img
              :src="qrData.qrImage"
              alt="QR Code"
              class="rounded-xl mx-auto"
              style="border: 2px solid rgba(16,185,129,0.4);"
            >
            <button class="btn-ghost w-full mt-4 text-sm" @click="fetchQR(qrModal!)">
              🔄 Refresh QR
            </button>
          </div>
          <div v-else-if="qrData?.status === 'connected'" class="h-32 flex flex-col items-center justify-center gap-3">
            <div class="text-5xl">✅</div>
            <p class="text-neon-400 font-semibold">Terhubung! +{{ qrData.phone }}</p>
          </div>
          <div v-else class="h-32 flex flex-col items-center justify-center gap-3">
            <div class="text-4xl">⏳</div>
            <p class="text-neon-600 text-sm">Menunggu QR...</p>
            <button class="btn-ghost text-sm py-2 px-4" @click="fetchQR(qrModal!)">
              Coba lagi
            </button>
          </div>

          <button class="btn-ghost w-full mt-4" @click="qrModal = null">Tutup</button>
        </div>
      </div>
    </Teleport>

    <!-- ── Confirm Delete Modal ─────────────────────────────────────────── -->
    <Teleport to="body">
      <div
        v-if="deleteModal !== null"
        class="fixed inset-0 z-50 flex items-center justify-center p-4"
        style="background: rgba(0,0,0,0.85); backdrop-filter: blur(10px);"
        @click.self="deleteModal = null"
      >
        <div class="glass-card p-8 rounded-2xl w-full max-w-sm text-center">
          <div class="text-5xl mb-4">🗑️</div>
          <h3 class="text-white font-bold text-lg mb-2">Hapus Akun?</h3>
          <p class="text-neon-600 text-sm mb-1">
            Akun <span class="text-neon-300 font-semibold">{{ deleteModal.name }}</span> akan dihapus.
          </p>
          <p class="text-red-400/80 text-xs mb-6">Bot akan berhenti dan sesi akan ditutup.</p>
          <div class="flex gap-3">
            <button class="btn-ghost flex-1" @click="deleteModal = null">Batal</button>
            <button
              class="flex-1 py-2.5 rounded-xl text-sm font-semibold transition-all"
              style="background: rgba(239,68,68,0.15); color: #f87171; border: 1px solid rgba(239,68,68,0.3);"
              @click="confirmDelete"
            >
              Hapus
            </button>
          </div>
        </div>
      </div>
    </Teleport>

    <!-- ── Test Send Modal ───────────────────────────────────────────────── -->
    <Teleport to="body">
      <div
        v-if="testModal !== null"
        class="fixed inset-0 z-50 flex items-center justify-center p-4"
        style="background: rgba(0,0,0,0.85); backdrop-filter: blur(10px);"
        @click.self="testModal = null"
      >
        <div class="glass-card p-6 rounded-2xl max-w-sm w-full">
          <h3 class="text-white font-bold mb-4">🧪 Test Kirim Pesan</h3>
          <p class="text-neon-600 text-xs mb-4">
            Bot: <span class="text-neon-400">{{ accounts.find(a => a.id === testModal)?.name }}</span>
          </p>
          <div class="space-y-3">
            <input v-model="testPhone" class="input-field" placeholder="62812xxxxxx">
            <textarea v-model="testMsg" class="input-field" rows="3" placeholder="Isi pesan..." />
          </div>
          <p v-if="testResult" class="text-neon-400 text-sm mt-3">{{ testResult }}</p>
          <div class="flex gap-3 mt-4">
            <button class="btn-ghost flex-1" @click="testModal = null">Batal</button>
            <button class="btn-neon flex-1" @click="sendTest">Kirim</button>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ middleware: ['auth'] })
const showAdd = ref(false)
const adding = ref(false)
const restarting = ref<number | null>(null)
const deleteModal = ref<{ id: number; name: string } | null>(null)
const qrModal = ref<number | null>(null)
const qrLoading = ref(false)
const qrData = ref<any>(null)
const testModal = ref<number | null>(null)
const testPhone = ref('')
const testMsg = ref('')
const testResult = ref('')

const { data: accounts, refresh } = await useFetch<any[]>('/api/whatsapp/accounts', {
  default: () => [],
})
const { data: campaigns } = await useFetch<any[]>('/api/campaigns', {
  query: { status: 'ACTIVE' },
  default: () => [],
})

const addForm = reactive({
  name: '',
  campaignIds: [] as number[],
})

function getCampaignName(id: number) {
  return campaigns.value?.find((c: any) => c.id === id)?.name || `Campaign #${id}`
}

function statusLabel(s: string) {
  return { connected: 'Terhubung', qr_ready: 'Scan QR', connecting: 'Menghubungkan', disconnected: 'Terputus' }[s] || s
}

function statusTextClass(s: string) {
  return {
    connected: 'text-neon-400',
    qr_ready: 'text-amber-400',
    connecting: 'text-yellow-400',
    disconnected: 'text-red-400',
  }[s] || 'text-gray-400'
}

async function addAccount() {
  adding.value = true
  try {
    await $fetch('/api/whatsapp/accounts', {
      method: 'POST',
      body: { ...addForm },
    })
    showAdd.value = false
    addForm.name = ''
    addForm.campaignIds = []
    await refresh()
    // Slight delay then auto-open QR for the new account
    setTimeout(async () => {
      await refresh()
      const newAcc = accounts.value?.at(-1)
      if (newAcc) openQR(newAcc.id)
    }, 1500)
  } finally {
    adding.value = false
  }
}

function remove(id: number, name: string) {
  deleteModal.value = { id, name }
}

async function confirmDelete() {
  if (!deleteModal.value) return
  const { id } = deleteModal.value
  deleteModal.value = null
  await $fetch(`/api/whatsapp/accounts/${id}`, { method: 'DELETE' })
  await refresh()
}

async function restart(id: number) {
  restarting.value = id
  try {
    await $fetch(`/api/whatsapp/accounts/${id}/restart`, { method: 'POST' })
    await new Promise(r => setTimeout(r, 1500))
    await refresh()
  } finally {
    restarting.value = null
  }
}

async function openQR(id: number) {
  qrModal.value = id
  await fetchQR(id)
}

async function fetchQR(id: number) {
  qrLoading.value = true
  try {
    qrData.value = await $fetch(`/api/whatsapp/accounts/${id}/qr`)
  } finally {
    qrLoading.value = false
  }
}

function openTest(id: number) {
  testModal.value = id
  testPhone.value = ''
  testMsg.value = ''
  testResult.value = ''
}

async function sendTest() {
  try {
    await $fetch(`/api/whatsapp/accounts/${testModal.value}/send`, {
      method: 'POST',
      body: { phone: testPhone.value, message: testMsg.value },
    })
    testResult.value = '✅ Pesan terkirim!'
  } catch (e: any) {
    testResult.value = '❌ ' + (e.data?.message || e.message)
  }
}

// Poll status setiap 5 detik
onMounted(() => {
  const interval = setInterval(() => refresh(), 5000)
  onUnmounted(() => clearInterval(interval))
})
</script>
