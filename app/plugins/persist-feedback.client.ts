import type { ItemFeedback } from '~/types'

/** Keeps reviews in this browser, so a refresh does not erase them. */
export default defineNuxtPlugin((nuxtApp) => {
  const feedback = useState<Record<string, ItemFeedback>>('unimerch-item-feedback', () => ({}))

  nuxtApp.hook('app:mounted', () => {
    try {
      const saved = localStorage.getItem('unimerch_feedback')
      if (saved) feedback.value = JSON.parse(saved)
    } catch {
      // ignore unreadable saved data
    }
    watch(feedback, (value) => localStorage.setItem('unimerch_feedback', JSON.stringify(value)), { deep: true })
  })
})
