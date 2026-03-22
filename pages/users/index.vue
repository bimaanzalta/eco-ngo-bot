<template>
  <div class="space-y-6">
    <!-- Header -->
    <div class="flex items-center justify-between">
      <div>
        <h1 class="text-white text-2xl font-bold">Manajemen Pengguna</h1>
        <p class="text-neon-700 text-sm mt-1">Kelola akses dan role pengguna dashboard</p>
      </div>
      <button class="btn-neon flex items-center gap-2" @click="openAdd">
        <span>+</span> Tambah Pengguna
      </button>
    </div>

    <!-- Table -->
    <div class="glass-card overflow-hidden">
      <table class="w-full text-sm">
        <thead>
          <tr class="border-b border-forest-800/30">
            <th class="text-left px-5 py-3.5 text-neon-600 font-medium">Nama</th>
            <th class="text-left px-5 py-3.5 text-neon-600 font-medium">Email</th>
            <th class="text-left px-5 py-3.5 text-neon-600 font-medium">Role</th>
            <th class="text-left px-5 py-3.5 text-neon-600 font-medium">Status</th>
            <th class="text-left px-5 py-3.5 text-neon-600 font-medium">Bergabung</th>
            <th class="px-5 py-3.5" />
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="u in users"
            :key="u.id"
            class="border-b border-forest-800/20 hover:bg-neon-900/10 transition-colors"
          >
            <td class="px-5 py-3.5">
              <div class="flex items-center gap-2.5">
                <div
                  class="w-8 h-8 rounded-lg flex items-center justify-center text-sm font-bold flex-shrink-0"
                  :style="avatarStyle(u.role)"
                >
                  {{ u.name[0].toUpperCase() }}
                </div>
                <span class="text-white font-medium">{{ u.name }}</span>
                <span v-if="u.id === authUser?.id" class="text-xs px-1.5 py-0.5 rounded" style="background: rgba(16,185,129,0.15); color: #4ade80;">Anda</span>
              </div>
            </td>
            <td class="px-5 py-3.5 text-neon-600 font-mono text-xs">{{ u.email }}</td>
            <td class="px-5 py-3.5">
              <span class="text-xs px-2.5 py-1 rounded-full font-semibold" :class="roleBadgeClass(u.role)">
                {{ roleLabel(u.role) }}
              </span>
            </td>
            <td class="px-5 py-3.5">
              <span
                class="text-xs px-2 py-0.5 rounded-full"
                :class="u.isActive ? 'text-neon-400 bg-neon-900/30' : 'text-red-400 bg-red-900/20'"
              >
                {{ u.isActive ? 'Aktif' : 'Nonaktif' }}
              </span>
            </td>
            <td class="px-5 py-3.5 text-neon-700 text-xs">
              {{ new Date(u.createdAt).toLocaleDateString('id-ID') }}
            </td>
            <td class="px-5 py-3.5">
              <div class="flex items-center gap-2 justify-end">
                <button
                  class="px-3 py-1.5 rounded-lg text-xs transition-all"
                  style="background: rgba(245,158,11,0.1); color: #fbbf24; border: 1px solid rgba(245,158,11,0.2);"
                  @click="openEdit(u)"
                >
                  Edit
                </button>
                <button
                  class="px-3 py-1.5 rounded-lg text-xs transition-all"
                  style="background: rgba(239,68,68,0.1); color: #f87171; border: 1px solid rgba(239,68,68,0.2);"
                  :disabled="u.id === authUser?.id"
                  @click="openDelete(u)"
                >
                  Hapus
                </button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- ── Add/Edit Modal ──────────────────────────────────────────────────── -->
    <Teleport to="body">
      <div
        v-if="formModal"
        class="fixed inset-0 z-50 flex items-center justify-center p-4"
        style="background: rgba(0,0,0,0.85); backdrop-filter: blur(10px);"
        @click.self="formModal = null"
      >
        <div class="glass-card p-8 rounded-2xl w-full max-w-md">
          <h3 class="text-white font-bold text-xl mb-6">
            {{ formModal.id ? '✏️ Edit Pengguna' : '👤 Tambah Pengguna' }}
          </h3>
          <form class="space-y-4" @submit.prevent="saveUser">
            <div>
              <label class="text-neon-500 text-sm mb-2 block">Nama *</label>
              <input v-model="formModal.name" class="input-field" placeholder="Nama lengkap" required>
            </div>
            <div>
              <label class="text-neon-500 text-sm mb-2 block">Email *</label>
              <input v-model="formModal.email" type="email" class="input-field" placeholder="email@domain.com" required>
            </div>
            <div>
              <label class="text-neon-500 text-sm mb-2 block">
                Password {{ formModal.id ? '(kosongkan jika tidak diubah)' : '*' }}
              </label>
              <input
                v-model="formModal.password"
                type="password"
                class="input-field"
                placeholder="••••••••"
                :required="!formModal.id"
              >
            </div>
            <div>
              <label class="text-neon-500 text-sm mb-2 block">Role *</label>
              <select v-model="formModal.role" class="input-field" required>
                <option value="SUPER_ADMIN">Super Admin</option>
                <option value="ADMIN">Admin</option>
                <option value="VERIFIER">Verifikator</option>
              </select>
            </div>
            <div v-if="formModal.id" class="flex items-center gap-3">
              <input id="isActive" v-model="formModal.isActive" type="checkbox" class="accent-neon-500">
              <label for="isActive" class="text-neon-400 text-sm cursor-pointer">Akun aktif</label>
            </div>
            <p v-if="formError" class="text-red-400 text-sm">{{ formError }}</p>
            <div class="flex gap-3 pt-2">
              <button type="button" class="btn-ghost flex-1" @click="formModal = null">Batal</button>
              <button type="submit" class="btn-neon flex-1" :disabled="saving">
                {{ saving ? '⏳ Menyimpan...' : '✅ Simpan' }}
              </button>
            </div>
          </form>
        </div>
      </div>
    </Teleport>

    <!-- ── Delete Confirm Modal ───────────────────────────────────────────── -->
    <Teleport to="body">
      <div
        v-if="deleteTarget"
        class="fixed inset-0 z-50 flex items-center justify-center p-4"
        style="background: rgba(0,0,0,0.85); backdrop-filter: blur(10px);"
        @click.self="deleteTarget = null"
      >
        <div class="glass-card p-8 rounded-2xl w-full max-w-sm text-center">
          <div class="text-5xl mb-4">🗑️</div>
          <h3 class="text-white font-bold text-lg mb-2">Hapus Pengguna?</h3>
          <p class="text-neon-600 text-sm mb-6">
            Akun <span class="text-neon-300 font-semibold">{{ deleteTarget.name }}</span> akan dihapus permanen.
          </p>
          <div class="flex gap-3">
            <button class="btn-ghost flex-1" @click="deleteTarget = null">Batal</button>
            <button
              class="flex-1 py-2.5 rounded-xl text-sm font-semibold"
              style="background: rgba(239,68,68,0.15); color: #f87171; border: 1px solid rgba(239,68,68,0.3);"
              @click="confirmDelete"
            >
              Hapus
            </button>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ middleware: ['auth'] })

