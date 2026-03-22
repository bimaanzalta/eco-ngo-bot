export interface AuthUser {
  id: number
  name: string
  email: string
  role: 'SUPER_ADMIN' | 'ADMIN' | 'VERIFIER'
}

const user = ref<AuthUser | null>(null)
const initialized = ref(false)

export function useAuth() {
  async function fetchMe() {
    try {
      user.value = await $fetch<AuthUser>('/api/auth/me')
    } catch {
      user.value = null
    } finally {
      initialized.value = true
    }
  }

  async function login(email: string, password: string) {
    user.value = await $fetch<AuthUser>('/api/auth/login', {
      method: 'POST',
      body: { email, password },
    })
  }

  async function logout() {
    await $fetch('/api/auth/logout', { method: 'POST' })
    user.value = null
    await navigateTo('/login')
  }

  const isLoggedIn = computed(() => !!user.value)

  const can = computed(() => ({
    manageCampaigns: ['SUPER_ADMIN', 'ADMIN'].includes(user.value?.role ?? ''),
    manageDonations: ['SUPER_ADMIN', 'ADMIN', 'VERIFIER'].includes(user.value?.role ?? ''),
    manageWhatsApp:  ['SUPER_ADMIN', 'ADMIN'].includes(user.value?.role ?? ''),
    manageSettings:  ['SUPER_ADMIN', 'ADMIN'].includes(user.value?.role ?? ''),
    manageUsers:     user.value?.role === 'SUPER_ADMIN',
  }))

  const roleLabel = computed(() => ({
    SUPER_ADMIN: 'Super Admin',
    ADMIN: 'Admin',
    VERIFIER: 'Verifikator',
  }[user.value?.role ?? ''] ?? ''))

  return { user, initialized, isLoggedIn, can, roleLabel, fetchMe, login, logout }
}
