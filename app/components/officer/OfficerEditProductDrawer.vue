<script setup lang="ts">
import { ArrowRight, CircleAlert, Edit3, X } from '@lucide/vue'
import { totalStock } from '~/utils/constants'
import type { Product } from '~/utils/constants'
import type { OfficerTab } from '~/types'

/** Centered Product Editor Modal. Directs multi-variant stock edits to Inventory so size counts stay clean. */
const props = defineProps<{ product: Product }>()
const emit = defineEmits<{ close: []; save: [product: Product] }>()

const { officerTab: tab } = useStore()
const activeSection = useState<OfficerTab | 'dashboard'>('officer-nav-section', () => 'products')

const draft = reactive<Product>({
  ...props.product,
  specs: { ...props.product.specs },
  stock: props.product.stock ? { ...props.product.stock } : {},
})

const stockKeys = computed(() => Object.keys(props.product.stock || {}))
const hasMultipleVariants = computed(
  () => stockKeys.value.length > 1 || (props.product.sizes && props.product.sizes.length > 1),
)

const singleStockQty = ref<number>(totalStock(props.product))
const currentTotalStock = computed(() =>
  hasMultipleVariants.value ? totalStock(props.product) : Math.max(0, Number(singleStockQty.value) || 0),
)

const isActive = ref<boolean>(totalStock(props.product) > 0)
const error = ref('')

const categoryOptions = ['SHIRT', 'ONE', 'Apparel', 'Accessories', 'Stationery', 'Drinkware']

const goToInventory = () => {
  emit('close')
  activeSection.value = 'inventory'
  tab.value = 'inventory'
}

const onKey = (event: KeyboardEvent) => {
  if (event.key === 'Escape') emit('close')
}
onMounted(() => window.addEventListener('keydown', onKey))
onBeforeUnmount(() => window.removeEventListener('keydown', onKey))

const submit = () => {
  if (!draft.name.trim() || !Number.isFinite(draft.price) || draft.price <= 0) {
    error.value = 'Product name and a valid price are required.'
    return
  }

  let updatedStock: Record<string, number> = { ...(props.product.stock || {}) }

  if (!isActive.value) {
    // Zero out stock when toggled to Out of Stock
    const keys = Object.keys(updatedStock)
    if (keys.length) {
      keys.forEach((k) => {
        updatedStock[k] = 0
      })
    } else {
      updatedStock = { ONE: 0 }
    }
  } else if (!hasMultipleVariants.value) {
    // Single-variant item: apply the edited Stock Quantity
    const key = stockKeys.value[0] || 'ONE'
    updatedStock = { [key]: Math.max(0, Math.floor(Number(singleStockQty.value) || 0)) }
  }

  emit('save', {
    ...draft,
    description: draft.description.trim() || draft.name.trim(),
    specs: { ...draft.specs },
    stock: updatedStock,
  })
}
</script>

<template>
  <div class="modal-backdrop" @mousedown="emit('close')">
    <div class="edit-modal-card" role="dialog" aria-modal="true" aria-label="Edit Product" @mousedown.stop>
      <!-- Modal Header -->
      <div class="modal-header">
        <div class="modal-title-group">
          <Edit3 :size="20" class="title-icon" />
          <h2>Edit Product</h2>
        </div>
        <button type="button" class="close-btn" aria-label="Close" @click="emit('close')">
          <X :size="20" />
        </button>
      </div>

      <div v-if="error" class="error-banner">
        <CircleAlert :size="16" />
        <span>{{ error }}</span>
      </div>

      <!-- Modal 3-Column Body -->
      <div class="modal-body-grid">
        <!-- Column 1: Product Preview Card -->
        <div class="preview-box">
          <CommonProductArt :product="draft" />
        </div>

        <!-- Column 2: Product Name, Category, Description -->
        <div class="form-col">
          <label class="field-group">
            <span class="field-label">Product Name <span class="req">*</span></span>
            <input v-model="draft.name" type="text" class="field-input" placeholder="e.g. CCIS T-Shirt" />
          </label>

          <label class="field-group">
            <span class="field-label">Category <span class="req">*</span></span>
            <select v-model="draft.type" class="field-input">
              <option v-if="draft.type && !categoryOptions.includes(draft.type)" :value="draft.type">
                {{ draft.type }}
              </option>
              <option v-for="cat in categoryOptions" :key="cat" :value="cat">
                {{ cat }}
              </option>
            </select>
          </label>

          <label class="field-group">
            <span class="field-label">Description</span>
            <textarea
              v-model="draft.description"
              rows="3"
              class="field-input field-textarea"
              placeholder="Official CCIS merchandise"
            />
          </label>
        </div>

        <!-- Column 3: Price, Stock, Status Toggle -->
        <div class="form-col">
          <label class="field-group">
            <span class="field-label">Price (₱) <span class="req">*</span></span>
            <input v-model.number="draft.price" type="number" min="1" class="field-input" />
          </label>

          <!-- Multi-Variant Item: Read-only Total + Link to Inventory -->
          <div v-if="hasMultipleVariants" class="field-group">
            <span class="field-label">Total Stock</span>
            <div class="readonly-stock-box">
              <strong>{{ isActive ? currentTotalStock : 0 }} pcs</strong>
              <span>across {{ stockKeys.length }} variants</span>
            </div>
            <button type="button" class="inventory-jump-link" @click="goToInventory">
              <span>Manage per-size stock in Inventory</span>
              <ArrowRight :size="14" />
            </button>
          </div>

          <!-- Single-Variant Item: Direct Stock Quantity Input -->
          <label v-else class="field-group">
            <span class="field-label">Stock Quantity <span class="req">*</span></span>
            <input
              v-model.number="singleStockQty"
              type="number"
              min="0"
              class="field-input"
              :disabled="!isActive"
            />
          </label>

          <div class="field-group">
            <span class="field-label">Status</span>
            <div class="status-toggle-row">
              <button
                type="button"
                role="switch"
                :aria-checked="isActive"
                class="toggle-pill"
                :class="{ active: isActive }"
                @click="isActive = !isActive"
              >
                <span class="toggle-knob" />
              </button>
              <span class="status-text" :class="{ inactive: !isActive }">
                {{ isActive ? 'Active' : 'Out of Stock' }}
              </span>
            </div>
          </div>
        </div>
      </div>

      <!-- Modal Footer Actions -->
      <div class="modal-footer">
        <button type="button" class="btn-cancel" @click="emit('close')">Cancel</button>
        <button type="button" class="btn-save" @click="submit">Save Changes</button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.modal-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(15, 28, 21, 0.45);
  backdrop-filter: blur(2px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  z-index: 60;
}

