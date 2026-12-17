<script setup lang="ts">
import type { Product } from '~/utils/constants'

const props = defineProps<{ products: Product[] }>()
const { reviewsOf, ratingOf } = useStore()

// only products of the officer's own organization are passed in
const reviewed = computed(() => props.products.filter((item) => ratingOf(item.id).count))
</script>

<template>
  <section class="dash-panel">
    <div class="panel-heading">
      <div><h2>Student feedback</h2><p>Ratings and comments on your organization's merchandise.</p></div>
    </div>
    <p v-if="!reviewed.length">No feedback yet.</p>
    <div v-for="product in reviewed" :key="product.id" class="product">
      <h3>{{ product.name }} · ★ {{ ratingOf(product.id).average }} ({{ ratingOf(product.id).count }})</h3>
      <article v-for="item in reviewsOf(product.id)" :key="item.orderId">
        <b>{{ item.studentName }}</b> · {{ item.orderId }} · <span class="stars">{{ '★'.repeat(item.rating) }}{{ '☆'.repeat(5 - item.rating) }}</span>
        <small> {{ item.aspect }} · {{ item.submittedAt }}</small>
        <p>{{ item.comment || 'No comment.' }}</p>
      </article>
    </div>
  </section>
</template>

<style scoped>
.product { padding-top: 16px; }
article { padding: 10px 0; border-top: 1px solid #e5e7eb; }
article p { margin: 4px 0 0; }
.stars { color: #d9a300; }
</style>
