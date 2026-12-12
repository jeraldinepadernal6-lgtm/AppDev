<template>
  <div class="auth-shell">
    <slot />
  </div>
</template>

<style scoped>
.auth-shell {
  min-height: 100vh;
  background: radial-gradient(circle at top right, rgba(244, 196, 48, 0.12), transparent 45%),
    #f3f6f4;
}
</style>