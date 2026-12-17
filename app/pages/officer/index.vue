<script setup lang="ts">
import {
  Archive,
  Box,
  CheckCircle2,
  CircleAlert,
  Clock,
  Edit3,
  Eye,
  LayoutGrid,
  Package,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Trash2,
  XCircle,
} from '@lucide/vue'
import { entityFor, peso, totalStock } from '~/utils/constants'
import type { Order, OrderStatus, Product } from '~/utils/constants'
import { apiError } from '~/utils/apiMappers'

definePageMeta({ layout: 'officer', middleware: 'auth' })

const {
  entity,
  products,
  orders,
  officerTab: tab,
  toast,
  useMock,
  loadCatalog,
  loadOfficerOrders,
  updateOrderStatus,
} = useStore()
const searchQuery = useState<string>('officer-search', () => '')

const orderStatuses: OrderStatus[] = ['Pending Verification', 'Ready for Pickup', 'Claimed']
const loading = ref(!useMock)
const busy = ref(false)

onMounted(async () => {
  if (useMock) return
  try {
    await Promise.all([
      products.value.length ? Promise.resolve() : loadCatalog(),
      loadOfficerOrders(),
    ])
  } catch (err) {
    console.error('officer load failed:', err)
    toast(apiError(err, 'Could not load officer dashboard data.'))
  } finally {
    loading.value = false
  }
})

const entityInfo = computed(() => entityFor(entity.value))
const entityProducts = computed(() => products.value.filter((item) => item.entity === entity.value))
const entityOrders = computed(() =>
  orders.value.filter((order) => entityProducts.value.some((item) => item.id === order.productId)),
)

// Dynamic org logo for the hero banner badge
const bannerLogoError = ref(false)
const orgSlug = computed(() => (entity.value || 'ccis').toLowerCase().trim())
const orgLogoSrc = computed(() => {
  const ext = orgSlug.value === 'cofes' ? 'jpg' : 'png'
  return `/assets/orgs/${orgSlug.value}.${ext}`
})
watch(orgSlug, () => {
  bannerLogoError.value = false
})

// Orders logic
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
const productFilter = ref<'all' | 'active' | 'out' | 'archived'>('all')
const archivedIds = ref<string[]>([])

const visibleOrders = computed(() => activeOrders.value.filter((item) => item.status === orderFilter.value))
const countOf = (status: OrderStatus) => activeOrders.value.filter((item) => item.status === status).length
const productOf = (order: Order) => products.value.find((item) => item.id === order.productId)
const receiptProduct = computed(() => (receiptOrder.value ? productOf(receiptOrder.value) : undefined))

// Expand multi-color products into individual color rows
interface ProductCatalogRow {
  rowKey: string
  product: Product
  color?: string
  displayName: string
  stock: number
  previewProduct: Product
}

const colorStockOf = (product: Product, color?: string): number => {
  if (!color || !product.stock) return totalStock(product)
  const prefix = `${color}|`
  const matchingKeys = Object.keys(product.stock).filter((k) => k.startsWith(prefix))
  if (!matchingKeys.length) return totalStock(product)
  return matchingKeys.reduce((sum, k) => sum + (Number(product.stock[k]) || 0), 0)
}

const expandedProductRows = computed<ProductCatalogRow[]>(() => {
  const rows: ProductCatalogRow[] = []
  for (const product of entityProducts.value) {
    const colors = product.colors && product.colors.length > 1 ? product.colors : []
    if (colors.length > 1) {
      for (const color of colors) {
        const colorImg = (product as Product & { imageByColor?: Record<string, string> }).imageByColor?.[color]
        rows.push({
          rowKey: `${product.id}-${color}`,
          product,
          color,
          displayName: product.year ? `${product.name} (${product.year}) · ${color}` : `${product.name} · ${color}`,
          stock: colorStockOf(product, color),
          previewProduct: colorImg
            ? ({
                ...product,
                colors: [color],
                image: colorImg,
                images: [colorImg],
                imageByColor: { [color]: colorImg },
              } as Product)
            : ({ ...product, colors: [color] } as Product),
        })
      }
    } else {
      rows.push({
        rowKey: product.id,
        product,
        color: product.colors?.[0],
        displayName: product.name,
        stock: totalStock(product),
        previewProduct: product,
      })
    }
  }
  return rows
})

