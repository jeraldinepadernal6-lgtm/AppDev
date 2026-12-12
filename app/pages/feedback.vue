<script setup lang="ts">
import { ArrowLeft, ArrowRight, CheckCircle2, MessageSquareHeart, ShoppingBag, Star } from '@lucide/vue'
import { entityFor, peso } from '~/data/mockData'
import type { Order } from '~/data/mockData'

definePageMeta({ middleware: 'student' })

const route = useRoute()
const { studentOrders, products, toast } = useStore()

type ItemFeedback = {
  orderId: string
  productId: string
  rating: number
  aspect: string
  comment: string
  submittedAt: string
}

const feedbackByOrder = useState<Record<string, ItemFeedback>>('unimerch-item-feedback', () => ({}))

// Only show items that have been received / claimed (and not refunded)
const receivedOrders = computed(() =>
  studentOrders.value.filter(
    (order) =>
      order.status === 'Claimed' &&
      order.refund?.status !== 'Requested' &&
      order.refund?.status !== 'Refunded',
  ),
)

const activeOrderId = ref<string | null>(null)
const rating = ref(5)
const hoverRating = ref(0)
const aspect = ref('Item Quality')
const comment = ref('')

const aspects = ['Item Quality', 'Print & Design', 'Size & Fit', 'Booth Pickup']

const productOf = (order: Order) => products.value.find((item) => item.id === order.productId)
const entityOf = (order: Order) => {
  const prod = productOf(order)
  return prod ? entityFor(prod.entity) : undefined
}

const openFormFor = (orderId: string) => {
  const existing = feedbackByOrder.value[orderId]
  rating.value = existing?.rating ?? 5
  hoverRating.value = 0
  aspect.value = existing?.aspect ?? 'Item Quality'
  comment.value = existing?.comment ?? ''
  activeOrderId.value = orderId
}

// Auto-open a specific order if navigated via /feedback?order=CSU-...
onMounted(() => {
  const preselected = typeof route.query.order === 'string' ? route.query.order : ''
  if (preselected && receivedOrders.value.some((o) => o.id === preselected)) {
    openFormFor(preselected)
  } else {
    const firstUnreviewed = receivedOrders.value.find((o) => !feedbackByOrder.value[o.id])
    if (firstUnreviewed) openFormFor(firstUnreviewed.id)
  }
})

const submitItemFeedback = (order: Order) => {
  if (rating.value < 1) return
  feedbackByOrder.value = {
    ...feedbackByOrder.value,
    [order.id]: {
      orderId: order.id,
      productId: order.productId,
      rating: rating.value,
      aspect: aspect.value,
      comment: comment.value.trim(),
      submittedAt: new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }),
    },
  }
  activeOrderId.value = null
  comment.value = ''
  toast?.('Feedback submitted for this item!')
}

const reviewedCount = computed(
  () => receivedOrders.value.filter((o) => Boolean(feedbackByOrder.value[o.id])).length,
)

const goBack = () => navigateTo('/')
const goCatalog = () => navigateTo('/')
</script>

