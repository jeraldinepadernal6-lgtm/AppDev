<script setup lang="ts">
import { Check, FileImage, X } from '@lucide/vue'
import { peso } from '~/utils/constants'
import type { Order, Product } from '~/utils/constants'

/** Receipt verification modal. Emits `close` and `approve`. */
const props = defineProps<{ order: Order; product: Product }>()
const emit = defineEmits<{ close: []; approve: [] }>()

const config = useRuntimeConfig()
const api = useApi()
const { useMock } = useStore()

const receiptUrl = ref(props.order.receipt || '')
const loadingReceipt = ref(false)

onMounted(async () => {
  if (receiptUrl.value || useMock) return
  const apiId = (props.order as Order & { apiId?: number }).apiId
  if (!apiId) return

  loadingReceipt.value = true
  try {
    const res = await api<string | { url?: string; receipt_url?: string }>(`/orders/${apiId}/receipt`)
    const raw = typeof res === 'string' ? res : res.url || res.receipt_url || ''
    if (raw) {
      receiptUrl.value = raw.startsWith('/') ? new URL(raw, config.public.apiBase).href : raw
    }
  } catch {
    // fallback to placeholder if receipt image cannot be retrieved
  } finally {
    loadingReceipt.value = false
  }
})

const onKey = (event: KeyboardEvent) => {
  if (event.key === 'Escape') emit('close')
}
onMounted(() => window.addEventListener('keydown', onKey))
onBeforeUnmount(() => window.removeEventListener('keydown', onKey))
</script>

<template>
  <div class="modal-backdrop" role="dialog" aria-modal="true" aria-label="Payment verification" @mousedown="emit('close')">
    <div class="receipt-modal" @mousedown.stop>
      <button class="modal-close" @click="emit('close')"><X /></button>
      <div>
        <span class="eyebrow">PAYMENT VERIFICATION</span>
        <h2>Compare payment details</h2>
        <p>Check the uploaded receipt against the student's typed information.</p>
      </div>
      <div class="receipt-compare">
        <img v-if="receiptUrl" :src="receiptUrl" alt="Receipt uploaded by the student" class="receipt-img" />
        <div v-else class="receipt-placeholder">
          <FileImage />
          <b>{{ loadingReceipt ? 'Loading receipt...' : 'Receipt screenshot' }}</b>
          <span>{{ order.method }} payment to {{ product.entity }}</span>
        </div>
        <dl>
          <div><dt>Student</dt><dd>{{ order.student }}<small>{{ order.studentId }}</small></dd></div>
          <div><dt>Reference number</dt><dd class="large">{{ order.reference }}</dd></div>
          <div><dt>Amount</dt><dd class="large">{{ peso(order.amount) }}</dd></div>
          <div><dt>Item</dt><dd>{{ product.name }}</dd></div>
        </dl>
      </div>
      <div class="modal-actions">
        <CommonButton variant="secondary" @click="emit('close')">Cancel</CommonButton>
        <CommonButton @click="emit('approve')"><Check :size="17" /> Approve order</CommonButton>
      </div>
    </div>
  </div>
</template>

<style scoped>
.receipt-img {
  display: block;
  width: 100%;
  max-height: 360px;
  object-fit: contain;
  background: #f4f7f5;
  border: 1px solid #e0e7e3;
  border-radius: 12px;
}
</style>