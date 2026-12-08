import { useStore } from '~/composables/useStore'

// Student-only pages (checkout): guests and officers are sent to log in, then returned here.
export default defineNuxtRouteMiddleware((to) => {
  const { role } = useStore()
  if (role.value !== 'student') return navigateTo({ path: '/login', query: { redirect: to.fullPath } })
})