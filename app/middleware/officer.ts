// Officer-only pages: anyone else is sent to the Restricted screen.
import { useStore } from '~/composables/useStore'

export default defineNuxtRouteMiddleware(() => {
  const { role } = useStore()
  if (role.value !== 'officer') return navigateTo('/restricted')
})