// Filtered rows for the Products Management table
const filteredProducts = computed(() => {
  const q = searchQuery.value.trim().toLowerCase()
  return expandedProductRows.value.filter((row) => {
    const isArchived = archivedIds.value.includes(row.product.id)

    if (productFilter.value === 'archived' && !isArchived) return false
    if (productFilter.value !== 'archived' && isArchived) return false
    if (productFilter.value === 'active' && row.stock <= 0) return false
    if (productFilter.value === 'out' && row.stock > 0) return false

    if (!q) return true
    return (
      row.displayName.toLowerCase().includes(q) ||
      row.product.type.toLowerCase().includes(q) ||
      row.product.description.toLowerCase().includes(q)
    )
  })
})

// Consistent college/organization banner across all officer tabs
const heroCopy = computed(() => ({
  title: `Officer Dashboard · ${entity.value}`,
  subtitle: entityInfo.value?.name || 'College of Computing and Information Sciences',
}))

const stats = computed(() => {
  if (tab.value === 'products' || tab.value === 'inventory') {
    const activeRows = expandedProductRows.value.filter((r) => !archivedIds.value.includes(r.product.id))
    return [
      { label: 'Total Products', value: activeRows.length, icon: Box, tone: 'green' },
      { label: 'In Stock', value: activeRows.filter((r) => r.stock > 5).length, icon: ShoppingBag, tone: 'green' },
      {
        label: 'Low Stock',
        value: activeRows.filter((r) => r.stock > 0 && r.stock <= 5).length,
        icon: CircleAlert,
        tone: 'amber',
      },
      { label: 'Out of Stock', value: activeRows.filter((r) => r.stock === 0).length, icon: Package, tone: 'green' },
    ]
  }
  return [
    { label: 'Pending approvals', value: countOf('Pending Verification'), icon: Clock, tone: 'amber' },
    { label: 'Ready for pickup', value: countOf('Ready for Pickup'), icon: ShoppingBag, tone: 'green' },
    {
      label: 'Low stock items',
      value: entityProducts.value.filter((item) => totalStock(item) > 0 && totalStock(item) <= 5).length,
      icon: CircleAlert,
      tone: 'amber',
    },
    { label: 'Sold-out items', value: entityProducts.value.filter((item) => totalStock(item) === 0).length, icon: Package, tone: 'green' },
  ]
})

const generateClaimCode = () => Math.random().toString(36).slice(2, 10).toUpperCase()

