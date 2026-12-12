<script setup lang="ts">
import { LogOut, Menu, Store, X } from '@lucide/vue'

/** Officer top bar. Uses the .officer-nav styles that already exist in main.css. */
const emit = defineEmits<{
  'logout-click': []
}>()

// officer.vue provides this so the logout confirmation modal opens from here
const injectedLogout = inject<(() => void) | undefined>('requestOfficerLogout', undefined)

const route = useRoute()
const { user } = useStore()
const menu = ref(false)

const entityLabel = computed(() => {
  const u = user.value as
    | {
        entity?: string
        org?: string
        organization?: string
        college?: string
      }
    | null
    | undefined

  return (
    u?.entity?.trim() ||
    u?.org?.trim() ||
    u?.organization?.trim() ||
    u?.college?.trim() ||
    'ORG'
  )
})

const go = (to: string) => {
  menu.value = false
  return navigateTo(to)
}

const onOfficerLogoutClick = () => {
  menu.value = false
  if (injectedLogout) injectedLogout()
  else emit('logout-click')
}

watch(() => route.path, () => {
  menu.value = false
})
</script>

<template>
  <header class="officer-nav">
    <button type="button" class="brand-button" aria-label="UniMerch officer dashboard" @click="go('/officer')">
      <CommonLogo inverse />
    </button>

    <nav :class="{ open: menu }" aria-label="Officer navigation">
      <button type="button" :class="{ active: route.path === '/officer' }" @click="go('/officer')">DASHBOARD</button>
      <button type="button" @click="go('/')"><Store :size="16" /> VIEW STORE</button>
      <span class="officer-pill">{{ entityLabel }} OFFICER</span>
      <CommonButton variant="light" @click="onOfficerLogoutClick"><LogOut :size="16" /> Log Out</CommonButton>
    </nav>

    <button
      type="button"
      class="menu-button inverse"
      aria-label="Toggle menu"
      :aria-expanded="menu"
      @click="menu = !menu"
    >
      <X v-if="menu" />
      <Menu v-else />
    </button>
  </header>
</template>