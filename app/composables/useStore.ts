import { demoStudentOrders, demoUsers, initialProducts, seedOrders } from '~/data/mockData'
import type { Order, Product } from '~/data/mockData'
import type { OfficerTab, Role } from '~/types'

let toastTimer: ReturnType<typeof setTimeout> | undefined

/**
 * Shared app state (replaces the useState calls that lived in App.tsx).
 * useState keeps the values alive while the user moves between pages.
 */
export const useStore = () => {
  const role = useState<Role>('role', () => 'guest')
  const entity = useState<string>('entity', () => '')
  const products = useState<Product[]>('products', () => initialProducts.map((p) => ({ ...p })))
  const orders = useState<Order[]>('orders', () => demoStudentOrders.map((o) => ({ ...o })))
  const search = useState<string>('search', () => '')
  const officerTab = useState<OfficerTab>('officerTab', () => 'orders')
  const toastMessage = useState<string>('toastMessage', () => '')

  /** Orders that belong to the demo student account. */
  const studentOrders = computed(() => orders.value.filter((o) => o.studentId === demoUsers.student.id))

  const toast = (message: string) => {
    toastMessage.value = message
    clearTimeout(toastTimer)
    toastTimer = setTimeout(() => { toastMessage.value = '' }, 3200)
  }

  const login = (nextRole: Role, nextEntity = '') => {
    role.value = nextRole
    if (nextRole === 'officer') {
      entity.value = nextEntity
      officerTab.value = 'orders'
      const keep = orders.value.filter((o) => o.studentId === demoUsers.student.id)
      const seeded = seedOrders(nextEntity).filter((o) => !keep.some((k) => k.id === o.id))
      orders.value = [...keep, ...seeded]
    }
  }

  const logout = (message = 'You have been logged out.') => {
    role.value = 'guest'
    entity.value = ''
    officerTab.value = 'orders'
    toast(message)
    return navigateTo('/')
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
      student: demoUsers.student.name,
      studentId: demoUsers.student.id,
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

  return { role, entity, products, orders, studentOrders, search, officerTab, toastMessage, toast, login, logout, submitOrder }
}