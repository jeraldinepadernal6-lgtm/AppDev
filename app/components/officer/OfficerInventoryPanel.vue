<script setup lang="ts">
import { Check, ChevronDown, Minus, Plus } from '@lucide/vue'
import { totalStock } from '~/utils/constants'
import type { Product } from '~/utils/constants'
import { apiError } from '~/utils/apiMappers'

/** Officer stock editor. Displays compact product rows that expand on click, grouped by color then size. */
const props = defineProps<{ products: Product[] }>()

const { products: allProducts, useMock, saveVariantStock, toast } = useStore()
const searchQuery = useState<string>('officer-search', () => '')
const expandedIds = ref<string[]>([])
const baselineStock = ref<Record<string, Record<string, number>>>({})
const savingIds = ref<Record<string, boolean>>({})

const captureBaseline = (product: Product) => {
  if (!baselineStock.value[product.id]) {
    baselineStock.value[product.id] = { ...product.stock }
  }
}

const hasChanges = (product: Product) => {
  const base = baselineStock.value[product.id]
  if (!base) return false
  return Object.keys(product.stock || {}).some((key) => Number(product.stock[key]) !== Number(base[key]))
}

const filteredProducts = computed(() => {
  const q = searchQuery.value.trim().toLowerCase()
  if (!q) return props.products
  return props.products.filter(
    (p) => p.name.toLowerCase().includes(q) || p.type.toLowerCase().includes(q),
  )
})

const isExpanded = (id: string) => expandedIds.value.includes(id)

const toggleExpand = (id: string) => {
  if (isExpanded(id)) {
    expandedIds.value = expandedIds.value.filter((item) => item !== id)
  } else {
    const product = props.products.find((p) => p.id === id)
    if (product) captureBaseline(product)
    expandedIds.value = [...expandedIds.value, id]
  }
}

const variantCountOf = (product: Product) => Object.keys(product.stock || {}).length

interface VariantItem {
  key: string
  sizeLabel: string
  value: number
}

interface ColorGroup {
  color: string | null
  total: number
  items: VariantItem[]
}

const groupedStock = (product: Product): ColorGroup[] => {
  const entries = Object.entries(product.stock || {})
  const groupsMap = new Map<string | null, VariantItem[]>()

  for (const [key, rawVal] of entries) {
    const value = Number(rawVal) || 0
    if (key.includes('|')) {
      const [color, size] = key.split('|')
      const colorName = color || 'Standard'
      if (!groupsMap.has(colorName)) groupsMap.set(colorName, [])
      groupsMap.get(colorName)!.push({ key, sizeLabel: size || key, value })
    } else {
      if (!groupsMap.has(null)) groupsMap.set(null, [])
      groupsMap.get(null)!.push({ key, sizeLabel: key, value })
    }
  }

  return Array.from(groupsMap.entries()).map(([color, items]) => ({
    color,
    total: items.reduce((sum, item) => sum + item.value, 0),
    items,
  }))
}

const colorDotStyle = (colorName: string) => {
  const lower = colorName.toLowerCase()
  if (lower.includes('white')) return { background: '#ffffff', border: '1.5px solid #cbd5d0' }
  if (lower.includes('black')) return { background: '#18181b' }
  if (lower.includes('green')) return { background: '#0d6832' }
  if (lower.includes('gold') || lower.includes('yellow')) return { background: '#eab308' }
  if (lower.includes('blue') || lower.includes('navy')) return { background: '#1d4ed8' }
  if (lower.includes('red') || lower.includes('maroon')) return { background: '#dc2626' }
  return { background: '#0d4a27' }
}

// whole numbers only, never below zero, never NaN
const clamp = (value: number) => (Number.isFinite(value) ? Math.max(0, Math.floor(value)) : 0)

const persistStock = async (product: Product) => {
  if (useMock) return
  const base = baselineStock.value[product.id] ?? {}
  const variantIds = (product as Product & { variantIds?: Record<string, number> }).variantIds ?? {}

  const items = Object.entries(product.stock || {})
    .filter(([key, val]) => variantIds[key] && Number(val) !== Number(base[key]))
    .map(([key, val]) => ({
      variant_id: variantIds[key]!,
      stock_quantity: clamp(Number(val)),
      expected_stock_quantity: clamp(Number(base[key] ?? val)),
    }))

  if (!items.length) return

  savingIds.value[product.id] = true
  try {
    await saveVariantStock(product.id, items)
    const refreshed = allProducts.value.find((p) => p.id === product.id)
    baselineStock.value[product.id] = { ...(refreshed?.stock ?? product.stock) }
    toast(`Stock updated for ${product.name}.`)
  } catch (err) {
    toast(apiError(err, 'Could not save stock changes.'))
  } finally {
    savingIds.value[product.id] = false
  }
}

const update = (id: string, key: string, value: number) => {
  const target = allProducts.value.find((p) => p.id === id)
  if (target) captureBaseline(target)
  allProducts.value = allProducts.value.map((product) =>
    product.id === id ? { ...product, stock: { ...product.stock, [key]: clamp(value) } } : product,
  )
}

