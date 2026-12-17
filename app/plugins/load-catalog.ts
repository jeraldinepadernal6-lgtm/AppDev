import { entities } from '~/utils/constants'

/** With the real backend, load products and pickup offices when the app starts. */
export default defineNuxtPlugin(async () => {
  const { useMock, products, pickup, loadCatalog } = useStore()
  if (useMock) return

  if (!products.value.length) {
    try {
      await loadCatalog()
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error)
      console.error('[load-catalog] Could not reach the backend:', message)
    }
  }

  for (const college of pickup.value) {
    const entity = entities.find((e) => e.code === college.code)
    if (!entity) continue
    entity.office = college.pickup_office ?? entity.office
    entity.hours = college.pickup_hours ?? entity.hours
  }
})