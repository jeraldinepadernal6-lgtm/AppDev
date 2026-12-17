<script setup lang="ts">
import {
  ArrowLeft, ArrowRight, Check, CheckCircle2, CircleAlert, Clock, FileImage, LockKeyhole, QrCode, ShieldCheck, Upload,
} from '@lucide/vue'
import { entityFor, peso } from '~/utils/constants'
import { apiError } from '~/utils/apiMappers'

definePageMeta({
  middleware: 'student',
  alias: ['/preorder'],
})

const route = useRoute()
const { products, pickup, submitOrder, useMock, toast } = useStore()

// the product page sends ?product=ID&color=...&size=...
const product = products.value.find((item) => item.id === route.query.product)
if (!product) throw createError({ statusCode: 404, statusMessage: 'Pick an item from the catalog first', fatal: true })
const color = String(route.query.color ?? '')
const size = String(route.query.size ?? '')
const entity = computed(() => {
  const fallback = entityFor(product.entity)
  const live = pickup.value.find((c) => c.code === product.entity)
  return {
    ...fallback,
    office: live?.pickup_office || fallback.office,
    hours: live?.pickup_hours || fallback.hours,
  }
})

const stepLabels = ['Pickup', 'Payment', 'Review']
const methods = ['GCash', 'Maya'] as const

const step = ref(1)
const method = ref<'GCash' | 'Maya'>('GCash')
const reference = ref('')
const amount = ref('')
const receipt = ref('')
const receiptFile = ref<File | null>(null)
const submitting = ref(false)
const errors = ref<string[]>([])

const onFile = (event: Event) => {
  const file = (event.target as HTMLInputElement).files?.[0]
  if (file && file.size <= 5_000_000) {
    receiptFile.value = file
    receipt.value = URL.createObjectURL(file)
  }
}

const nextPayment = () => {
  const issues: string[] = []
  if (!/^\d{8,20}$/.test(reference.value)) issues.push('Reference number must be 8 to 20 digits.')
  if (Number(amount.value) !== product.price) issues.push(`Amount must match ${peso(product.price)}.`)
  if (!receipt.value) issues.push('Upload a JPG or PNG receipt screenshot.')
  errors.value = issues
  if (!issues.length) step.value = 3
}