const updateStatus = async (id: string, status: OrderStatus) => {
  if (busy.value) return
  if (useMock) {
    orders.value = orders.value.map((order) =>
      order.id === id
        ? { ...order, status, claimCode: status === 'Pending Verification' ? undefined : order.claimCode || order.id }
        : order,
    )
    receiptOrder.value = null
    toast(status === 'Ready for Pickup' ? 'Order approved. Claim code generated.' : 'Order marked as claimed.')
    return
  }

  const target = orders.value.find((o) => o.id === id) as (Order & { apiId?: number }) | undefined
  if (!target?.apiId) return
  busy.value = true
  try {
    if (status === 'Ready for Pickup') {
      await updateOrderStatus(target.apiId, 'READY_FOR_PICKUP', {
        claim_code: target.claimCode || generateClaimCode(),
      })
      toast('Order approved. Claim code generated.')
    } else if (status === 'Claimed') {
      // the student shows this code at pickup; the server checks it
      const code = window.prompt('Enter the claim code shown by the student')?.trim()
      if (!code) return
      await updateOrderStatus(target.apiId, 'CLAIMED', { claim_code: code })
      toast('Order marked as claimed.')
    }
    receiptOrder.value = null
  } catch (err) {
    toast(apiError(err, 'Could not update order status.'))
  } finally {
    busy.value = false
  }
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
watch([selected, orderFilter, tab], () => { confirming.value = false })
watch([orderFilter, entity], () => { selected.value = [] })

const approveSelected = async () => {
  const targets = selectedOrders.value as (Order & { apiId?: number })[]
  if (!targets.length || busy.value) return

  if (useMock) {
    const ids = targets.map((o) => o.id)
    orders.value = orders.value.map((o) =>
      ids.includes(o.id) ? { ...o, status: 'Ready for Pickup' as const, claimCode: o.claimCode || o.id } : o,
    )
    selected.value = []
    toast(`${ids.length} ${ids.length === 1 ? 'order' : 'orders'} approved. Claim codes generated.`)
    return
  }

  busy.value = true
  try {
    await Promise.all(
      targets
        .filter((o) => o.apiId)
        .map((o) =>
          updateOrderStatus(o.apiId!, 'READY_FOR_PICKUP', {
            claim_code: o.claimCode || generateClaimCode(),
          }),
        ),
    )
    selected.value = []
    toast(`${targets.length} ${targets.length === 1 ? 'order' : 'orders'} approved. Claim codes generated.`)
  } catch (err) {
    toast(apiError(err, 'Could not approve all selected orders.'))
  } finally {
    busy.value = false
  }
}

const openAddProduct = () => {
  const template = entityProducts.value[0]
  editing.value = {
    id: `PRD-${Date.now()}`,
    entity: entity.value,
    name: '',
    type: 'SHIRT',
    price: 250,
    description: '',
    colors: template?.colors ?? ['White'],
    sizes: template?.sizes ?? ['XS', 'S', 'M', 'L', 'XL'],
    stock: { XS: 10, S: 10, M: 10, L: 10, XL: 10 },
    specs: { material: 'Cotton', fit: 'Regular', print: 'Sublimation', care: 'Machine wash cold' },
  }
}

const saveProduct = (updated: Product) => {
  const exists = products.value.some((item) => item.id === updated.id)
  if (exists) {
    products.value = products.value.map((item) => (item.id === updated.id ? updated : item))
    toast('Product changes are live in the student catalog.')
  } else {
    products.value = [updated, ...products.value]
    toast('New product added to the catalog.')
  }
  editing.value = null
}

const archiveProduct = (product: Product) => {
  if (archivedIds.value.includes(product.id)) {
    archivedIds.value = archivedIds.value.filter((id) => id !== product.id)
    toast(`${product.name} restored to active products.`)
  } else {
    archivedIds.value = [...archivedIds.value, product.id]
    toast(`${product.name} moved to Archived.`)
  }
}

const categoryBadgeClass = (type: string) => {
  const normalized = type.toLowerCase()
  if (normalized.includes('apparel') || normalized.includes('shirt')) return 'badge-apparel'
  return 'badge-accessory'
}
</script>

<template>
  <main class="officer-workspace">
    <!-- Hero Banner with College Logo & Right-Aligned CSU Library Photo -->
    <section class="management-banner">
      <div class="banner-photo-right" />
      <div class="banner-overlay" />
      <div class="banner-content">
        <div class="banner-icon-box">
          <img
            v-if="!bannerLogoError"
            :src="orgLogoSrc"
            :alt="`${entity} logo`"
            class="banner-org-logo"
            @error="bannerLogoError = true"
          />
          <ShieldCheck v-else :size="26" />
        </div>
        <div>
          <h1>{{ heroCopy.title }}</h1>
          <p>{{ heroCopy.subtitle }}</p>
        </div>
      </div>
    </section>

    <!-- 4 Summary Stat Cards -->
    <section class="summary-cards-grid">
      <article v-for="stat in stats" :key="stat.label" class="summary-card">
        <div class="stat-icon-ring" :class="stat.tone">
          <component :is="stat.icon" :size="24" />
        </div>
        <div class="stat-text">
          <strong>{{ stat.value }}</strong>
          <span>{{ stat.label }}</span>
        </div>
      </article>
    </section>

    <!-- PRODUCTS MANAGEMENT TAB -->
    <section v-if="tab === 'products'" class="products-section">
      <div class="products-toolbar">
        <div class="filter-pills">
          <button
            type="button"
            class="filter-pill"
            :class="{ active: productFilter === 'all' }"
            @click="productFilter = 'all'"
          >
            <LayoutGrid :size="16" />
            <span>All Products</span>
          </button>
          <button
            type="button"
            class="filter-pill"
            :class="{ active: productFilter === 'active' }"
            @click="productFilter = 'active'"
          >
            <CheckCircle2 :size="16" />
            <span>Active</span>
          </button>
          <button
            type="button"
            class="filter-pill"
            :class="{ active: productFilter === 'out' }"
            @click="productFilter = 'out'"
          >
            <XCircle :size="16" />
            <span>Out of Stock</span>
          </button>
          <button
            type="button"
            class="filter-pill"
            :class="{ active: productFilter === 'archived' }"
            @click="productFilter = 'archived'"
          >
            <Archive :size="16" />
            <span>Archived</span>
          </button>
        </div>

        <button type="button" class="add-product-btn" @click="openAddProduct">
          <Plus :size="18" />
          <span>Add Product</span>
        </button>
      </div>

      <div class="table-card">
        <table class="products-table">
          <thead>
            <tr>
              <th>Product</th>
              <th>Category</th>
              <th>Stock</th>
              <th>Status</th>
              <th class="actions-col">Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="row in filteredProducts" :key="row.rowKey">
              <td>
                <div class="product-cell">
                  <div class="product-thumb">
                    <CommonProductArt :product="row.previewProduct" small />
                  </div>
                  <div>
                    <div class="product-title">{{ row.displayName }}</div>
                    <div class="product-sub">{{ row.product.description }}</div>
                  </div>
                </div>
              </td>
              <td>
                <span class="category-badge" :class="categoryBadgeClass(row.product.type)">
                  {{ row.product.type }}
                </span>
              </td>
              <td class="stock-cell">{{ row.stock }}</td>
              <td>
                <span
                  class="status-pill"
                  :class="row.stock > 0 ? 'status-active' : 'status-out'"
                >
                  <i class="status-dot" />
                  {{ row.stock > 0 ? 'Active' : 'Out of Stock' }}
                </span>
              </td>
              <td class="actions-col">
                <div class="action-buttons">
                  <button
                    type="button"
                    class="icon-action-btn edit-highlight"
                    title="Edit product"
                    @click="editing = row.product"
                  >
                    <Edit3 :size="16" />
                  </button>
                  <button
                    type="button"
                    class="icon-action-btn danger"
                    :title="archivedIds.includes(row.product.id) ? 'Restore product' : 'Archive product'"
                    @click="archiveProduct(row.product)"
                  >
                    <Trash2 :size="16" />
                  </button>
                </div>
              </td>
            </tr>
            <tr v-if="!filteredProducts.length">
              <td colspan="5" class="empty-row">No products match this filter.</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <!-- ORDERS TAB -->
    <section v-if="tab === 'orders'" class="dash-panel">
      <div class="panel-heading">
        <div>
          <h2>Pre-orders</h2>
          <p>Verify payments and move approved orders to pickup.</p>
        </div>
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
        <button
          v-for="status in orderStatuses"
          :key="status"
          :class="{ active: orderFilter === status }"
          @click="orderFilter = status"
        >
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
          <CommonButton :disabled="busy" @click="approveSelected">Yes, approve</CommonButton>
        </template>
        <template v-else-if="selectedOrders.length">
          <span class="bulk-note">{{ selectedOrders.length }} selected</span>
          <CommonButton :disabled="busy" @click="confirming = true">Approve selected ({{ selectedOrders.length }})</CommonButton>
        </template>
      </div>
      <div class="officer-orders">
        <p v-if="loading && !visibleOrders.length" class="empty-row">Loading orders...</p>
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
          <div>
            <b>{{ productOf(order)?.name }}</b>
            <p>{{ order.color }} · {{ order.size }}</p>
          </div>
          <div>
            <b>{{ peso(order.amount) }}</b>
            <p>{{ order.method }} · {{ order.reference }}</p>
          </div>
          <div>
            <b>{{ order.date.split('·')[0] }}</b>
            <p>{{ order.date.split('·')[1] }}</p>
          </div>
          <div class="row-actions">
            <CommonButton variant="ghost" @click="receiptOrder = order"><Eye :size="16" /> View receipt</CommonButton>
            <CommonButton
              v-if="order.status === 'Pending Verification'"
              :disabled="busy"
              @click="updateStatus(order.id, 'Ready for Pickup')"
            >
              Approve order
            </CommonButton>
            <CommonButton
              v-if="order.status === 'Ready for Pickup'"
              :disabled="busy"
              @click="updateStatus(order.id, 'Claimed')"
            >
              Mark as claimed
            </CommonButton>
            <CommonStatusBadge v-if="order.status === 'Claimed'" status="Claimed" />
          </div>
        </article>
      </div>
    </section>

    <OfficerInventoryPanel v-if="tab === 'inventory'" :products="entityProducts" />

    <OfficerFeedbackPanel v-if="tab === 'feedback'" :products="entityProducts" />

    <OfficerReceiptModal
      v-if="receiptOrder && receiptProduct"
      :order="receiptOrder"
      :product="receiptProduct"
      @close="receiptOrder = null"
      @approve="approveReceipt"
    />
    <OfficerEditProductDrawer v-if="editing" :product="editing" @close="editing = null" @save="saveProduct" />
  </main>
</template>

<style scoped>
.officer-workspace {
  padding: 24px 28px 48px;
  max-width: 1320px;
  width: 100%;
  margin: 0 auto;
}

.management-banner {
  position: relative;
  border-radius: 18px;
  overflow: hidden;
  background: #0b4424;
  min-height: 116px;
  display: flex;
  align-items: center;
  padding: 22px 28px;
  margin-bottom: 22px;
  box-shadow: 0 8px 20px rgba(11, 59, 30, 0.12);
}

.banner-photo-right {
  position: absolute;
  top: 0;
  right: 0;
  bottom: 0;
  width: 44%;
  background-image: url('/assets/building/csu-lib.png');
  background-size: cover;
  background-position: center 42%;
  opacity: 0.55;
}

.banner-overlay {
  position: absolute;
  inset: 0;
  background: linear-gradient(
    90deg,
    #0b4424 0%,
    #0b4424 54%,
    rgba(11, 68, 36, 0.72) 72%,
    rgba(11, 68, 36, 0.22) 100%
  );
}

.banner-content {
  position: relative;
  z-index: 1;
  display: flex;
  align-items: center;
  gap: 16px;
  color: #ffffff;
}

.banner-icon-box {
  width: 56px;
  height: 56px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.14);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.banner-org-logo {
  width: 44px;
  height: 44px;
  border-radius: 50%;
  object-fit: cover;
  background: #ffffff;
  padding: 2px;
}

.banner-content h1 {
  margin: 0 0 4px;
  font-size: 24px;
  font-weight: 700;
  letter-spacing: -0.01em;
}

.banner-content p {
  margin: 0;
  font-size: 14px;
  color: rgba(255, 255, 255, 0.86);
}

.summary-cards-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 16px;
  margin-bottom: 22px;
}

