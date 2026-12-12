export default defineNuxtRouteMiddleware((to) => {
  const store = useStore()
  const auth = useAuth()

  const isLoggedIn = Boolean(store.isAuthenticated.value || auth.isAuthenticated.value)
  const currentRole = store.role.value || auth.role.value

  if (!isLoggedIn && to.path !== '/login' && to.path !== '/register' && to.path !== '/forgot-password') {
    return navigateTo('/login')
  }

  if (to.path.startsWith('/officer') && currentRole !== 'officer') {
    return navigateTo('/restricted')
  }
})