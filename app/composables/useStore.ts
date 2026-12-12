import {
  demoStudentOrders,
  initialProducts,
  seedOrders,
  type Order,
  type Product,
} from '~/data/mockData'
import type { ItemFeedback, OfficerTab } from '~/types'
import type { AuthUser, RegisterPayload, UserRole } from '~/types/auth'

const USE_MOCK = true
const DEMO_STUDENT_ID = '2023-00123'

/** Sample orders for one organization, plus every order that students placed. */
const withSeeds = (current: Order[], entity: string): Order[] => {
  const seeded = seedOrders(entity)
  const seedIds = new Set(seeded.map((o) => o.id))
  const keep = current.filter((o) => o.studentId === DEMO_STUDENT_ID || !seedIds.has(o.id))
  return [...keep, ...seeded.filter((s) => !keep.some((k) => k.id === s.id))]
}

let toastTimer: ReturnType<typeof setTimeout> | undefined

export const useStore = () => {
  const config = useRuntimeConfig()
  const apiBase = (config.public.apiBase as string) || 'http://localhost:8000/api'

  const user = useState<AuthUser | null>('auth-user', () => null)
  const token = useCookie<string | null>('unimerch_token', { default: () => null })

  const products = useState<Product[]>('unimerch-products', () => initialProducts.map((p) => ({ ...p })))
  const entity = computed(() => user.value?.entity ?? 'CCIS')
  const seededEntity = useState<string>('unimerch-seeded-entity', () => entity.value)
  // one list for both sides, so officer approvals show up for the student
  const orders = useState<Order[]>('unimerch-orders', () =>
    withSeeds(demoStudentOrders.map((o) => ({ ...o })), entity.value),
  )
  const studentOrders = computed(() => {
    const studentId = user.value?.role === 'student' ? user.value.id : DEMO_STUDENT_ID
    return orders.value.filter((o) => o.studentId === studentId)
  })
  const officerTab = useState<OfficerTab>('unimerch-officer-tab', () => 'orders')
  const search = useState<string>('unimerch-search', () => '')
  const toastMessage = useState<string>('unimerch-toast', () => '')

  const role = computed<UserRole | 'guest'>(() => user.value?.role ?? 'guest')
  const isAuthenticated = computed(() => Boolean(user.value || token.value))

  /** Reviews, one per claimed order. */
  const feedbackByOrder = useState<Record<string, ItemFeedback>>('unimerch-item-feedback', () => ({}))
  const reviewsOf = (productId: string) =>
    Object.values(feedbackByOrder.value).filter((f) => f.productId === productId).reverse()
  const ratingOf = (productId: string) => {
    const list = reviewsOf(productId)
    const total = list.reduce((sum, f) => sum + f.rating, 0)
    return { count: list.length, average: list.length ? (total / list.length).toFixed(1) : '0' }
  }

  const toast = (message: string) => {
    toastMessage.value = message
    clearTimeout(toastTimer)
    toastTimer = setTimeout(() => { toastMessage.value = '' }, 3200)
  }

  const openOfficerWorkspace = (nextEntity: string) => {
    officerTab.value = 'orders'
    if (seededEntity.value === nextEntity) return
    seededEntity.value = nextEntity
    orders.value = withSeeds(orders.value, nextEntity)
  }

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
          (nextRole === 'officer' ? 'Campus Org Officer' : 'Jeraldine Padernal'),
        email: nextRole === 'officer' ? 'officer@carsu.edu.ph' : 'student@carsu.edu.ph',
        role: nextRole,
        entity: nextRole === 'officer' ? entity || 'CCIS' : undefined,
      }
      if (nextRole === 'officer') openOfficerWorkspace(entity || 'CCIS')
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

  const logout = async (message = 'You have been logged out.') => {
    token.value = null
    user.value = null
    toast(message)
    return navigateTo('/login')
  }

  const submitOrder = (productId: string, color: string, size: string, data: Partial<Order>) => {
    const product = products.value.find((p) => p.id === productId)
    if (!product) return ''
    const now = new Date()
    const date = now.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
    const time = now.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
    const id = `CSU-${Math.random().toString(16).slice(2, 8).toUpperCase()}`
    const order: Order = {
      id,
      student: user.value?.fullName ?? 'Jeraldine Padernal',
      studentId: user.value?.id ?? '2023-00123',
      productId,
      size,
      color,
      amount: product.price,
      method: data.method ?? 'GCash',
      reference: data.reference ?? '',
      date: `${date} · ${time}`,
      status: 'Pending Verification',
      receipt: data.receipt,
    }
    orders.value = [order, ...orders.value]
    return id
  }

  return {
    user,
    token,
    role,
    isAuthenticated,
    products,
    orders,
    studentOrders,
    entity,
    officerTab,
    feedbackByOrder,
    reviewsOf,
    ratingOf,
    search,
    toastMessage,
    toast,
    login,
    register,
    logout,
    submitOrder,
  }
}