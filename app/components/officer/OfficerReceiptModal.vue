<script setup lang="ts">
import { Check, FileImage, X } from '@lucide/vue'
import { peso } from '~/data/mockData'
import type { Order, Product } from '~/data/mockData'

/** Receipt verification modal. Emits `close` and `approve`. */
defineProps<{ order: Order; product: Product }>()
const emit = defineEmits<{ close: []; approve: [] }>()
</script>

<template>
  <div class="modal-backdrop" @mousedown="emit('close')">
    <div class="receipt-modal" @mousedown.stop>
      <button class="modal-close" @click="emit('close')"><X /></button>
      <div>
        <span class="eyebrow">PAYMENT VERIFICATION</span>
        <h2>Compare payment details</h2>
        <p>Check the uploaded receipt against the student's typed information.</p>
      </div>
      <div class="receipt-compare">
        <div class="receipt-placeholder">
          <FileImage />
          <b>Receipt screenshot</b>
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