<template>
  <main class="feedback-page">
    <button type="button" class="back-link" @click="goBack">
    <ArrowLeft :size="18" /> Back to Catalog
  </button>

    <header class="feedback-page-header">
      <div class="header-left">
        <div class="feedback-icon-badge" aria-hidden="true">
          <MessageSquareHeart :size="22" />
        </div>
        <div>
          <span class="eyebrow">RECEIVED MERCHANDISE</span>
          <h1>Rate & Review Your Items</h1>
          <p class="subtitle">
            Share feedback on each item you've claimed so student orgs can keep improving quality.
          </p>
        </div>
      </div>

      <div v-if="receivedOrders.length" class="progress-pill">
        <strong>{{ reviewedCount }} / {{ receivedOrders.length }}</strong>
        <span>items reviewed</span>
      </div>
    </header>

    <!-- Empty state if student hasn't claimed any items yet -->
    <section v-if="!receivedOrders.length" class="empty-card">
      <ShoppingBag :size="36" class="empty-icon" />
      <h2>No received items yet</h2>
      <p>
        Once you pick up and claim your pre-ordered merchandise, each item will appear here so you
        can rate and review it.
      </p>
      <button type="button" class="primary-pill-btn" @click="goCatalog">
        Browse catalog <ArrowRight :size="16" />
      </button>
    </section>

    <!-- Per-item feedback list -->
    <section v-else class="items-list">
      <article
        v-for="order in receivedOrders"
        :key="order.id"
        class="item-feedback-card"
        :class="{ active: activeOrderId === order.id }"
      >
        <div class="item-summary-row">
          <div class="item-thumb">
            <CommonProductArt
              v-if="productOf(order)"
              :product="productOf(order)!"
              :color="order.color"
              small
            />
          </div>

          <div class="item-info">
            <div class="item-meta-top">
              <span class="order-code">{{ order.id }}</span>
              <span v-if="productOf(order)" class="entity-chip">{{ productOf(order)!.entity }}</span>
              <span class="claimed-chip">Claimed</span>
            </div>
            <h2>{{ productOf(order)?.name ?? 'Campus Merchandise' }}</h2>
            <p class="item-variant">
              Variant: <strong>{{ order.color }} · {{ order.size }}</strong>
              <span class="dot">•</span>
              <span>{{ peso(order.amount) }}</span>
              <template v-if="entityOf(order)">
                <span class="dot">•</span>
                <span>{{ entityOf(order)!.office }}</span>
              </template>
            </p>
          </div>

          <div class="item-action-col">
            <button
              v-if="activeOrderId !== order.id"
              type="button"
              :class="feedbackByOrder[order.id] ? 'secondary-pill-btn' : 'primary-pill-btn'"
              @click="openFormFor(order.id)"
            >
              {{ feedbackByOrder[order.id] ? 'Edit review' : 'Rate item' }}
            </button>
          </div>
        </div>

        <!-- Already reviewed summary (when form is closed) -->
        <div
          v-if="feedbackByOrder[order.id] && activeOrderId !== order.id"
          class="submitted-box"
        >
          <div class="submitted-head">
            <div
              class="stars-row"
              :aria-label="`${feedbackByOrder[order.id].rating} out of 5 stars`"
            >
              <Star
                v-for="n in 5"
                :key="n"
                :size="16"
                :class="['star-icon', { filled: n <= feedbackByOrder[order.id].rating }]"
              />
            </div>
            <span class="aspect-badge">{{ feedbackByOrder[order.id].aspect }}</span>
            <small class="submitted-date">
              Reviewed {{ feedbackByOrder[order.id].submittedAt }}
            </small>
          </div>
          <p v-if="feedbackByOrder[order.id].comment" class="submitted-comment">
            "{{ feedbackByOrder[order.id].comment }}"
          </p>
          <span class="verified-note">
            <CheckCircle2 :size="15" /> Verified recipient feedback
          </span>
        </div>

        <!-- Inline feedback form for this item -->
        <form
          v-if="activeOrderId === order.id"
          class="item-form"
          @submit.prevent="submitItemFeedback(order)"
        >
          <div class="rating-row">
            <span class="field-label">Rate this item</span>
            <div class="star-picker" role="radiogroup" aria-label="Item rating">
              <button
                v-for="n in 5"
                :key="n"
                type="button"
                class="star-btn"
                :aria-label="`${n} star${n > 1 ? 's' : ''}`"
                @mouseenter="hoverRating = n"
                @mouseleave="hoverRating = 0"
                @click="rating = n"
              >
                <Star :size="23" :class="['star-icon', { filled: n <= (hoverRating || rating) }]" />
              </button>
            </div>
          </div>

          <div class="aspect-group">
            <span class="field-label">Highlight</span>
            <div class="aspect-pills">
              <button
                v-for="item in aspects"
                :key="item"
                type="button"
                :class="['choice-pill', { active: aspect === item }]"
                @click="aspect = item"
              >
                {{ item }}
              </button>
            </div>
          </div>

          <div class="comment-group">
            <label :for="`comment-${order.id}`" class="field-label">Your review</label>
            <textarea
              :id="`comment-${order.id}`"
              v-model="comment"
              rows="3"
              maxlength="280"
              :placeholder="`How was the ${productOf(order)?.name ?? 'item'}? Share thoughts on quality, fit, or design...`"
            />
          </div>

          <div class="form-actions">
            <button type="button" class="secondary-pill-btn" @click="activeOrderId = null">
              Cancel
            </button>
            <button type="submit" class="primary-pill-btn">Submit review</button>
          </div>
        </form>
      </article>
    </section>
  </main>
