<script setup lang="ts">
const { logout, toast } = useStore()
const confirmLogout = ref(false)

const requestOfficerLogout = () => {
  confirmLogout.value = true
}
provide('requestOfficerLogout', requestOfficerLogout)

const confirmSignOut = async () => {
  confirmLogout.value = false
  logout()
  toast('Logged out.')
  await navigateTo('/login')
}
</script>

<template>
  <div class="officer-shell">
    <OfficerNav @logout-click="requestOfficerLogout" />
    <div class="officer-main-area">
      <slot />
    </div>

    <CommonToast />
    <CommonConfirmModal
      v-if="confirmLogout"
      title="Log out?"
      message="You'll need to sign in again to manage orders or stock."
      confirm-text="Log out"
      danger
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