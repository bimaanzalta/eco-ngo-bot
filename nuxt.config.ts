// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2024-11-01',
  devtools: { enabled: true },

  modules: [
    '@nuxtjs/tailwindcss',
  ],

  css: ['~/assets/css/main.css'],

  runtimeConfig: {
    // Private - server only
    databaseUrl: process.env.DATABASE_URL,
    jwtSecret: process.env.JWT_SECRET || 'change-this-secret-in-production',
    openrouterApiKey: process.env.OPENROUTER_API_KEY,
    openrouterModel: process.env.OPENROUTER_MODEL || 'anthropic/claude-3.5-haiku',
    whatsappSessionDir: process.env.WHATSAPP_SESSION_DIR || './whatsapp-session',
    uploadDir: process.env.UPLOAD_DIR || './public/uploads',
    // Public - exposed to client
    public: {
      appName: process.env.APP_NAME || 'EcoNGO Bot',
      appUrl: process.env.APP_URL || 'http://localhost:3000',
    }
  },

  nitro: {
    experimental: {
      websocket: true,
    },
    // Keep baileys and prisma as external (not bundled) to avoid OOM
    externals: {
      external: [
        '@whiskeysockets/baileys',
        'bcryptjs',
        'jose',
        '@prisma/client',
        'prisma',
        '@hapi/boom',
        'qrcode',
        'sharp',
        'uuid',
        'axios',
        'mime-types',
      ],
    },
    // Increase rollup memory
    rollupConfig: {
      output: {
        experimentalMinChunkSize: 0,
      },
    },
  },

  vite: {
    optimizeDeps: {
      exclude: ['@whiskeysockets/baileys'],
    },
  },
})
