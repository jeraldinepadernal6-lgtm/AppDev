import type { AuthUser, RegisterPayload, UserRole } from '~/types/auth'

const USE_MOCK = true

export const useAuth = () => {
  const config = useRuntimeConfig()
  const apiBase = (config.public.apiBase as string) || 'http://localhost:8000/api'

  const user = useState<AuthUser | null>('auth-user', () => null)
  const token = useCookie<string | null>('unimerch_token', { default: () => null })

  const role = computed<UserRole | null>(() => user.value?.role ?? null)
  const isAuthenticated = computed(() => Boolean(user.value || token.value))

  const login = async (
    nextRole: UserRole,
    entity = '',
    id = '',
    password = '',
    fullName = '',
  ): Promise<AuthUser> => {
    if (USE_MOCK) {
      token.value = 'mock-jwt-token'
      user.value = {
        id: id || (nextRole === 'officer' ? 'OFC-0001' : '2023-00123'),
        fullName:
          fullName.trim() ||
          (nextRole === 'officer' ? 'Campus Org Officer' : 'Juan Dela Cruz'),
        email: nextRole === 'officer' ? 'officer@carsu.edu.ph' : 'student@carsu.edu.ph',
        role: nextRole,
        entity: nextRole === 'officer' ? entity || 'CCIS' : undefined,
      }
      return user.value
    }

    const res = await $fetch<{ token: string; user: AuthUser }>(`${apiBase}/auth/login`, {
      method: 'POST',
      body: { role: nextRole, entity, id, password },
    })
    token.value = res.token
    user.value = res.user
    return res.user
  }

  const register = async (payload: RegisterPayload): Promise<AuthUser> => {
    if (USE_MOCK) {
      token.value = 'mock-jwt-token'
      user.value = {
        id: payload.studentId,
        fullName: payload.fullName,
        email: payload.email,
        role: 'student',
        college: payload.college,
        programYear: payload.programYear,
        contactNumber: payload.contactNumber,
      }
      return user.value
    }

    const res = await $fetch<{ token: string; user: AuthUser }>(`${apiBase}/auth/register`, {
      method: 'POST',
      body: payload,
    })
    token.value = res.token
    user.value = res.user
    return res.user
  }

  const logout = async () => {
    const store = useStore()
    if (typeof store.logout === 'function') {
      store.logout()
    }
    store.user.value = null
    token.value = null
    user.value = null
    await navigateTo('/login', { replace: true })
  }

  return {
    user,
    token,
    role,
    isAuthenticated,
    login,
    register,
    logout,
  }
}