.summary-card {
  background: #ffffff;
  border: 1px solid #e6ece8;
  border-radius: 16px;
  padding: 18px 20px;
  display: flex;
  align-items: center;
  gap: 16px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.03);
}

.stat-icon-ring {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.stat-icon-ring.green {
  background: #eaf4ee;
  color: #0d5c2f;
}

.stat-icon-ring.amber {
  background: #fef6e0;
  color: #d98a00;
}

.stat-text {
  display: flex;
  flex-direction: column;
}

.stat-text strong {
  font-size: 26px;
  line-height: 1.15;
  font-weight: 700;
  color: #162b1f;
}

.stat-text span {
  font-size: 13px;
  color: #5c6e64;
  margin-top: 2px;
}

.products-toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 16px;
}

.filter-pills {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
}

.filter-pill {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 9px 16px;
  border-radius: 999px;
  border: 1px solid #dde5e0;
  background: #ffffff;
  color: #24382d;
  font-size: 13.5px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.15s ease;
}

.filter-pill:hover {
  border-color: #0d4a27;
}

.filter-pill.active {
  background: #0d4a27;
  border-color: #0d4a27;
  color: #ffffff;
}

.add-product-btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  background: #0d4a27;
  color: #ffffff;
  border: 0;
  border-radius: 999px;
  padding: 10px 20px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
}

