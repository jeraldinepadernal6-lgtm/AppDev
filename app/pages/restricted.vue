<script setup lang="ts">
import { ArrowRight, ShieldCheck } from '@lucide/vue'

const goLogin = () => navigateTo('/login')
const goHome = () => navigateTo('/')
</script>

<template>
  <main class="page restricted">
    <div class="empty-state">
      <ShieldCheck />
      <span class="eyebrow">RESTRICTED AREA</span>
      <h1>Officers only</h1>
      <p>This workspace is available only to authenticated merchandise officers.</p>
      <CommonButton @click="goLogin">Log in as Officer <ArrowRight :size="17" /></CommonButton>
      <CommonButton variant="ghost" @click="goHome">Return to catalog</CommonButton>
    </div>
  </main>
</template>