<script setup lang="ts">
import { CircleAlert, Clock, Edit3, Eye, LayoutGrid, MessageSquare, Package, ShieldCheck, ShoppingBag, Tag } from '@lucide/vue'
import { entityFor, peso, totalStock } from '~/data/mockData'
import type { Order, OrderStatus, Product } from '~/data/mockData'
import type { OfficerTab } from '~/types'

definePageMeta({ layout: 'officer', middleware: 'auth' })

const { entity, products, orders, officerTab: tab, toast } = useStore()

const tabs: OfficerTab[] = ['orders', 'inventory', 'products', 'feedback']
const orderStatuses: OrderStatus[] = ['Pending Verification', 'Ready for Pickup', 'Claimed']

const entityInfo = computed(() => entityFor(entity.value))
const entityProducts = computed(() => products.value.filter((item) => item.entity === entity.value))
const entityOrders = computed(() =>
  orders.value.filter((order) => entityProducts.value.some((item) => item.id === order.productId)),
)

// orders with an open or completed refund leave the normal lists
const activeOrders = computed(() =>
  entityOrders.value.filter((o) => o.refund?.status !== 'Requested' && o.refund?.status !== 'Refunded'),
)
const refundRequests = computed(() => entityOrders.value.filter((o) => o.refund?.status === 'Requested'))
const decideRefund = (id: string, status: 'Refunded' | 'Rejected') => {
  orders.value = orders.value.map((o) =>
    o.id === id && o.refund ? { ...o, refund: { ...o.refund, status } } : o,
  )
  selected.value = selected.value.filter((item) => item !== id)
  toast(status === 'Refunded' ? 'Order marked as refunded.' : 'Refund request rejected.')
}

const orderFilter = ref<OrderStatus>('Pending Verification')
const receiptOrder = ref<Order | null>(null)
const editing = ref<Product | null>(null)

const visibleOrders = computed(() => activeOrders.value.filter((item) => item.status === orderFilter.value))
const countOf = (status: OrderStatus) => activeOrders.value.filter((item) => item.status === status).length
const productOf = (order: Order) => products.value.find((item) => item.id === order.productId)
const receiptProduct = computed(() => (receiptOrder.value ? productOf(receiptOrder.value) : undefined))

const stats = computed(() => [
  { label: 'Pending approvals', value: countOf('Pending Verification'), icon: Clock },
  { label: 'Ready for pickup', value: countOf('Ready for Pickup'), icon: ShoppingBag },
  {
    label: 'Low stock items',
    value: entityProducts.value.filter((item) => totalStock(item) > 0 && totalStock(item) <= 5).length,
    icon: CircleAlert,
  },
  { label: 'Sold-out items', value: entityProducts.value.filter((item) => totalStock(item) === 0).length, icon: Package },
])

const updateStatus = (id: string, status: OrderStatus) => {
  orders.value = orders.value.map((order) =>
    order.id === id
      ? { ...order, status, claimCode: status === 'Pending Verification' ? undefined : order.claimCode || order.id }
      : order,
  )
  receiptOrder.value = null
  toast(status === 'Ready for Pickup' ? 'Order approved. Claim code generated.' : 'Order marked as claimed.')
}

const approveReceipt = () => {
  if (receiptOrder.value) updateStatus(receiptOrder.value.id, 'Ready for Pickup')
}

// Bulk approval of pending receipts
const selected = ref<string[]>([])
const confirming = ref(false)
const isPendingView = computed(() => orderFilter.value === 'Pending Verification')
const selectedOrders = computed(() =>
  activeOrders.value.filter((o) => o.status === 'Pending Verification' && selected.value.includes(o.id)),
)
const selectedTotal = computed(() => selectedOrders.value.reduce((sum, o) => sum + o.amount, 0))
const allSelected = computed(
  () => visibleOrders.value.length > 0 && selectedOrders.value.length === visibleOrders.value.length,
)
const toggleAll = () => {
  selected.value = allSelected.value ? [] : visibleOrders.value.map((o) => o.id)
}
// any change in selection or view cancels the confirmation step
watch([selected, orderFilter, tab], () => { confirming.value = false })
watch([orderFilter, entity], () => { selected.value = [] })

const approveSelected = () => {
  const ids = selectedOrders.value.map((o) => o.id)
  if (!ids.length) return
  orders.value = orders.value.map((o) =>
    ids.includes(o.id) ? { ...o, status: 'Ready for Pickup' as const, claimCode: o.claimCode || o.id } : o,
  )
  selected.value = []
  toast(`${ids.length} ${ids.length === 1 ? 'order' : 'orders'} approved. Claim codes generated.`)
}

const saveProduct = (updated: Product) => {
  products.value = products.value.map((item) => (item.id === updated.id ? updated : item))
  editing.value = null
  toast('Product changes are live in the student catalog.')
}

const tabLabel = (item: string) => item.charAt(0).toUpperCase() + item.slice(1)
</script>

