export const heroImage = '/assets/csu-campus.jpg'

export const swatchColors: Record<string, string> = {
  Standard: '#14532d',
  White: '#ffffff',
  Black: '#111827',
  Beige: '#e5dec9',
  Orchid: '#c084fc',
  'Midnight Navy': '#0f172a',
  Navy: '#1e3a8a',
  Blue: '#2563eb',
  'Royal Blue': '#1d4ed8',
  Orange: '#ea580c',
  Gold: '#eab308',
  Vermilion: '#e34234',
  'Emerald Green': '#059669',
  'Forest Green': '#14532d',
  'Olive Green': '#4d7c0f',
  Purple: '#7e22ce',
  'Dark Violet': '#4c1d95',
  'Crimson Red': '#b91c1c',
  Red: '#dc2626',
  Maroon: '#7f1d1d',
  Gray: '#6b7280',
  'Deep Charcoal': '#1f2937',
}

export type Entity = {
  code: string
  name: string
  office?: string
  hours?: string
}

export type MerchYear = 2025 | 2026
export type MerchEvent = 'Sangka' | 'Dagyaw'

export type Product = {
  id: string
  entity: string
  event: MerchEvent
  year: MerchYear
  name: string
  price: number
  type: 'SHIRT' | 'POLO' | 'HOOD' | 'ONE'
  colors: string[]
  sizes: string[]
  description: string
  specs: { material: string; fit: string; print: string; care: string }
  stock: Record<string, number>
  /** backend variant id for each "color|size" */
  variantIds?: Record<string, number>
  category: string
  images?: string[]
  imageByColor?: Record<string, string>
}

export type OrderStatus = 'Pending Verification' | 'Ready for Pickup' | 'Claimed'

export type Refund = {
  status: 'Requested' | 'Refunded' | 'Rejected'
  reason: string
}

export type Order = {
  refund?: Refund
  id: string
  student: string
  studentId: string
  productId: string
  size: string
  color: string
  amount: number
  method: 'GCash' | 'Maya'
  reference: string
  date: string
  status: OrderStatus
  claimCode?: string
  receipt?: string
}

const entityList: Entity[] = [
  { code: 'CCIS', name: 'College of Computing and Information Sciences' },
  { code: 'CEGS', name: 'College of Engineering and Geo-Sciences' },
  { code: 'CHASS', name: 'College of Humanities and Social Sciences' },
  { code: 'CMNS', name: 'College of Mathematics and Natural Sciences' },
  { code: 'CAA', name: 'College of Agriculture and Agri-Industries' },
  { code: 'COFES', name: 'College of Forestry and Environmental Sciences' },
  { code: 'USG', name: 'University Student Government' },
  { code: 'LCO', name: 'Local Campus Organizations' },
  { code: 'CED', name: 'College of Education' },
]

export const entities: Entity[] = entityList.map((entity) => ({
  office: `${entity.code} Office`,
  hours: 'Pickup hours to be announced',
  ...entity,
}))

export const collegeOptions = [
  'CCIS — College of Computing and Information Sciences',
  'CEGS — College of Engineering and Geo-Sciences',
  'CHASS — College of Humanities and Social Sciences',
  'CMNS — College of Mathematics and Natural Sciences',
  'CAA — College of Agriculture and Agri-Industries',
  'COFES — College of Forestry and Environmental Sciences',
  'CED — College of Education',
]

export const totalStock = (product: Product) =>
  Object.values(product.stock).reduce((sum, value) => sum + value, 0)

export const entityFor = (code: string) =>
  entities.find((entity) => entity.code === code)!

export const peso = (value: number) => `₱${value.toLocaleString('en-PH')}`