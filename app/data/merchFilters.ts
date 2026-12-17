import type { MerchYear } from '~/utils/constants'

export const merchEvents = [
  { key: 'Sangka', label: 'Sangka' },
  { key: 'Dagyaw', label: 'Dagyaw' },
] as const

export type MerchEvent = (typeof merchEvents)[number]['key']

export const isMerchEvent = (value: unknown): value is MerchEvent =>
  merchEvents.some((ev) => ev.key === value)

export const matchesEvent = (product: { event?: string }, key: string) =>
  !key || key === 'All' || product.event === key

export const merchYears = [
  { key: 2025, label: '2025' },
  { key: 2026, label: '2026' },
] as const satisfies readonly { key: MerchYear; label: string }[]

export const isMerchYear = (value: unknown): value is MerchYear => {
  const num = typeof value === 'string' && /^\d+$/.test(value) ? Number(value) : value
  return merchYears.some((yr) => yr.key === num)
}

export const parseMerchYear = (value: unknown): MerchYear | '' => {
  if (!isMerchYear(value)) return ''
  return (typeof value === 'string' ? Number(value) : value) as MerchYear
}

export const matchesYear = (product: { year?: number }, year: MerchYear | '') =>
  !year || product.year === year