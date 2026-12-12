/** The authenticated role that controls which navigation and pages are available. */
export type Role = 'guest' | 'student' | 'officer'

/** Tabs nested within the officer dashboard route. */
export type OfficerTab = 'orders' | 'inventory' | 'products' | 'feedback'

/** One review of a claimed order. */
export type ItemFeedback = {
  orderId: string
  productId: string
  studentName: string
  rating: number
  aspect: string
  comment: string
  submittedAt: string
}