const { user: authUser } = useAuth()

const { data: users, refresh } = await useFetch<any[]>('/api/users', { default: () => [] })

// ── Form modal ────────────────────────────────────────────────────────────────
const formModal = ref<any>(null)
const saving = ref(false)
const formError = ref('')

function openAdd() {
  formModal.value = { name: '', email: '', password: '', role: 'VERIFIER', isActive: true }
  formError.value = ''
}

function openEdit(u: any) {
  formModal.value = { ...u, password: '' }
  formError.value = ''
}

async function saveUser() {
  saving.value = true
  formError.value = ''
  try {
    const { id, ...body } = formModal.value
    if (id) {
      await $fetch(`/api/users/${id}`, { method: 'PUT', body })
    } else {
      await $fetch('/api/users', { method: 'POST', body })
    }
    formModal.value = null
    await refresh()
  } catch (e: any) {
    formError.value = e?.data?.message || 'Gagal menyimpan'
  } finally {
    saving.value = false
  }
}

// ── Delete modal ──────────────────────────────────────────────────────────────
const deleteTarget = ref<any>(null)

function openDelete(u: any) {
  deleteTarget.value = u
}

async function confirmDelete() {
  if (!deleteTarget.value) return
  const id = deleteTarget.value.id
  deleteTarget.value = null
  await $fetch(`/api/users/${id}`, { method: 'DELETE' })
  await refresh()
}

// ── Helpers ───────────────────────────────────────────────────────────────────
function roleLabel(role: string) {
  return { SUPER_ADMIN: 'Super Admin', ADMIN: 'Admin', VERIFIER: 'Verifikator' }[role] || role
}

function roleBadgeClass(role: string) {
  return {
    SUPER_ADMIN: 'text-purple-300 bg-purple-900/30 border border-purple-500/30',
    ADMIN:       'text-neon-300 bg-neon-900/30 border border-neon-500/30',
    VERIFIER:    'text-amber-300 bg-amber-900/20 border border-amber-500/30',
  }[role] || ''
}

function avatarStyle(role: string) {
  const map: Record<string, string> = {
    SUPER_ADMIN: 'background: rgba(168,85,247,0.2); color: #d8b4fe; border: 1px solid rgba(168,85,247,0.3);',
    ADMIN:       'background: rgba(16,185,129,0.2); color: #6ee7b7; border: 1px solid rgba(16,185,129,0.3);',
    VERIFIER:    'background: rgba(245,158,11,0.2); color: #fcd34d; border: 1px solid rgba(245,158,11,0.3);',
  }
  return map[role] || ''
}
</script>