const toggleSoldOut = async (product: Product, event: Event) => {
  captureBaseline(product)
  const input = event.target as HTMLInputElement
  const amount = input.checked ? 0 : clamp(Number(window.prompt('Restock each variant with how many items?', '5') ?? 0))
  allProducts.value = allProducts.value.map((item) =>
    item.id === product.id
      ? { ...item, stock: Object.fromEntries(Object.keys(item.stock).map((key) => [key, amount])) }
      : item,
  )
  const updated = allProducts.value.find((item) => item.id === product.id)
  input.checked = updated ? totalStock(updated) === 0 : input.checked
  if (updated) await persistStock(updated)
}

const onType = (id: string, key: string, event: Event) =>
  update(id, key, Number((event.target as HTMLInputElement).value))
</script>

<template>
  <section class="inventory-section">
    <div class="inventory-header">
      <div>
        <h2>Inventory</h2>
        <p>Click any product to expand and adjust stock by color and size.</p>
      </div>
    </div>

    <div class="inventory-accordion-list">
      <article
        v-for="product in filteredProducts"
        :key="product.id"
        class="inv-row-card"
        :class="{ expanded: isExpanded(product.id) }"
      >
        <!-- Clickable Summary Header -->
        <div
          class="inv-row-header"
          role="button"
          tabindex="0"
          :aria-expanded="isExpanded(product.id)"
          @click="toggleExpand(product.id)"
          @keydown.enter.prevent="toggleExpand(product.id)"
          @keydown.space.prevent="toggleExpand(product.id)"
        >
          <div class="inv-thumb">
            <CommonProductArt :product="product" small />
          </div>

          <div class="inv-info">
            <div class="inv-title-line">
              <h3>{{ product.year ? `${product.name} (${product.year})` : product.name }}</h3>
              <span class="variant-count-pill">
                {{ variantCountOf(product) }} {{ variantCountOf(product) === 1 ? 'variant' : 'variants' }}
              </span>
              <CommonStatusBadge v-if="totalStock(product) === 0" status="Sold out" />
              <CommonStatusBadge v-else-if="totalStock(product) <= 5" status="Low stock" />
            </div>
            <p class="inv-units">{{ totalStock(product) }} total units in stock</p>
          </div>

          <div class="inv-header-controls" @click.stop>
            <label class="soldout-toggle">
              <span class="soldout-text">Sold out</span>
              <input
                type="checkbox"
                class="soldout-checkbox"
                :checked="totalStock(product) === 0"
                :disabled="savingIds[product.id]"
                @change="toggleSoldOut(product, $event)"
              />
              <span class="soldout-slider" />
            </label>
          </div>

          <span class="expand-chevron" :class="{ rotated: isExpanded(product.id) }">
            <ChevronDown :size="18" />
          </span>
        </div>

        <!-- Expandable Stock Stepper Drawer (Color First -> Sizes) -->
        <div v-if="isExpanded(product.id)" class="inv-row-body">
          <div class="color-groups-stack">
            <div v-for="(group, idx) in groupedStock(product)" :key="group.color ?? idx" class="color-group-block">
              <!-- Color Header Row (shown when variants have colors like White / Black) -->
              <div v-if="group.color" class="color-group-header">
                <span class="color-swatch" :style="colorDotStyle(group.color)" />
                <span class="color-title">{{ group.color }}</span>
                <span class="color-subtotal">{{ group.total }} pcs</span>
              </div>

              <!-- Size Steppers for this Color -->
              <div class="inv-variants">
                <div v-for="item in group.items" :key="item.key" class="variant-pill">
                  <span class="variant-name">{{ item.sizeLabel }}</span>
                  <div class="stepper-box">
                    <button
                      type="button"
                      class="step-btn"
                      :aria-label="'Decrease stock for ' + item.key.replace('|', ' ')"
                      @click="update(product.id, item.key, item.value - 1)"
                    >
                      <Minus :size="13" />
                    </button>
                    <input
                      type="number"
                      min="0"
                      class="step-input"
                      :value="item.value"
                      @input="onType(product.id, item.key, $event)"
                    />
                    <button
                      type="button"
                      class="step-btn"
                      :aria-label="'Increase stock for ' + item.key.replace('|', ' ')"
                      @click="update(product.id, item.key, item.value + 1)"
                    >
                      <Plus :size="13" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div v-if="!useMock && hasChanges(product)" class="save-stock-bar">
            <CommonButton :disabled="savingIds[product.id]" @click="persistStock(product)">
              <Check :size="16" /> {{ savingIds[product.id] ? 'Saving...' : 'Save stock changes' }}
            </CommonButton>
          </div>
        </div>
      </article>

      <p v-if="!filteredProducts.length" class="empty-inv">No products match your search.</p>
    </div>
  </section>
</template>

<style scoped>
.inventory-section {
  background: #ffffff;
  border: 1px solid #e6ece8;
  border-radius: 18px;
  padding: 20px 22px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.03);
}

