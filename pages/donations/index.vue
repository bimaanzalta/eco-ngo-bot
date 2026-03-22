<template>
  <div class="space-y-6">
    <!-- Header -->
    <div class="flex items-center justify-between">
      <div>
        <h1 class="text-white text-2xl font-bold">Manajemen Donasi</h1>
        <p class="text-neon-700 text-sm mt-1">Verifikasi bukti transfer dari donatur</p>
      </div>
      <div class="flex items-center gap-3">
        <span
          v-if="pendingCount > 0"
          class="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium"
          style="background: rgba(245, 158, 11, 0.15); border: 1px solid rgba(245, 158, 11, 0.3); color: #fbbf24;"
        >
          <span class="animate-ping w-2 h-2 rounded-full bg-amber-400 inline-block" />
          {{ pendingCount }} Menunggu Verifikasi
        </span>
      </div>
    </div>

    <!-- Filter -->
    <div class="flex flex-wrap gap-2">
      <button
        v-for="tab in tabs"
        :key="tab.value"
        class="px-4 py-2 rounded-xl text-sm font-medium transition-all"
        :class="activeTab === tab.value
          ? 'bg-neon-500/20 text-neon-400 border border-neon-500/40'
          : 'text-neon-700 hover:text-neon-500 border border-transparent'"
        @click="activeTab = tab.value; page = 1; loadDonations()"
      >
        {{ tab.label }}
      </button>
    </div>

    <!-- Table -->
    <div class="glass-card overflow-hidden">
      <div class="overflow-x-auto">
        <table class="w-full">
          <thead>
            <tr style="border-bottom: 1px solid rgba(16,185,129,0.15);">
              <th class="text-left px-4 py-3 text-neon-600 text-xs font-semibold uppercase tracking-wider">ID</th>
              <th class="text-left px-4 py-3 text-neon-600 text-xs font-semibold uppercase tracking-wider">Donatur</th>
              <th class="text-left px-4 py-3 text-neon-600 text-xs font-semibold uppercase tracking-wider">Campaign</th>
              <th class="text-right px-4 py-3 text-neon-600 text-xs font-semibold uppercase tracking-wider">Jumlah</th>
              <th class="text-center px-4 py-3 text-neon-600 text-xs font-semibold uppercase tracking-wider">Status</th>
              <th class="text-center px-4 py-3 text-neon-600 text-xs font-semibold uppercase tracking-wider">Bukti</th>
              <th class="text-left px-4 py-3 text-neon-600 text-xs font-semibold uppercase tracking-wider">Tanggal</th>
              <th class="text-center px-4 py-3 text-neon-600 text-xs font-semibold uppercase tracking-wider">Aksi</th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="d in donations"
              :key="d.id"
              class="transition-colors hover:bg-neon-900/10"
              style="border-bottom: 1px solid rgba(16,185,129,0.07);"
            >
              <td class="px-4 py-3">
                <span class="text-neon-600 font-mono text-xs">#{{ String(d.id).padStart(6, '0') }}</span>
              </td>
              <td class="px-4 py-3">
                <div>
                  <p class="text-neon-200 text-sm">{{ d.donor?.name || 'Anonim' }}</p>
                  <p class="text-neon-700 text-xs font-mono">{{ d.donor?.phone }}</p>
                </div>
              </td>
              <td class="px-4 py-3">
                <p class="text-neon-300 text-sm line-clamp-1">{{ d.campaign?.name }}</p>
              </td>
              <td class="px-4 py-3 text-right">
                <span class="text-neon-400 font-bold font-mono text-sm">
                  Rp{{ Number(d.amount).toLocaleString('id-ID') }}
                </span>
              </td>
              <td class="px-4 py-3 text-center">
                <span :class="getStatusClass(d.status)">{{ statusLabel(d.status) }}</span>
              </td>
              <td class="px-4 py-3 text-center">
                <button
                  v-if="d.proofImageData === 'has_image'"
                  class="text-xs text-neon-500 hover:text-neon-300 transition-colors underline"
                  @click="viewProof(d.id)"
                >
                  Lihat
                </button>
                <span v-else class="text-neon-800 text-xs">-</span>
              </td>
              <td class="px-4 py-3">
                <p class="text-neon-600 text-xs font-mono">{{ formatDate(d.createdAt) }}</p>
              </td>
              <td class="px-4 py-3 text-center">
                <div v-if="d.status === 'PENDING'" class="flex items-center justify-center gap-2">
                  <button
                    class="px-3 py-1.5 rounded-lg text-xs font-semibold transition-all hover:scale-105"
                    style="background: rgba(16,185,129,0.2); color: #4ade80; border: 1px solid rgba(16,185,129,0.3);"
                    :disabled="processing === d.id"
                    @click="verify(d.id)"
                  >
                    ✅ Verifikasi
                  </button>
                  <button
                    class="px-3 py-1.5 rounded-lg text-xs font-semibold transition-all hover:scale-105"
                    style="background: rgba(239,68,68,0.15); color: #f87171; border: 1px solid rgba(239,68,68,0.3);"
                    :disabled="processing === d.id"
                    @click="openReject(d.id)"
                  >
                    ❌
                  </button>
                </div>
                <span v-else class="text-neon-800 text-xs">-</span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Empty state -->
      <div v-if="!donations?.length" class="text-center py-16">
        <p class="text-4xl mb-3">📭</p>
        <p class="text-neon-700 text-sm">Tidak ada donasi ditemukan</p>
      </div>

      <!-- Pagination -->
      <div v-if="pagination?.pages > 1" class="flex items-center justify-between px-4 py-3 border-t border-forest-800/20">
        <p class="text-neon-700 text-sm">
          Total: <span class="text-neon-400 font-bold">{{ pagination.total }}</span> donasi
        </p>
        <div class="flex gap-2">
          <button
            v-for="p in pagination.pages"
            :key="p"
            class="w-8 h-8 rounded-lg text-xs font-mono transition-all"
            :class="p === page
              ? 'bg-neon-500/30 text-neon-400 border border-neon-500/40'
              : 'text-neon-700 hover:text-neon-400'"
            @click="page = p; loadDonations()"
          >
            {{ p }}
          </button>
        </div>
      </div>
    </div>

    <!-- Proof Modal -->
    <Teleport to="body">
      <div
        v-if="proofModal"
        class="fixed inset-0 z-50 flex items-center justify-center p-4"
        style="background: rgba(0,0,0,0.9); backdrop-filter: blur(10px);"
        @click.self="proofModal = null"
      >
        <div class="glass-card p-6 rounded-2xl max-w-lg w-full">
          <div class="flex items-center justify-between mb-4">
            <h3 class="text-white font-bold">Bukti Transfer #{{ String(proofModal.id).padStart(6, '0') }}</h3>
            <button class="text-neon-600 hover:text-neon-400" @click="proofModal = null">✕</button>
          </div>

          <img
            v-if="proofModal.proofImageData?.startsWith('data:')"
            :src="proofModal.proofImageData"
            alt="Bukti Transfer"
            class="w-full rounded-xl object-contain max-h-96"
            style="border: 1px solid rgba(16,185,129,0.3);"
          >
          <p v-else class="text-neon-700 text-center py-8">Gambar tidak tersedia</p>

          <div v-if="proofModal.status === 'PENDING'" class="flex gap-3 mt-4">
            <button class="btn-ghost flex-1" @click="proofModal = null">Tutup</button>
            <button
              class="btn-neon flex-1"
              @click="verify(proofModal.id); proofModal = null"
            >
              ✅ Verifikasi
            </button>
          </div>
        </div>
      </div>
    </Teleport>

    <!-- Reject Modal -->
    <Teleport to="body">
      <div
        v-if="rejectModal"
        class="fixed inset-0 z-50 flex items-center justify-center p-4"
        style="background: rgba(0,0,0,0.85); backdrop-filter: blur(10px);"
        @click.self="rejectModal = null"
      >
        <div class="glass-card p-6 rounded-2xl max-w-sm w-full">
          <h3 class="text-white font-bold mb-4">❌ Tolak Donasi</h3>
          <label class="text-neon-500 text-sm mb-2 block">Alasan penolakan</label>
          <textarea
            v-model="rejectReason"
            class="input-field min-h-[80px]"
            placeholder="Bukti transfer tidak jelas..."
          />
          <div class="flex gap-3 mt-4">
            <button class="btn-ghost flex-1" @click="rejectModal = null">Batal</button>
            <button
              class="flex-1 px-4 py-3 rounded-xl text-sm font-semibold transition-all"
              style="background: rgba(239,68,68,0.2); color: #f87171; border: 1px solid rgba(239,68,68,0.3);"
              @click="reject(rejectModal)"
            >
              Tolak
            </button>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ middleware: ['auth'] })
