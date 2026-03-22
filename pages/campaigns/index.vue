<template>
  <div class="space-y-6">
    <!-- Header -->
    <div class="flex items-center justify-between">
      <div>
        <h1 class="text-white text-2xl font-bold">Campaign Manager</h1>
        <p class="text-neon-700 text-sm mt-1">Kelola program donasi lingkungan</p>
      </div>
      <button class="btn-neon flex items-center gap-2" @click="showCreate = true">
        <span>+</span> Campaign Baru
      </button>
    </div>

    <!-- Filter tabs -->
    <div class="flex gap-2">
      <button
        v-for="tab in tabs"
        :key="tab.value"
        class="px-4 py-2 rounded-xl text-sm font-medium transition-all"
        :class="activeTab === tab.value
          ? 'bg-neon-500/20 text-neon-400 border border-neon-500/40'
          : 'text-neon-700 hover:text-neon-500 border border-transparent'"
        @click="activeTab = tab.value"
      >
        {{ tab.label }}
      </button>
    </div>

    <!-- Campaign Grid -->
    <div v-if="filteredCampaigns?.length" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
      <CampaignCard
        v-for="c in filteredCampaigns"
        :key="c.id"
        :campaign="c"
      />
    </div>

    <div v-else class="text-center py-20">
      <p class="text-6xl mb-4">🌱</p>
      <p class="text-neon-600 text-lg font-medium">Belum ada campaign</p>
      <p class="text-neon-800 text-sm mt-2">Buat campaign pertama untuk mulai menerima donasi</p>
      <button class="btn-neon mt-6" @click="showCreate = true">Buat Campaign</button>
    </div>

    <!-- Create Campaign Modal -->
    <Teleport to="body">
      <div
        v-if="showCreate"
        class="fixed inset-0 z-50 flex items-center justify-center p-4"
        style="background: rgba(0,0,0,0.8); backdrop-filter: blur(10px);"
        @click.self="showCreate = false"
      >
        <div class="glass-card p-8 rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
          <h3 class="text-white font-bold text-xl mb-6">✨ Campaign Baru</h3>

          <form class="space-y-4" @submit.prevent="createCampaign">
            <div>
              <label class="text-neon-500 text-sm mb-2 block">Nama Campaign *</label>
              <input v-model="form.name" class="input-field" placeholder="Reboisasi Hutan ..." required>
            </div>

            <div>
              <label class="text-neon-500 text-sm mb-2 block">Deskripsi *</label>
              <textarea v-model="form.description" class="input-field min-h-[100px]" placeholder="Deskripsi program..." required />
            </div>

            <div class="grid grid-cols-2 gap-4">
              <div>
                <label class="text-neon-500 text-sm mb-2 block">Target (Rp) *</label>
                <input v-model="form.targetAmount" type="number" class="input-field" placeholder="5000000000" required>
              </div>
              <div>
                <label class="text-neon-500 text-sm mb-2 block">Kategori *</label>
                <select v-model="form.category" class="input-field" required>
                  <option v-for="cat in categories" :key="cat" :value="cat">{{ cat }}</option>
                </select>
              </div>
            </div>

            <div>
              <label class="text-neon-500 text-sm mb-2 block">Lokasi</label>
              <input v-model="form.location" class="input-field" placeholder="Kalimantan, Sumatera...">
            </div>

            <div class="grid grid-cols-2 gap-4">
              <div>
                <label class="text-neon-500 text-sm mb-2 block">Tanggal Mulai *</label>
                <input v-model="form.startDate" type="date" class="input-field" required>
              </div>
              <div>
                <label class="text-neon-500 text-sm mb-2 block">Tanggal Selesai</label>
                <input v-model="form.endDate" type="date" class="input-field">
              </div>
            </div>

            <div class="flex gap-3 pt-2">
              <button type="button" class="btn-ghost flex-1" @click="showCreate = false">Batal</button>
              <button type="submit" class="btn-neon flex-1" :disabled="creating">
                {{ creating ? 'Membuat...' : 'Buat Campaign' }}
              </button>
            </div>
          </form>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ middleware: ['auth'] })
const { data: campaigns, refresh } = await useFetch<any[]>('/api/campaigns', { default: () => [] })

const showCreate = ref(false)
const creating = ref(false)
const activeTab = ref('all')

const tabs = [
  { label: 'Semua', value: 'all' },
  { label: '🟢 Aktif', value: 'ACTIVE' },
  { label: '✅ Selesai', value: 'COMPLETED' },
  { label: '⏸️ Dijeda', value: 'PAUSED' },
]

const filteredCampaigns = computed(() => {
  if (activeTab.value === 'all') return campaigns.value
  return campaigns.value?.filter((c) => c.status === activeTab.value)
})

const categories = [
  'Reboisasi',
  'Konservasi Laut',
  'Satwa Liar',
  'Ekosistem Pesisir',
  'Energi Bersih',
  'Lingkungan',
]

const form = reactive({
  name: '',
  description: '',
  targetAmount: '',
  category: 'Reboisasi',
  location: '',
  startDate: new Date().toISOString().split('T')[0],
  endDate: '',
})

async function createCampaign() {
  creating.value = true
  try {
    await $fetch('/api/campaigns', {
      method: 'POST',
      body: { ...form },
    })
    showCreate.value = false
    Object.assign(form, {
      name: '', description: '', targetAmount: '', category: 'Reboisasi',
      location: '', startDate: new Date().toISOString().split('T')[0], endDate: '',
    })
    await refresh()
  } finally {
    creating.value = false
  }
}
</script>
