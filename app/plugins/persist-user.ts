import type { AuthUser } from '~/types/auth'

/** Keeps the logged-in user after a page refresh. */
export default defineNuxtPlugin(() => {
  const user = useState<AuthUser | null>('auth-user', () => null)
  const saved = useCookie<AuthUser | null>('unimerch_user', { default: () => null })

  if (saved.value) user.value = saved.value
  watch(user, (value) => {
    saved.value = value
  })
})
