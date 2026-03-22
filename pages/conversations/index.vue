<template>
  <div class="space-y-6">
    <div>
      <h1 class="text-white text-2xl font-bold">Percakapan Bot</h1>
      <p class="text-neon-700 text-sm mt-1">Monitor log percakapan WhatsApp AI</p>
    </div>

    <!-- Sessions list + Chat viewer -->
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-4 h-[calc(100vh-240px)]">
      <!-- Session list -->
      <div class="glass-card overflow-hidden flex flex-col">
        <div class="p-4 border-b border-forest-800/20">
          <input
            v-model="search"
            class="input-field text-sm py-2"
            placeholder="🔍 Cari nomor/nama..."
          >
        </div>
        <div class="flex-1 overflow-y-auto">
          <div
            v-for="s in filteredSessions"
            :key="s.id"
            class="flex items-center gap-3 p-4 cursor-pointer transition-all hover:bg-neon-900/20 border-b border-forest-800/10"
            :class="{ 'bg-neon-900/20 border-l-2 border-l-neon-500': selectedSession?.id === s.id }"
            @click="selectSession(s)"
          >
            <div
              class="w-10 h-10 rounded-full flex items-center justify-center text-sm flex-shrink-0"
              style="background: rgba(16,185,129,0.15); border: 1px solid rgba(16,185,129,0.3);"
            >
              {{ s.donor?.name?.[0]?.toUpperCase() || '?' }}
            </div>
            <div class="flex-1 min-w-0">
              <p class="text-neon-200 text-sm font-medium truncate">
                {{ s.donor?.name || 'Anonim' }}
              </p>
              <p class="text-neon-700 text-xs font-mono truncate">{{ s.phone }}</p>
            </div>
            <div class="text-right flex-shrink-0">
              <span :class="getStepClass(s.step)" class="text-xs px-2 py-0.5 rounded-full block mb-1">
                {{ s.step }}
              </span>
              <span
                v-if="s.isActive"
                class="text-xs text-neon-500"
              >● aktif</span>
            </div>
          </div>
          <div v-if="!filteredSessions?.length" class="text-center py-10 text-neon-800 text-sm">
            Belum ada percakapan
          </div>
        </div>
      </div>

      <!-- Chat viewer -->
      <div class="lg:col-span-2 glass-card overflow-hidden flex flex-col">
        <div v-if="selectedSession" class="p-4 border-b border-forest-800/20 flex items-center gap-3">
          <div class="w-10 h-10 rounded-full flex items-center justify-center" style="background: rgba(16,185,129,0.15);">
            👤
          </div>
          <div>
            <p class="text-white font-semibold">{{ selectedSession.donor?.name || 'Anonim' }}</p>
            <p class="text-neon-600 text-xs font-mono">+{{ selectedSession.phone }}</p>
          </div>
          <div class="ml-auto flex items-center gap-2">
            <span :class="getStepClass(selectedSession.step)" class="text-xs px-3 py-1 rounded-full">
              Step: {{ selectedSession.step }}
            </span>
            <button
              class="text-xs px-3 py-1 rounded-lg text-neon-500 hover:text-neon-300 transition-colors"
              style="background: rgba(16,185,129,0.1); border: 1px solid rgba(16,185,129,0.2);"
              @click="loadMessages(selectedSession.id)"
            >
              🔄
            </button>
          </div>
        </div>

        <div v-if="selectedSession" class="flex-1 overflow-y-auto p-4 space-y-3">
          <div
            v-for="msg in messages"
            :key="msg.id"
            class="flex gap-3"
            :class="msg.role === 'user' ? 'justify-end' : 'justify-start'"
          >
            <div
              class="max-w-[75%] rounded-2xl px-4 py-3 text-sm leading-relaxed"
              :class="msg.role === 'user'
                ? 'bg-neon-900/40 text-neon-200 border border-neon-800/40 rounded-tr-sm'
                : 'text-neon-100 rounded-tl-sm'"
              :style="msg.role === 'assistant' ? 'background: rgba(16,185,129,0.12); border: 1px solid rgba(16,185,129,0.25);' : ''"
            >
              <div class="text-xs font-semibold mb-1 opacity-70">
                {{ msg.role === 'user' ? '👤 Donatur' : '🤖 EcoBot' }}
              </div>
              <p class="whitespace-pre-wrap">{{ msg.content }}</p>
              <p class="text-xs opacity-40 mt-1.5 text-right font-mono">{{ formatTime(msg.createdAt) }}</p>
            </div>
          </div>
          <div v-if="!messages?.length" class="text-center py-10 text-neon-800 text-sm">
            Tidak ada pesan
          </div>
        </div>

        <div v-else class="flex-1 flex items-center justify-center">
          <div class="text-center">
            <p class="text-5xl mb-4">💬</p>
            <p class="text-neon-700 text-sm">Pilih percakapan untuk melihat riwayat chat</p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ middleware: ['auth'] })
const search = ref('')
const selectedSession = ref<any>(null)
const messages = ref<any[]>([])

// Fetch sessions via API
const { data: sessions } = await useFetch<any[]>('/api/sessions', { default: () => [] })

const filteredSessions = computed(() => {
  if (!search.value) return sessions.value
  const q = search.value.toLowerCase()
  return sessions.value?.filter((s: any) =>
    s.phone?.includes(q) || s.donor?.name?.toLowerCase().includes(q),
  )
})

async function selectSession(s: any) {
  selectedSession.value = s
  await loadMessages(s.id)
}

async function loadMessages(sessionId: number) {
  messages.value = await $fetch<any[]>(`/api/sessions/${sessionId}/messages`)
}

function getStepClass(step: string) {
  const map: Record<string, string> = {
    greeting: 'bg-neon-900/30 text-neon-500',
    choose_campaign: 'bg-blue-900/30 text-blue-400',
    get_name: 'bg-purple-900/30 text-purple-400',
    confirm_amount: 'bg-yellow-900/30 text-yellow-400',
    show_payment_info: 'bg-orange-900/30 text-orange-400',
    awaiting_proof: 'bg-amber-900/30 text-amber-400',
    completed: 'bg-green-900/30 text-green-400',
  }
  return map[step] || 'bg-neon-900/30 text-neon-600'
}

function formatTime(d: string) {
  return new Date(d).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
}
</script>
