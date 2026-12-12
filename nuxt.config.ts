import tailwindcss from '@tailwindcss/vite'

export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  // set NUXT_PUBLIC_USE_MOCK=false in .env to use the real backend
  runtimeConfig: {
    public: { apiBase: 'http://localhost:3001/api', useMock: true },
  },
  devtools: { enabled: true },
  css: ['~/assets/css/main.css'],
  vite: {
    plugins: [tailwindcss()],
  },
  typescript: {
    tsConfig: {
      compilerOptions: {
        noUncheckedIndexedAccess: false,
      },
    },
  },
  app: {
    head: {
      title: 'CSU MERCH',
    },
  },
})