const back = () => navigateTo(`/products/${product.id}`)
const submit = async () => {
  if (submitting.value) return
  submitting.value = true
  try {
    const orderId = await submitOrder(product.id, color, size, {
      method: method.value,
      reference: reference.value,
      receipt: receipt.value,
      receiptFile: receiptFile.value,
    })
    if (!orderId && !useMock) {
      toast('Could not create pre-order.')
      return
    }
    await navigateTo({ path: '/my-orders', query: { submitted: '1' } })
  } catch (err) {
    toast(apiError(err, 'Could not submit your pre-order. Please try again.'))
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <main class="page preorder-page">
    <button class="back-link" @click="back"><ArrowLeft :size="18" /> Back to item</button>
    <div class="page-title">
      <span class="eyebrow">SECURE PRE-ORDER</span>
      <h1>Complete your order</h1>
      <p>Follow the three steps below. Your item is reserved after officer approval.</p>
    </div>
    <div class="stepper">
      <div v-for="(label, index) in stepLabels" :key="label" :class="{ active: step >= index + 1 }">
        <span><Check v-if="step > index + 1" :size="16" /><template v-else>{{ index + 1 }}</template></span>
        <b>{{ label }}</b>
      </div>
    </div>

    <div class="checkout-layout">
      <section class="checkout-card">
        <template v-if="step === 1">
          <div class="checkout-heading">
            <span>01</span>
            <div><h2>Choose pickup</h2><p>Your order can be claimed at the issuing office.</p></div>
          </div>
          <label class="radio-card">
            <input type="radio" checked readonly />
            <span class="radio-dot" />
            <div>
              <b>{{ entity.office }}</b>
              <p><Clock :size="16" />{{ entity.hours }}</p>
              <small>Bring your CSU ID and show your claim code.</small>
            </div>
            <CheckCircle2 />
          </label>
          <CommonButton class="next-button" @click="step = 2">Continue to payment <ArrowRight :size="17" /></CommonButton>
        </template>

        <template v-else-if="step === 2">
          <div class="checkout-heading">
            <span>02</span>
            <div><h2>Payment details</h2><p>Send the exact amount, then upload your receipt.</p></div>
          </div>
          <div class="payment-account">
            <div class="qr"><QrCode /></div>
            <div>
              <span>{{ method }} ACCOUNT</span>
              <h3>{{ product.entity }} Merchandise Council</h3>
              <b>0917 000 0000</b>
              <p>Exact amount: <strong>{{ peso(product.price) }}</strong></p>
            </div>
          </div>
          <div v-if="errors.length" class="error-banner column">
            <span v-for="error in errors" :key="error"><CircleAlert :size="16" />{{ error }}</span>
          </div>
          <div class="form-grid">
            <fieldset>
              <legend>Payment method</legend>
              <div class="method-row">
                <button v-for="item in methods" :key="item" :class="{ active: method === item }" @click="method = item">{{ item }}</button>
              </div>
            </fieldset>
            <label>Reference number<input v-model="reference" inputmode="numeric" placeholder="Enter 8 to 20 digits" /></label>
            <label>Amount sent<input v-model="amount" inputmode="decimal" :placeholder="product.price + '.00'" /></label>
            <label class="upload-box">
              <input type="file" accept="image/png,image/jpeg" @change="onFile" />
              <span><CheckCircle2 v-if="receipt" /><Upload v-else /></span>
              <b>{{ receipt ? 'Receipt attached' : 'Drop your receipt here' }}</b>
              <small>JPG or PNG, max 5 MB</small>
              <img v-if="receipt" :src="receipt" alt="Receipt preview" />
            </label>
          </div>
          <div class="checkout-actions">
            <CommonButton variant="secondary" @click="step = 1">Back</CommonButton>
            <CommonButton @click="nextPayment">Review order <ArrowRight :size="17" /></CommonButton>
          </div>
        </template>

        <template v-else>
          <div class="checkout-heading">
            <span>03</span>
            <div><h2>Review order</h2><p>Make sure these details are correct before submitting.</p></div>
          </div>
          <div class="review-list">
            <div><span>Pickup</span><b>{{ entity.office }}</b></div>
            <div><span>Payment</span><b>{{ method }} · Ref. {{ reference }}</b></div>
            <div><span>Amount sent</span><b>{{ peso(Number(amount)) }}</b></div>
            <div><span>Receipt</span><b><FileImage :size="17" /> Attached</b></div>
          </div>
          <div class="confirm-note">
            <ShieldCheck />
            <p><b>Ready to submit?</b><br />An officer will compare your receipt and reference number before approval.</p>
          </div>
          <div class="checkout-actions">
            <CommonButton variant="secondary" @click="step = 2">Edit payment</CommonButton>
            <CommonButton :disabled="submitting" @click="submit">
              {{ submitting ? 'Submitting...' : 'Submit pre-order' }} <Check :size="17" />
            </CommonButton>
          </div>
        </template>
      </section>

      <aside class="summary-card">
        <h3>Order summary</h3>
        <div class="summary-product">
          <CommonProductArt :product="product" :color="color" small />
          <div>
            <span>{{ product.entity }}</span>
            <b>{{ product.name }}</b>
            <small>{{ color }} · {{ size === 'ONE' ? 'One size' : 'Size ' + size }}</small>
          </div>
        </div>
        <dl>
          <div><dt>Item</dt><dd>{{ peso(product.price) }}</dd></div>
          <div><dt>Service fee</dt><dd>Free</dd></div>
          <div class="total"><dt>Total</dt><dd>{{ peso(product.price) }}</dd></div>
        </dl>
        <p><LockKeyhole :size="15" /> One item per pre-order</p>
      </aside>
    </div>
  </main>
</template>