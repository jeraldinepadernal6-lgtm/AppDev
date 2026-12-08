<script setup lang="ts">
import { Check, CheckCircle2, Clock, Image as ImageIcon, QrCode } from '@lucide/vue'
import { entityFor, peso } from '~/data/mockData'
import type { Order } from '~/data/mockData'

/** Student order tracking card. */
const props = defineProps<{ order: Order }>()

const { products, orders, toast } = useStore()

// Refunds can be requested once, and only after the item is claimed
const asking = ref(false)
const reason = ref('')
const refund = computed(() => props.order.refund)
const canRequest = computed(() => !refund.value && props.order.status === 'Claimed')
const onHold = computed(() => refund.value?.status === 'Requested' || refund.value?.status === 'Refunded')
const sendRequest = () => {
  const text = reason.value.trim()
  if (!text || !canRequest.value) return
  orders.value = orders.value.map((o) =>
    o.id === props.order.id ? { ...o, refund: { status: 'Requested' as const, reason: text } } : o,
  )
  asking.value = false
  toast('Refund request sent.')
}
const product = computed(() => products.value.find((item) => item.id === props.order.productId) ?? products.value[0]!)
const entity = computed(() => entityFor(product.value.entity))
const stage = computed(() =>
  props.order.status === 'Pending Verification' ? 1 : props.order.status === 'Ready for Pickup' ? 2 : 3,
)
const trackerSteps = ['Pending Verification', 'Ready for Pickup', 'Claimed']
</script>

<template>
  <article class="student-order-card">
    <div class="order-image">
      <CommonProductArt :product="product" :color="order.color" />
      <CommonStatusBadge v-if="!onHold" :status="order.status" />
    </div>
    <div class="order-content">
      <div class="order-top">
        <div>
          <span class="order-code">{{ order.id }}</span>
          <h2>{{ product.name }}</h2>
          <span class="entity-tag static">{{ product.entity }}</span>
        </div>
        <strong>{{ peso(order.amount) }}</strong>
      </div>
      <div class="order-meta">
        <span><b>Variant</b>{{ order.color }} · {{ order.size }}</span>
        <span><b>Pickup</b>{{ entity.office }}</span>
        <span><b>Ordered</b>{{ order.date }}</span>
        <span><b>Payment</b>{{ order.method }} · {{ order.reference }}</span>
        <button><ImageIcon :size="16" /> Receipt</button>
      </div>
      <div v-if="!onHold" class="tracker">
        <div v-for="(item, index) in trackerSteps" :key="item" :class="{ done: stage >= index + 1 }">
          <span><Check v-if="stage > index + 1" :size="14" /><template v-else>{{ index + 1 }}</template></span>
          <b>{{ item }}</b>
        </div>
      </div>
      <p v-if="!onHold && order.status === 'Pending Verification'" class="order-message">
        <Clock :size="18" />Waiting for an officer to verify your payment.
      </p>
      <div v-if="!onHold && order.status === 'Ready for Pickup'" class="claim-panel">
        <QrCode />
        <div>
          <span>YOUR CLAIM CODE</span>
          <strong>{{ order.claimCode }}</strong>
          <p>Show this code at the pickup office.</p>
        </div>
      </div>
      <p v-if="!onHold && order.status === 'Claimed'" class="claimed-message">
        <CheckCircle2 :size="18" />Claimed successfully. Thank you for supporting campus merchandise.
      </p>
      <p v-if="refund?.status === 'Requested'" class="order-message">Refund requested. Waiting for an officer.</p>
      <p v-if="refund?.status === 'Refunded'" class="claimed-message">This order was refunded.</p>
      <p v-if="refund?.status === 'Rejected'" class="order-message">Your refund request was rejected.</p>

      <template v-if="canRequest">
        <CommonButton v-if="!asking" variant="secondary" @click="asking = true">Request refund</CommonButton>
        <div v-else class="refund-form">
          <label :for="`reason-${order.id}`">Reason for refund</label>
          <textarea :id="`reason-${order.id}`" v-model="reason" rows="3" maxlength="200" />
          <CommonButton variant="secondary" @click="asking = false">Cancel</CommonButton>
          <CommonButton :disabled="!reason.trim()" @click="sendRequest">Send request</CommonButton>
        </div>
      </template>
    </div>
  </article>
</template>

<style scoped>
.refund-form { display: flex; flex-wrap: wrap; justify-content: flex-end; gap: 8px; }
.refund-form label,
.refund-form textarea { width: 100%; }
.refund-form textarea { padding: 10px; border: 1px solid #cbd5e1; border-radius: 8px; font: inherit; }
</style>