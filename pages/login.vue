<template>
  <div class="min-h-screen grid-bg flex items-center justify-center p-4">
    <div class="w-full max-w-sm">
      <!-- Logo -->
      <div class="text-center mb-8">
        <div class="inline-flex items-center justify-center w-16 h-16 rounded-2xl mb-4 relative" style="background: linear-gradient(135deg, #10b981, #22c55e);">
          <span class="text-3xl">🌿</span>
          <div class="absolute inset-0 rounded-2xl animate-glow-pulse" style="box-shadow: 0 0 30px rgba(16, 185, 129, 0.5);" />
        </div>
        <h1 class="text-white text-2xl font-bold">EcoNGO Bot</h1>
        <p class="text-neon-700 text-sm mt-1">Masuk ke dashboard pengelolaan</p>
      </div>

      <!-- Card -->
      <div class="glass-card p-8 rounded-2xl">
        <form @submit.prevent="handleLogin" class="space-y-5">
          <div>
            <label class="text-neon-500 text-sm mb-2 block">Email</label>
            <input
              v-model="form.email"
              type="email"
              class="input-field"
              placeholder="admin@econgobot.com"
              required
              autofocus
            >
          </div>

          <div>
            <label class="text-neon-500 text-sm mb-2 block">Password</label>
            <input
              v-model="form.password"
              type="password"
              class="input-field"
              placeholder="••••••••"
              required
            >
          </div>

          <p v-if="errorMsg" class="text-red-400 text-sm text-center">{{ errorMsg }}</p>

          <button
            type="submit"
            class="btn-neon w-full"
            :disabled="loading"
          >
            {{ loading ? '⏳ Masuk...' : '🔐 Masuk' }}
          </button>
        </form>
      </div>

      <p class="text-center text-neon-800 text-xs mt-6">
        <NuxtLink to="/landing" class="hover:text-neon-500 transition-colors">← Kembali ke Landing Page</NuxtLink>
      </p>
    </div>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: false, middleware: [] })

const { login, user } = useAuth()

// Jika sudah login, redirect ke dashboard
if (user.value) await navigateTo('/')

const form = reactive({ email: '', password: '' })
const loading = ref(false)
const errorMsg = ref('')

async function handleLogin() {
  loading.value = true
  errorMsg.value = ''
  try {
    await login(form.email, form.password)
    await navigateTo('/')
  } catch (e: any) {
    errorMsg.value = e?.data?.message || 'Login gagal, periksa email dan password'
  } finally {
    loading.value = false
  }
}
</script>
