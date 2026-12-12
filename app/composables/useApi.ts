import type { AuthUser } from '~/types/auth'

/** $fetch with the backend address and the login token already added. */
export const useApi = () => {
  const config = useRuntimeConfig()
  const token = useCookie<string | null>('unimerch_token', { default: () => null })
  const user = useState<AuthUser | null>('auth-user', () => null)

  return $fetch.create({
    baseURL: config.public.apiBase,
    onRequest({ options }) {
      if (token.value) options.headers.set('Authorization', `Bearer ${token.value}`)
    },
    onResponseError({ request, response }) {
      // an expired token logs the user out
      if (response.status === 401 && !String(request).includes('/auth/')) {
        token.value = null
        user.value = null
      }
    },
  })
}
