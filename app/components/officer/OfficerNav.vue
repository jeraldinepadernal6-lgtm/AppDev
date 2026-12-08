<script setup lang="ts">
const emit = defineEmits<{
  'logout-click': []
}>()

const injectedLogout = inject<(() => void) | undefined>('requestOfficerLogout', undefined)

const onOfficerLogoutClick = () => {
  if (injectedLogout) {
    injectedLogout()
  } else {
    emit('logout-click')
  }
}
</script>

<template>
  <!-- On your officer Log Out button: -->
  <!-- <button @click="onOfficerLogoutClick">Log Out</button> -->
</template>