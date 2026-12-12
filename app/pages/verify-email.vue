<script setup lang="ts">
definePageMeta({ layout: 'blank' })

const route = useRoute()
const api = useApi()
const message = ref('Verifying your email...')

onMounted(async () => {
  try {
    const res = await api<{ message: string }>('/auth/verify-email', {
      method: 'POST',
      body: { token: route.query.token },
    })
    message.value = res.message
  } catch (e) {
    message.value = apiError(e, 'This verification link did not work.')
  }
})
</script>

<template>
  <main class="verify">
    <h1>Email verification</h1>
    <p>{{ message }}</p>
    <NuxtLink to="/login">Go to log in</NuxtLink>
  </main>
</template>

<style scoped>
.verify { max-width: 420px; margin: 0 auto; padding: 80px 20px; text-align: center; }
</style>