<template>
  <div>
    <main class="officer-main">
      <section class="officer-hero">
        <div>
          <span class="officer-kicker"><ShieldCheck :size="16" /> OFFICER WORKSPACE</span>
          <h1>Officer Dashboard <em>·</em> {{ entity }}</h1>
          <p>{{ entityInfo?.name }}</p>
        </div>
        <span class="hero-officer-pill">OFFICER · {{ entity }}</span>
      </section>

      <section class="stat-grid">
        <article v-for="stat in stats" :key="stat.label">
          <span><component :is="stat.icon" /></span>
          <div><strong>{{ stat.value }}</strong><p>{{ stat.label }}</p></div>
        </article>
      </section>

      <div class="dashboard-tabs">
        <button v-for="item in tabs" :key="item" :class="{ active: tab === item }" @click="tab = item">
          <ShoppingBag v-if="item === 'orders'" />
          <LayoutGrid v-else-if="item === 'inventory'" />
          <Tag v-else-if="item === 'products'" />
          <MessageSquare v-else />
          {{ tabLabel(item) }}
        </button>
      </div>

      <section v-if="tab === 'orders'" class="dash-panel">
        <div class="panel-heading">
          <div><h2>Pre-orders</h2><p>Verify payments and move approved orders to pickup.</p></div>
        </div>
        <div v-if="refundRequests.length" class="refunds">
          <h3>Refund requests ({{ refundRequests.length }})</h3>
          <p>Send the money back through GCash or Maya before marking an order as refunded.</p>
          <div v-for="order in refundRequests" :key="order.id" class="refund-row">
            <div>
              <b>{{ order.student }} · {{ order.id }}</b>
              <p>{{ peso(order.amount) }} · {{ order.method }} · {{ order.reference }}</p>
              <p>Reason: {{ order.refund?.reason }}</p>
            </div>
            <CommonButton variant="secondary" @click="decideRefund(order.id, 'Rejected')">Reject</CommonButton>
            <CommonButton @click="decideRefund(order.id, 'Refunded')">Mark as refunded</CommonButton>
          </div>
        </div>
        <div class="order-filters compact">
          <button v-for="status in orderStatuses" :key="status" :class="{ active: orderFilter === status }" @click="orderFilter = status">
            {{ status }}<span>{{ countOf(status) }}</span>
          </button>
        </div>
        <div v-if="isPendingView && visibleOrders.length" class="bulk-bar">
          <label class="bulk-check">
            <input
              type="checkbox"
              :checked="allSelected"
              :indeterminate="selectedOrders.length > 0 && !allSelected"
              @change="toggleAll"
            />
            Select all
          </label>
          <template v-if="confirming">
            <span class="bulk-note">
              Approve {{ selectedOrders.length }} totaling {{ peso(selectedTotal) }}? Check the receipts first.
            </span>
            <CommonButton variant="secondary" @click="confirming = false">Cancel</CommonButton>
            <CommonButton @click="approveSelected">Yes, approve</CommonButton>
          </template>
          <template v-else-if="selectedOrders.length">
            <span class="bulk-note">{{ selectedOrders.length }} selected</span>
            <CommonButton @click="confirming = true">Approve selected ({{ selectedOrders.length }})</CommonButton>
          </template>
        </div>
        <div class="officer-orders">
          <article v-for="order in visibleOrders" :key="order.id">
            <div class="officer-order-main">
              <label class="bulk-check">
                <input
                  v-if="isPendingView"
                  v-model="selected"
                  type="checkbox"
                  :value="order.id"
                  :aria-label="`Select order ${order.id}`"
                />
                <span class="order-code">{{ order.id }}</span>
              </label>
              <h3>{{ order.student }}</h3>
              <p>{{ order.studentId }}</p>
            </div>
            <div><b>{{ productOf(order)?.name }}</b><p>{{ order.color }} · {{ order.size }}</p></div>
            <div><b>{{ peso(order.amount) }}</b><p>{{ order.method }} · {{ order.reference }}</p></div>
            <div><b>{{ order.date.split('·')[0] }}</b><p>{{ order.date.split('·')[1] }}</p></div>
            <div class="row-actions">
              <CommonButton variant="ghost" @click="receiptOrder = order"><Eye :size="16" /> View receipt</CommonButton>
              <CommonButton v-if="order.status === 'Pending Verification'" @click="updateStatus(order.id, 'Ready for Pickup')">Approve order</CommonButton>
              <CommonButton v-if="order.status === 'Ready for Pickup'" @click="updateStatus(order.id, 'Claimed')">Mark as claimed</CommonButton>
              <CommonStatusBadge v-if="order.status === 'Claimed'" status="Claimed" />
            </div>
          </article>
        </div>
      </section>

      <OfficerInventoryPanel v-if="tab === 'inventory'" :products="entityProducts" />

      <OfficerFeedbackPanel v-if="tab === 'feedback'" :products="entityProducts" />

      <section v-if="tab === 'products'" class="dash-panel">
        <div class="panel-heading">
          <div><h2>Products</h2><p>Edit customer-facing details for your entity's merchandise.</p></div>
        </div>
        <div class="product-admin-list">
          <article v-for="product in entityProducts" :key="product.id">
            <CommonProductArt :product="product" small />
            <div>
              <span>{{ product.type }}</span>
              <h3>{{ product.name }}</h3>
              <p>{{ peso(product.price) }} · {{ product.colors.length }} colors · {{ totalStock(product) }} in stock</p>
            </div>
            <CommonButton variant="secondary" @click="editing = product"><Edit3 :size="16" /> Edit</CommonButton>
          </article>
        </div>
      </section>
    </main>

    <OfficerReceiptModal
      v-if="receiptOrder && receiptProduct"
      :order="receiptOrder"
      :product="receiptProduct"
      @close="receiptOrder = null"
      @approve="approveReceipt"
    />
    <OfficerEditProductDrawer v-if="editing" :product="editing" @close="editing = null" @save="saveProduct" />
  </div>
</template>

<style scoped>
.refunds { margin-bottom: 20px; padding: 16px; border: 1px solid #f4c430; border-radius: 12px; }
.refund-row { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; padding-top: 12px; }
.refund-row > div { margin-right: auto; }
.bulk-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
  min-height: 64px;
  padding: 8px 0;
}
.bulk-check {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  cursor: pointer;
}
.bulk-check input {
  width: 18px;
  height: 18px;
  accent-color: #075443;
}
.bulk-note {
  margin-left: auto;
  font-size: 14px;
}
</style>