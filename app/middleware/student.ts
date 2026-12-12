export default defineNuxtRouteMiddleware(() => {
  const store = useStore()
  const auth = useAuth()

  const isLoggedIn = Boolean(store.isAuthenticated.value || auth.isAuthenticated.value)
  const currentRole = store.role.value || auth.role.value

  if (!isLoggedIn) {
    return navigateTo('/login')
  }

  if (currentRole === 'officer') {
    return navigateTo('/officer')
  }

  if (currentRole !== 'student') {
    return navigateTo('/restricted')
  }
})