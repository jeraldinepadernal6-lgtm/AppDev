<script setup lang="ts">
const { logout } = useStore()
const confirmLogoutOpen = ref(false)

const requestOfficerLogout = () => {
  confirmLogoutOpen.value = true
}

const cancelOfficerLogout = () => {
  confirmLogoutOpen.value = false
}

const confirmOfficerLogout = async () => {
  confirmLogoutOpen.value = false
  await logout('Logged out of officer dashboard.')
}

provide('requestOfficerLogout', requestOfficerLogout)
</script>

<template>
  <div class="officer-app">
    <OfficerNav @logout-click="requestOfficerLogout" />
    <slot />
    <CommonFooter officer />

    <CommonConfirmModal
      :open="confirmLogoutOpen"
      title="Log out of Officer Dashboard?"
      description="You will be signed out of your officer session and returned to the home page."
      confirm-label="Log Out"
      cancel-label="Stay Signed In"
      @cancel="cancelOfficerLogout"
      @confirm="confirmOfficerLogout"
    />
  </div>
</template> 