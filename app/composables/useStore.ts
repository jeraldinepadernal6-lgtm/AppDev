import {
  demoStudentOrders,
  initialProducts,
  seedOrders,
  type Order,
  type Product,
} from '~/data/mockData'
import type { ItemFeedback, OfficerTab } from '~/types'
import type { AuthUser, RegisterPayload, UserRole } from '~/types/auth'
import {
  apiError,
  toAuthUser,
  toOrder,
  toProduct,
  type ApiOrder,
  type ApiProduct,
  type ApiUser,
} from '~/utils/apiMappers'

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
  const useMock = String(config.public.useMock).toLowerCase() === 'true'
  const api = useApi()

  const user = useState<AuthUser | null>('auth-user', () => null)
  const token = useCookie<string | null>('unimerch_token', { default: () => null })

  const products = useState<Product[]>('unimerch-products', () =>
    useMock ? initialProducts.map((p) => ({ ...p })) : [],
  )
  const entity = computed(() => user.value?.entity ?? 'CCIS')
  const seededEntity = useState<string>('unimerch-seeded-entity', () => entity.value)
  // one list for both sides, so officer approvals show up for the student
  const orders = useState<Order[]>('unimerch-orders', () =>
    useMock ? withSeeds(demoStudentOrders.map((o) => ({ ...o })), entity.value) : [],
  )
  const studentOrders = computed(() => {
    if (!useMock) return orders.value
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
    if (!useMock || seededEntity.value === nextEntity) return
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
    if (useMock) {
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
      if (nextRole === 'officer') openOfficerWorkspace(entity || 'CCIS')
      return user.value
    }

    const officer = nextRole === 'officer'
    const res = await api<{ access_token: string; user: ApiUser }>('/auth/login', {
      method: 'POST',
      body: {
        login_type: officer ? 'OFFICER' : 'STUDENT',
        login_id: id,
        password,
        ...(officer ? { entity } : {}),
      },
    })
    token.value = res.access_token
    user.value = toAuthUser(res.user)
    officerTab.value = 'orders'
    return user.value
  }

  /** Returns the backend's "check your email" message, or '' when already logged in (sample mode). */
  const register = async (payload: RegisterPayload): Promise<string> => {
    if (useMock) {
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
      return ''
    }

    const res = await api<{ message: string }>('/auth/register', {
      method: 'POST',
      body: {
        student_id: payload.studentId,
        full_name: payload.fullName,
        email: payload.email,
        password: payload.password,
        college_code: payload.college.split(' — ')[0],
        program_year: payload.programYear,
      },
    })
    return res.message
  }

  /** Loads the catalog and pickup details from the backend. */
  const loadCatalog = async () => {
    const colleges = await api<{ code: string; pickup_office: string | null; pickup_hours: string | null }[]>('/colleges')
    const items: ApiProduct[] = []
    for (let page = 1; ; page++) {
      const res = await api<{ items: ApiProduct[]; total: number }>('/products', { query: { page, limit: 20 } })
      items.push(...res.items)
      if (!res.items.length || items.length >= res.total) break
    }
    products.value = items.map((p) => toProduct(p, config.public.apiBase))
    pickup.value = colleges
  }

  const pickup = useState<{ code: string; pickup_office: string | null; pickup_hours: string | null }[]>(
    'unimerch-pickup',
    () => [],
  )

  const loadMyOrders = async () => {
    if (useMock || !token.value) return
    const list = await api<ApiOrder[]>('/orders/my-orders')
    orders.value = list.map((o) => toOrder(o, config.public.apiBase))
  }

  const loadOfficerOrders = async () => {
    if (useMock || !token.value) return
    const res = await api<ApiOrder[] | { items?: ApiOrder[]; data?: ApiOrder[] }>('/officer/orders')
    console.log('officer orders response:', res)
    const list = Array.isArray(res) ? res : res.items ?? res.data ?? []
    orders.value = list.map((o) => toOrder(o, config.public.apiBase))
  }

  const logout = async (message = 'You have been logged out.') => {
    token.value = null
    user.value = null
    orders.value = []
    toast(message)
    return navigateTo('/login')
  }

  const submitOrder = async (
    productId: string,
    color: string,
    size: string,
    data: Partial<Order> & { receiptFile?: File | null },
  ): Promise<string> => {
    const product = products.value.find((p) => p.id === productId)
    if (!product) return ''

    if (useMock) {
      const now = new Date()
      const date = now.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
      const time = now.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
      const id = `CSU-${Math.random().toString(16).slice(2, 8).toUpperCase()}`
      const order: Order = {
        id,
        student: user.value?.fullName ?? 'Juan Dela Cruz',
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

    if (!data.receiptFile) throw new Error('Receipt image file is required.')

    const form = new FormData()
    form.append('product_id', String(Number(productId)))
    form.append('color', color)
    form.append('size', size)
    form.append('payment_method', (data.method ?? 'GCash').toUpperCase())
    form.append('reference_number', data.reference ?? '')
    form.append('amount_paid', product.price.toFixed(2))
    form.append('receipt', data.receiptFile)

    const created = await api<ApiOrder>('/orders', {
      method: 'POST',
      body: form,
    })
    const mapped = toOrder(created, config.public.apiBase)
    orders.value = [mapped, ...orders.value]
    return mapped.id
  }

  const updateOrderStatus = async (
    orderApiId: number,
    status: 'READY_FOR_PICKUP' | 'REJECTED' | 'CLAIMED',
    extra: { reason?: string; claim_code?: string } = {},
  ) => {
    if (useMock) return
    try {
      await api(`/orders/${orderApiId}`, {
        method: 'PATCH',
        body: { status, ...extra },
      })
    } finally {
      // always show what the server has now, even if the update was refused
      await loadOfficerOrders()
    }
  }

  const saveVariantStock = async (
    productId: string,
    items: { variant_id: number; stock_quantity: number; expected_stock_quantity: number }[],
  ) => {
    if (useMock) return
    await api(`/products/${Number(productId)}/stock`, {
      method: 'PUT',
      body: { items },
    })
    await loadCatalog()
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
    useMock,
    loadCatalog,
    loadMyOrders,
    loadOfficerOrders,
    pickup,
    search,
    toastMessage,
    toast,
    login,
    register,
    logout,
    submitOrder,
    updateOrderStatus,
    saveVariantStock,
  }
}