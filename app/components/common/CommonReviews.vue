<script setup lang="ts">
const props = defineProps<{ productId: string }>()
const { reviewsOf, ratingOf } = useStore()

const reviews = computed(() => reviewsOf(props.productId))
const summary = computed(() => ratingOf(props.productId))

// public reviews show only the first name and an initial
const publicName = (name: string) => {
  const [first, ...rest] = name.trim().split(/\s+/)
  const last = rest.at(-1)
  return last ? `${first} ${last.charAt(0)}.` : first
}
</script>

<template>
  <section class="reviews">
    <h2>Ratings and reviews</h2>
    <p v-if="!summary.count">No reviews yet.</p>
    <template v-else>
      <p class="average">★ {{ summary.average }} <small>out of 5 ({{ summary.count }})</small></p>
      <article v-for="item in reviews" :key="item.orderId">
        <b>{{ publicName(item.studentName) }}</b>
        <span class="stars">{{ '★'.repeat(item.rating) }}{{ '☆'.repeat(5 - item.rating) }}</span>
        <small>{{ item.aspect }} · {{ item.submittedAt }}</small>
        <p v-if="item.comment">{{ item.comment }}</p>
      </article>
    </template>
  </section>
</template>

<style scoped>
.reviews { margin-top: 32px; padding: 24px; background: #fff; border: 1px solid #e5e7eb; border-radius: 16px; }
.average { font-size: 28px; font-weight: 800; color: #075443; }
.average small { font-size: 14px; font-weight: 400; color: #4b5563; }
article { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; padding: 14px 0; border-top: 1px solid #e5e7eb; }
article p { width: 100%; margin: 0; }
.stars { color: #d9a300; }
</style>