.edit-modal-card {
  width: 100%;
  max-width: 780px;
  background: #ffffff;
  border-radius: 20px;
  box-shadow: 0 24px 48px rgba(0, 0, 0, 0.18);
  padding: 24px 28px;
  animation: modalIn 0.16s ease-out;
}

@keyframes modalIn {
  from {
    opacity: 0;
    transform: translateY(8px) scale(0.98);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

.modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 18px;
}

.modal-title-group {
  display: flex;
  align-items: center;
  gap: 10px;
}

.title-icon {
  color: #162b1f;
}

.modal-title-group h2 {
  margin: 0;
  font-size: 20px;
  font-weight: 700;
  color: #162b1f;
}

.close-btn {
  border: 0;
  background: transparent;
  color: #5b6d63;
  padding: 6px;
  border-radius: 999px;
  cursor: pointer;
}

.close-btn:hover {
  background: #f1f5f3;
  color: #162b1f;
}

.error-banner {
  display: flex;
  align-items: center;
  gap: 8px;
  background: #fef2f2;
  color: #b91c1c;
  border: 1px solid #fecaca;
  border-radius: 10px;
  padding: 10px 14px;
  font-size: 13.5px;
  margin-bottom: 16px;
}

.modal-body-grid {
  display: grid;
  grid-template-columns: 185px 1fr 1fr;
  gap: 20px;
  align-items: start;
}

.preview-box {
  background: #f5f7f6;
  border: 1px solid #e5ebe7;
  border-radius: 16px;
  padding: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 200px;
}

.form-col {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.field-group {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.field-label {
  font-size: 13px;
  font-weight: 600;
  color: #24382d;
}

.req {
  color: #dc2626;
}

.field-input {
  width: 100%;
  border: 1px solid #d5dfd9;
  border-radius: 10px;
  padding: 9px 12px;
  font-size: 14px;
  color: #162b1f;
  background: #ffffff;
  outline: none;
  transition: border-color 0.15s ease;
}

.field-input:focus {
  border-color: #0d4a27;
}

.field-input:disabled {
  background: #f3f5f4;
  color: #8b9a91;
}

.field-textarea {
  resize: vertical;
  min-height: 78px;
}

.readonly-stock-box {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  background: #f4f7f5;
  border: 1px solid #dce5df;
  border-radius: 10px;
  padding: 9px 12px;
}

.readonly-stock-box strong {
  font-size: 14.5px;
  font-weight: 700;
  color: #162b1f;
}

.readonly-stock-box span {
  font-size: 12px;
  color: #5c6e64;
}

.inventory-jump-link {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  border: 0;
  background: transparent;
  padding: 2px 0 0;
  font-size: 12.5px;
  font-weight: 600;
  color: #0d5c2f;
  cursor: pointer;
  text-align: left;
}

.inventory-jump-link:hover {
  text-decoration: underline;
}

.status-toggle-row {
  display: flex;
  align-items: center;
  gap: 10px;
  padding-top: 2px;
}

.toggle-pill {
  position: relative;
  width: 44px;
  height: 24px;
  border-radius: 999px;
  border: 0;
  background: #cbd5d0;
  padding: 2px;
  cursor: pointer;
  transition: background 0.18s ease;
}

.toggle-pill.active {
  background: #0d6832;
}

.toggle-knob {
  display: block;
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: #ffffff;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.25);
  transition: transform 0.18s ease;
}

.toggle-pill.active .toggle-knob {
  transform: translateX(20px);
}

.status-text {
  font-size: 14px;
  font-weight: 600;
  color: #0d6832;
}

.status-text.inactive {
  color: #6b7b72;
}

.modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 22px;
}

.btn-cancel {
  border: 0;
  background: #eef2f0;
  color: #24382d;
  font-size: 14px;
  font-weight: 600;
  padding: 10px 20px;
  border-radius: 999px;
  cursor: pointer;
}

.btn-cancel:hover {
  background: #e1e7e4;
}

.btn-save {
  border: 0;
  background: #0d4a27;
  color: #ffffff;
  font-size: 14px;
  font-weight: 600;
  padding: 10px 22px;
  border-radius: 999px;
  cursor: pointer;
}

.btn-save:hover {
  background: #09381d;
}

@media (max-width: 720px) {
  .modal-body-grid {
    grid-template-columns: 1fr;
  }
  .preview-box {
    min-height: 140px;
  }
}
</style>