</template>

<style scoped>
.feedback-page {
  width: min(860px, 92%);
  margin: 32px auto 64px;
  font-family: 'Plus Jakarta Sans', 'Inter', system-ui, sans-serif;
}

.back-link {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 16px;
  padding: 0;
  border: none;
  background: transparent;
  color: #075443;
  font-weight: 700;
  font-size: 14px;
  cursor: pointer;
}

.back-link:hover {
  text-decoration: underline;
}

.feedback-page-header {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 24px;
}

.header-left {
  display: flex;
  align-items: flex-start;
  gap: 16px;
}

.feedback-icon-badge {
  width: 48px;
  height: 48px;
  border-radius: 14px;
  background: #075443;
  color: #f4c430;
  display: grid;
  place-items: center;
  flex: none;
}

.eyebrow {
  display: block;
  font-size: 11.5px;
  font-weight: 800;
  letter-spacing: 0.08em;
  color: #075443;
  margin-bottom: 4px;
}

h1 {
  margin: 0;
  font-size: 24px;
  font-weight: 800;
  line-height: 1.25;
  color: #111827;
}

.subtitle {
  margin: 4px 0 0;
  color: #4b5563;
  font-size: 14px;
  font-weight: 500;
}

.progress-pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 8px 16px;
  border-radius: 999px;
  background: #ffffff;
  border: 1px solid rgba(7, 84, 67, 0.18);
  font-size: 13.5px;
  color: #374151;
}

.progress-pill strong {
  color: #075443;
  font-weight: 800;
}

.empty-card {
  background: #ffffff;
  border: 1px solid rgba(7, 84, 67, 0.14);
  border-radius: 20px;
  padding: 44px 24px;
  text-align: center;
  display: grid;
  justify-items: center;
  gap: 10px;
}

.empty-icon {
  color: #075443;
}

.empty-card h2 {
  margin: 0;
  font-size: 19px;
  color: #111827;
}

.empty-card p {
  margin: 0 0 8px;
  max-width: 440px;
  font-size: 14px;
  color: #4b5563;
}

.items-list {
  display: grid;
  gap: 16px;
}

.item-feedback-card {
  background: #ffffff;
  border: 1px solid rgba(7, 84, 67, 0.14);
  border-radius: 20px;
  padding: 20px 22px;
  box-shadow: 0 14px 30px -18px rgba(7, 84, 67, 0.16);
  transition: border-color 0.15s ease;
}

.item-feedback-card.active {
  border-color: #075443;
}

.item-summary-row {
  display: flex;
  align-items: center;
  gap: 16px;
}

.item-thumb {
  width: 72px;
  height: 72px;
  border-radius: 14px;
  overflow: hidden;
  border: 1px solid #e5ece8;
  flex: none;
}