.add-product-btn:hover {
  background: #09381d;
}

.table-card {
  background: #ffffff;
  border: 1px solid #e6ece8;
  border-radius: 16px;
  overflow-x: auto;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.03);
}

.products-table {
  width: 100%;
  border-collapse: collapse;
  text-align: left;
}

.products-table th {
  padding: 14px 20px;
  font-size: 13px;
  font-weight: 600;
  color: #5c6e64;
  background: #f9fbfa;
  border-bottom: 1px solid #e6ece8;
}

.products-table td {
  padding: 14px 20px;
  border-bottom: 1px solid #eff3f1;
  vertical-align: middle;
}

.products-table tr:last-child td {
  border-bottom: 0;
}

.product-cell {
  display: flex;
  align-items: center;
  gap: 14px;
}

.product-thumb {
  width: 46px;
  height: 46px;
  border-radius: 10px;
  background: #f4f6f5;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.product-title {
  font-size: 14.5px;
  font-weight: 700;
  color: #162b1f;
}

.product-sub {
  font-size: 12.5px;
  color: #6a7c72;
}

.category-badge {
  display: inline-block;
  padding: 4px 12px;
  border-radius: 999px;
  font-size: 12.5px;
  font-weight: 600;
}

.badge-apparel {
  background: #e3f3ea;
  color: #0d6832;
}

