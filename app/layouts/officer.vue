<script setup lang="ts">
const { logout } = useStore()
const confirmLogout = ref(false)

const requestOfficerLogout = () => {
  confirmLogout.value = true
}
provide('requestOfficerLogout', requestOfficerLogout)

const confirmSignOut = async () => {
  confirmLogout.value = false
  await logout('Logged out of officer dashboard.')
}
</script>

<template>
  <div class="officer-shell">
    <OfficerNav @logout-click="requestOfficerLogout" />
    <div class="officer-main-area">
      <slot />
    </div>

    <CommonConfirmModal
      :open="confirmLogout"
      title="Log out?"
      description="You'll need to sign in again to manage orders or stock."
      confirm-label="Log out"
      @cancel="confirmLogout = false"
      @confirm="confirmSignOut"
    />
  </div>
</template>

<style scoped>
.officer-shell {
  min-height: 100vh;
  background: #f6f8f7;
  display: flex;
  flex-direction: column;
}

.officer-main-area {
  margin-left: 240px;
  flex: 1;
}

@media (max-width: 960px) {
  .officer-main-area {
    margin-left: 0;
  }
}
</style>