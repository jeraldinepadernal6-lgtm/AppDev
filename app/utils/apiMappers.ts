/** Converts backend (snake_case) data into the shapes the screens already use. */
import type { MerchEvent, MerchYear, Product } from '~/data/mockData'
import type { AuthUser } from '~/types/auth'

export type ApiUser = {
  student_id: string
  full_name: string
  email: string
  phone_number: string | null
  program_year: string | null
  session_role: 'BUYER' | 'OFFICER'
  college: { code: string; name: string } | null
  officer_code: string | null
  managed_entity: { code: string; name: string } | null
}

export type ApiProduct = {
  id: number
  name: string
  description: string
  price: string
  category: string
  event: string
  year: number
  entity: { code: string }
  variants: { id: number; color: string | null; size: string | null; stock: number }[]
  images: { url: string; color: string | null }[]
  specs: { material: string | null; fit: string | null; print: string | null; care: string | null }
}

export const toAuthUser = (u: ApiUser): AuthUser => {
  const officer = u.session_role === 'OFFICER'
  return {
    id: (officer ? u.officer_code : u.student_id) ?? u.student_id,
    fullName: u.full_name,
    email: u.email,
    role: officer ? 'officer' : 'student',
    entity: officer ? u.managed_entity?.code : undefined,
    college: u.college ? `${u.college.code} — ${u.college.name}` : undefined,
    programYear: u.program_year ?? undefined,
    contactNumber: u.phone_number ?? undefined,
  }
}

export const toProduct = (p: ApiProduct, apiBase: string): Product => {
  const oneSize = p.variants.every((v) => !v.size || ['ONE', 'ONE SIZE', 'FREE SIZE'].includes(v.size.toUpperCase()))
  const stock: Record<string, number> = {}
  const variantIds: Record<string, number> = {}
  const colors: string[] = []
  const sizes: string[] = []

  for (const v of p.variants) {
    const color = v.color || 'Standard'
    const size = oneSize ? 'ONE' : v.size!
    stock[`${color}|${size}`] = v.stock
    variantIds[`${color}|${size}`] = v.id
    if (!colors.includes(color)) colors.push(color)
    if (!sizes.includes(size)) sizes.push(size)
  }

  // paths such as /uploads/x.jpg belong to the backend; /assets/... are our own files
  const imageUrl = (url: string) =>
    url.startsWith('/') && !url.startsWith('/assets/') ? new URL(url, apiBase).href : url
  const imageByColor = Object.fromEntries(
    p.images.filter((i) => i.color).map((i) => [i.color as string, imageUrl(i.url)]),
  )

  return {
    id: String(p.id),
    entity: p.entity.code,
    event: p.event as MerchEvent,
    year: p.year as MerchYear,
    name: p.name,
    price: Number(p.price),
    type: oneSize ? 'ONE' : p.category === 'JACKET' ? 'HOOD' : 'SHIRT',
    colors,
    sizes,
    description: p.description,
    specs: {
      material: p.specs.material ?? '',
      fit: p.specs.fit ?? '',
      print: p.specs.print ?? '',
      care: p.specs.care ?? '',
    },
    stock,
    variantIds,
    category: p.category.charAt(0) + p.category.slice(1).toLowerCase(),
    images: p.images.map((i) => imageUrl(i.url)),
    imageByColor,
  }
}

/** The backend's own error message, when it sends one. */
export const apiError = (error: unknown, fallback: string) => {
  const data = (error as { data?: { message?: string; details?: { message: string }[] } }).data
  if (data?.details?.length) return data.details.map((d) => d.message).join(' ')
  return data?.message ?? fallback
}