.inventory-header {
  margin-bottom: 16px;
}

.inventory-header h2 {
  margin: 0 0 2px;
  font-size: 18px;
  font-weight: 700;
  color: #162b1f;
}

.inventory-header p {
  margin: 0;
  font-size: 13px;
  color: #5c6e64;
}

.inventory-accordion-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.inv-row-card {
  border: 1px solid #e4ebe7;
  border-radius: 14px;
  background: #ffffff;
  overflow: hidden;
  transition: border-color 0.15s ease, box-shadow 0.15s ease;
}

.inv-row-card:hover,
.inv-row-card.expanded {
  border-color: #c5d6cc;
  box-shadow: 0 4px 12px rgba(13, 74, 39, 0.05);
}

.inv-row-header {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 12px 16px;
  cursor: pointer;
  user-select: none;
}

.inv-row-header:hover {
  background: #f9fbfa;
}

.inv-thumb {
  width: 44px;
  height: 44px;
  border-radius: 10px;
  background: #f1f5f3;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.inv-info {
  flex: 1;
  min-width: 0;
}

.inv-title-line {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
}

.inv-info h3 {
  margin: 0;
  font-size: 15px;
  font-weight: 700;
  color: #162b1f;
}

.variant-count-pill {
  background: #eef4f0;
  color: #0d5c2f;
  font-size: 11.5px;
  font-weight: 600;
  padding: 2px 9px;
  border-radius: 999px;
}

.inv-units {
  margin: 2px 0 0;
  font-size: 12.5px;
  color: #5c6e64;
}

.inv-header-controls {
  display: flex;
  align-items: center;
}

.soldout-toggle {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  position: relative;
}

.soldout-text {
  font-size: 12.5px;
  font-weight: 600;
  color: #42544a;
}

.soldout-checkbox {
  position: absolute;
  opacity: 0;
  width: 0;
  height: 0;
  pointer-events: none;
}

.soldout-slider {
  position: relative;
  display: inline-block;
  width: 38px;
  height: 22px;
  border-radius: 999px;
  background: #cbd5d0;
  transition: background 0.18s ease;
}

.soldout-slider::after {
  content: '';
  position: absolute;
  top: 2px;
  left: 2px;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  background: #ffffff;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.25);
  transition: transform 0.18s ease;
}

.soldout-checkbox:checked + .soldout-slider {
  background: #dc2626;
}

.soldout-checkbox:checked + .soldout-slider::after {
  transform: translateX(16px);
}

.expand-chevron {
  color: #5c6e64;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition: transform 0.18s ease;
  margin-left: 4px;
}

.expand-chevron.rotated {
  transform: rotate(180deg);
  color: #0d4a27;
}

.inv-row-body {
  padding: 14px 16px 16px;
  background: #f8fbf9;
  border-top: 1px solid #e8efeb;
}

.color-groups-stack {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.color-group-block {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.color-group-block + .color-group-block {
  padding-top: 12px;
  border-top: 1px dashed #dce5e0;
}

.color-group-header {
  display: flex;
  align-items: center;
  gap: 8px;
}

.color-swatch {
  width: 13px;
  height: 13px;
  border-radius: 50%;
  flex-shrink: 0;
}

.color-title {
  font-size: 13.5px;
  font-weight: 700;
  color: #162b1f;
}

.color-subtotal {
  font-size: 12px;
  font-weight: 600;
  color: #5c6e64;
  background: #eaf1ed;
  padding: 1px 8px;
  border-radius: 999px;
}

.inv-variants {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.variant-pill {
  display: inline-flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  background: #ffffff;
  border: 1px solid #dce5e0;
  border-radius: 10px;
  padding: 5px 8px 5px 12px;
}

.variant-name {
  font-size: 13px;
  font-weight: 700;
  color: #24382d;
  min-width: 24px;
  white-space: nowrap;
}

.stepper-box {
  display: inline-flex;
  align-items: center;
  border: 1px solid #d5dfd9;
  border-radius: 7px;
  overflow: hidden;
  background: #f9fbfa;
}

.step-btn {
  width: 26px;
  height: 26px;
  border: 0;
  background: transparent;
  color: #162b1f;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}

.step-btn:hover {
  background: #e8efeb;
}

.step-input {
  width: 44px;
  height: 26px;
  border: 0;
  border-left: 1px solid #d5dfd9;
  border-right: 1px solid #d5dfd9;
  background: #ffffff;
  text-align: center;
  font-size: 13px;
  font-weight: 700;
  color: #162b1f;
  -moz-appearance: textfield;
}

.step-input::-webkit-outer-spin-button,
.step-input::-webkit-inner-spin-button {
  -webkit-appearance: none;
  margin: 0;
}

.save-stock-bar {
  display: flex;
  justify-content: flex-end;
  margin-top: 14px;
  padding-top: 12px;
  border-top: 1px solid #e2ebe6;
}

.empty-inv {
  text-align: center;
  color: #6a7c72;
  padding: 24px 0;
  margin: 0;
}
</style>