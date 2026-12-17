<script setup lang="ts">
import { ArrowRight, CheckCircle2, ShoppingBag } from '@lucide/vue'
import type { Order, OrderStatus } from '~/utils/constants'
import { apiError } from '~/utils/apiMappers'

definePageMeta({
  middleware: 'student',
})

const route = useRoute()
const { products, studentOrders, loadCatalog, loadMyOrders, useMock, toast } = useStore()

type Filter = 'All' | OrderStatus
const statuses: Filter[] = ['All', 'Pending Verification', 'Ready for Pickup', 'Claimed']
const filter = ref<Filter>('All')
const loading = ref(!useMock)

onMounted(async () => {
  if (useMock) return
  try {
    await Promise.all([
      products.value.length ? Promise.resolve() : loadCatalog(),
      loadMyOrders(),
    ])
  } catch (err) {
    toast(apiError(err, 'Could not load your orders.'))
  } finally {
    loading.value = false
  }
})

const banner = computed(() => route.query.submitted === '1')
const matches = (order: Order, status: Filter) =>
  order.status === status && order.refund?.status !== 'Requested' && order.refund?.status !== 'Refunded'
const shown = computed(() => studentOrders.value.filter((order) => filter.value === 'All' || matches(order, filter.value)))
const countOf = (status: Filter) =>
  status === 'All' ? studentOrders.value.length : studentOrders.value.filter((order) => matches(order, status)).length

const browse = () => navigateTo('/')
</script>

<template>
  <main v-if="loading && !studentOrders.length" class="page orders-page">
    <div class="empty-state orders-empty">
      <ShoppingBag />
      <h1>Loading your orders...</h1>
      <p>Fetching your latest pre-order statuses.</p>
    </div>
  </main>

  <main v-else-if="!studentOrders.length" class="page orders-page">
    <div class="empty-state orders-empty">
      <ShoppingBag />
      <h1>No pre-orders yet</h1>
      <p>Pick an item from the catalog, send the payment through GCash or Maya, then submit your receipt to start a pre-order.</p>
      <CommonButton @click="browse">Browse the catalog <ArrowRight :size="17" /></CommonButton>
    </div>
  </main>

  <main v-else class="page orders-page">
    <div class="page-title">
      <span class="eyebrow">YOUR PURCHASES</span>
      <h1>My orders</h1>
      <p>Track verification, pickup, and claimed campus merchandise.</p>
    </div>
    <div v-if="banner" class="success-banner">
      <CheckCircle2 />
      <div><b>Pre-order submitted!</b><span>An officer will verify your payment and approve it.</span></div>
    </div>
    <div class="order-filters">
      <button v-for="status in statuses" :key="status" :class="{ active: filter === status }" @click="filter = status">
        {{ status }}<span>{{ countOf(status) }}</span>
      </button>
    </div>
    <div class="orders-list">
      <StudentOrderCard v-for="order in shown" :key="order.id" :order="order" />
    </div>
  </main>
</template>