const route = useRoute()
const activeTab = ref((route.query.status as string) || 'all')
const page = ref(1)
const processing = ref<number | null>(null)
const proofModal = ref<any>(null)
const rejectModal = ref<number | null>(null)
const rejectReason = ref('')

interface Pagination { page: number; limit: number; total: number; pages: number }
const donations = ref<any[]>([])
const pagination = ref<Pagination>({ page: 1, limit: 20, total: 0, pages: 0 })
const pendingCount = ref(0)

const tabs = [
  { label: '🔘 Semua', value: 'all' },
  { label: '⏳ Pending', value: 'PENDING' },
  { label: '✅ Terverifikasi', value: 'VERIFIED' },
  { label: '❌ Ditolak', value: 'REJECTED' },
]

async function loadDonations() {
  const query: Record<string, any> = { page: page.value, limit: 20 }
  if (activeTab.value !== 'all') query.status = activeTab.value

  const res = await $fetch<any>('/api/donations', { query })
  donations.value = res.data
  pagination.value = res.pagination
}

async function loadPendingCount() {
  const res = await $fetch<any>('/api/donations', { query: { status: 'PENDING', limit: 1 } })
  pendingCount.value = res.pagination.total
}

async function verify(id: number) {
  processing.value = id
  try {
    await $fetch(`/api/donations/${id}/verify`, {
      method: 'POST',
      body: { action: 'verify' },
    })
    await loadDonations()
    await loadPendingCount()
  } finally {
    processing.value = null
  }
}

async function reject(id: number | null) {
  if (!id) return
  processing.value = id
  try {
    await $fetch(`/api/donations/${id}/verify`, {
      method: 'POST',
      body: { action: 'reject', rejectedReason: rejectReason.value },
    })
    rejectModal.value = null
    rejectReason.value = ''
    await loadDonations()
    await loadPendingCount()
  } finally {
    processing.value = null
  }
}

function openReject(id: number) {
  rejectModal.value = id
  rejectReason.value = ''
}

async function viewProof(id: number) {
  const donation = await $fetch<any>(`/api/donations/${id}`)
  proofModal.value = donation
}

function getStatusClass(status: string) {
  return { PENDING: 'badge-pending', VERIFIED: 'badge-verified', REJECTED: 'badge-rejected' }[status] || 'badge'
}

function statusLabel(s: string) {
  return { PENDING: 'Pending', VERIFIED: 'Verified', REJECTED: 'Ditolak' }[s] || s
}

function formatDate(d: string) {
  return new Date(d).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })
}

await Promise.all([loadDonations(), loadPendingCount()])
</script>