.item-thumb :deep(img),
.item-thumb :deep(> *) {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.item-info {
  flex: 1 1 auto;
  min-width: 0;
}

.item-meta-top {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  margin-bottom: 4px;
}

.order-code {
  font-size: 12px;
  font-weight: 800;
  color: #075443;
  letter-spacing: 0.03em;
}

.entity-chip {
  padding: 2px 9px;
  border-radius: 999px;
  background: #eef5f1;
  color: #075443;
  font-size: 11.5px;
  font-weight: 700;
}

.claimed-chip {
  padding: 2px 9px;
  border-radius: 999px;
  background: #f3f4f6;
  color: #374151;
  font-size: 11.5px;
  font-weight: 700;
}

.item-info h2 {
  margin: 0;
  font-size: 17px;
  font-weight: 700;
  color: #111827;
}

.item-variant {
  margin: 4px 0 0;
  font-size: 13px;
  color: #4b5563;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
}

.item-variant strong {
  color: #111827;
}

.dot {
  color: #9ca3af;
}

.item-action-col {
  flex: none;
}

.submitted-box {
  margin-top: 14px;
  padding: 14px 16px;
  border-radius: 14px;
  background: #f8faf9;
  border: 1px solid #dce6e1;
  display: grid;
  gap: 8px;
}

.submitted-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
}

.stars-row {
  display: inline-flex;
  align-items: center;
  gap: 2px;
}

.aspect-badge {
  padding: 2px 10px;
  border-radius: 999px;
  background: #075443;
  color: #f4c430;
  font-size: 11.5px;
  font-weight: 700;
}

.submitted-date {
  margin-left: auto;
  color: #6b7280;
  font-size: 12px;
}

.submitted-comment {
  margin: 0;
  font-size: 14px;
  color: #111827;
}

.verified-note {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 12.5px;
  font-weight: 600;
  color: #075443;
}

.item-form {
  margin-top: 16px;
  padding-top: 16px;
  border-top: 1px solid #eef2f0;
  display: grid;
  gap: 14px;
}

.rating-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 11px 14px;
  border-radius: 12px;
  background: #f8faf9;
  border: 1px solid #eef2f0;
}

.field-label {
  display: block;
  font-size: 13.5px;
  font-weight: 600;
  color: #1f2937;
}

.star-picker {
  display: inline-flex;
  align-items: center;
  gap: 4px;
}

.star-btn {
  border: none;
  background: transparent;
  padding: 3px;
  cursor: pointer;
  display: grid;
  place-items: center;
}

.star-icon {
  color: #cbd5e1;
  transition: color 0.15s ease, transform 0.15s ease;
}

.star-icon.filled {
  color: #f4c430;
  fill: #f4c430;
}

.star-btn:hover .star-icon {
  transform: scale(1.12);
}

.aspect-group,
.comment-group {
  display: grid;
  gap: 7px;
}

.aspect-pills {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.choice-pill {
  padding: 6px 13px;
  border-radius: 999px;
  border: 1px solid #d1d5db;
  background: #ffffff;
  color: #374151;
  font-size: 12.5px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.15s ease;
}

.choice-pill:hover {
  border-color: #075443;
  color: #075443;
}

.choice-pill.active {
  background: #075443;
  border-color: #075443;
  color: #ffffff;
}

textarea {
  width: 100%;
  box-sizing: border-box;
  padding: 11px 14px;
  border-radius: 12px;
  border: 1px solid #cbd5e1;
  background: #ffffff;
  font: inherit;
  font-size: 14px;
  color: #111827;
  resize: vertical;
}

textarea:focus {
  outline: none;
  border-color: #075443;
  box-shadow: 0 0 0 3px rgba(7, 84, 67, 0.12);
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}

.primary-pill-btn,
.secondary-pill-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 9px 18px;
  border-radius: 999px;
  font-size: 13.5px;
  font-weight: 700;
  cursor: pointer;
  transition: background-color 0.15s ease, color 0.15s ease;
}

.primary-pill-btn {
  border: none;
  background: #075443;
  color: #ffffff;
}

.primary-pill-btn:hover {
  background: #053f32;
}

.secondary-pill-btn {
  border: 1.5px solid #075443;
  background: transparent;
  color: #075443;
}

.secondary-pill-btn:hover {
  background: #075443;
  color: #ffffff;
}

@media (max-width: 640px) {
  .item-summary-row {
    flex-wrap: wrap;
  }

  .item-action-col {
    width: 100%;
  }

  .item-action-col button {
    width: 100%;
  }
}
</style>