.badge-accessory {
  background: #ede9fe;
  color: #5b21b6;
}

.stock-cell {
  font-size: 14.5px;
  font-weight: 700;
  color: #162b1f;
}

.status-pill {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 5px 12px;
  border-radius: 999px;
  font-size: 12.5px;
  font-weight: 600;
}

.status-active {
  background: #e6f6ec;
  color: #0d6832;
}

.status-out {
  background: #fee2e2;
  color: #b91c1c;
}

.status-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: currentColor;
}

.actions-col {
  text-align: right;
}

.action-buttons {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}

.icon-action-btn {
  width: 34px;
  height: 34px;
  border-radius: 9px;
  border: 1px solid #dfe6e2;
  background: #ffffff;
  color: #24382d;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}

.icon-action-btn:hover {
  background: #f4f7f5;
}

.icon-action-btn.edit-highlight:hover {
  border-color: #d4b106;
  background: #fefce8;
}

.icon-action-btn.danger {
  color: #dc2626;
}

.icon-action-btn.danger:hover {
  background: #fef2f2;
  border-color: #fecaca;
}

.empty-row {
  text-align: center;
  color: #6a7c72;
  padding: 32px;
}

.refunds {
  margin-bottom: 20px;
  padding: 16px;
  border: 1px solid #f4c430;
  border-radius: 12px;
}
.refund-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
  padding-top: 12px;
}
.refund-row > div {
  margin-right: auto;
}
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

@media (max-width: 1024px) {
  .summary-cards-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 768px) {
  .banner-photo-right {
    width: 100%;
    opacity: 0.25;
  }
  .banner-overlay {
    background: linear-gradient(90deg, #0b4424 0%, rgba(11, 68, 36, 0.85) 100%);
  }
}

@media (max-width: 640px) {
  .officer-workspace {
    padding: 16px;
  }
  .summary-cards-grid {
    grid-template-columns: 1fr;
  }
}
</style>