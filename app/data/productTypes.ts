/**
 * Kinds of merchandise used by the header's "Shop by type" menu, the footer and the catalog filter.
 * A product's type is found from its name, so it keeps working even if a category label is off.
 * Every product in mockData.ts must match one of these, or it will show under "All" but under no type pill.
 */
export const productTypes = [
  { key: 'shirt', label: 'T-Shirts', match: /t-shirt/i },
  { key: 'jacket', label: 'Jackets', match: /jacket/i },
  { key: 'tote', label: 'Tote Bags', match: /tote/i },
  { key: 'lanyard', label: 'Lanyards', match: /lanyard/i },
  { key: 'pin', label: 'Button Pins', match: /\bpin\b/i },
  { key: 'keychain', label: 'Keychains', match: /keychain/i },
  { key: 'poster', label: 'Posters', match: /poster/i },
] as const

export type ProductTypeKey = (typeof productTypes)[number]['key']

export const isProductType = (value: unknown): value is ProductTypeKey =>
  productTypes.some((type) => type.key === value)

export const matchesType = (product: { name: string }, key: ProductTypeKey) =>
  productTypes.some((type) => type.key === key && type.match.test(product.name))