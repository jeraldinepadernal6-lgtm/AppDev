<script setup lang="ts">
/** Brand lockup. Use the `inverse` prop on dark backgrounds. */
defineProps<{ inverse?: boolean }>()
</script>

<template>
  <span :class="['logo-lockup', { inverse }]">
    <span class="logo-mark"><img src="/assets/csu-logo.png" alt="Caraga State University logo" /></span>
    <span class="wordmark"><strong>Uni<em class="gold-accent">Merch</em></strong></span>
  </span>
</template>

<style scoped>
.inverse .gold-accent {
  color: #f4c430;
  font-style: normal;
}

.gold-accent {
  font-style: normal;
}
</style>