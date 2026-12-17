<script setup lang="ts">
import { ArrowLeft, ArrowRight, CheckCircle2, ChevronDown, Package } from '@lucide/vue'
import { entityFor, peso, swatchColors, totalStock } from '~/utils/constants'

// remount when the product id in the URL changes so color/size reset
definePageMeta({ key: (route) => route.fullPath })

const route = useRoute()
const { products, role } = useStore()

const found = products.value.find((item) => item.id === route.params.id)
if (!found) throw createError({ statusCode: 404, statusMessage: 'Product not found', fatal: true })
const product = computed(() => products.value.find((item) => item.id === route.params.id) ?? found)

const color = ref(found.colors.length === 1 ? found.colors[0] : '')
const size = ref(found.type === 'ONE' ? 'ONE' : '')
const activeImage = ref(found.images?.[0] ?? '')
const guide = ref(false)

watch(product, (next) => {
  activeImage.value = next.images?.[0] ?? ''
  color.value = next.colors.length === 1 ? next.colors[0] : ''
  size.value = next.type === 'ONE' ? 'ONE' : ''
})

const total = computed(() => totalStock(product.value))
const entity = computed(() => entityFor(product.value.entity))
const selectedStock = computed(() =>
  color.value && size.value ? product.value.stock[`${color.value}|${size.value}`] || 0 : null,
)

const knownColorTokens = [
  'black',
  'white',
  'green',
  'gold',
  'yellow',
  'navy',
  'blue',
  'red',
  'maroon',
  'beige',
  'tan',
  'khaki',
  'brown',
  'grey',
  'gray',
  'pink',
  'purple',
  'orange',
  'cream',
]

const optionLabel = computed(() => {
  const options = product.value.colors ?? []
  if (!options.length) return 'Design / Variant'
  const allColors = options.every((opt) => {
    const normalized = opt.trim().toLowerCase()
    return normalized === 'standard' || knownColorTokens.some((token) => normalized.includes(token))
  })
  return allColors ? 'Color' : 'Design / Variant'
})

const hasColorSwatch = (option: string) => option !== 'Standard' && Boolean(swatchColors[option])

// Show all images in product.images; fall back to color swatches only if no images exist
const thumbnails = computed(() =>
  product.value.images?.length ? product.value.images : product.value.colors,
)

const isImage = (item: string) => !!product.value.images?.includes(item)
const linkedColor = (item: string) => {
  const byColor = product.value.imageByColor
  if (isImage(item) && byColor) return Object.keys(byColor).find((key) => byColor[key] === item)
  return isImage(item) ? undefined : item
}

const pickThumb = (item: string) => {
  if (isImage(item)) {
    activeImage.value = item
  }
  const linked = linkedColor(item)
  if (linked) color.value = linked
}

const pickColor = (item: string) => {
  color.value = item
  const mappedImg = product.value.imageByColor?.[item]
  if (mappedImg) {
    activeImage.value = mappedImg
  }
  if (size.value && !product.value.stock[`${item}|${size.value}`]) {
    size.value = product.value.type === 'ONE' ? 'ONE' : ''
  }
}

const sizeAvailable = (item: string) => !color.value || (product.value.stock[`${color.value}|${item}`] ?? 0) > 0

const back = () => navigateTo('/')
const preorder = () => {
  if (role.value === 'student') {
    return navigateTo({ path: '/pre-order', query: { product: product.value.id, color: color.value, size: size.value } })
  }
  return navigateTo({ path: '/login', query: { redirect: route.fullPath } })
}
</script>

<template>
  <main class="detail-page page">
    <button class="back-link" @click="back"><ArrowLeft :size="18" /> Back to catalog</button>
    <div class="detail-grid">
      <div class="gallery">
        <div class="main-art">
          <CommonProductArt
            :product="product"
            :color="color || product.colors[0]"
            :image="activeImage || undefined"
          />
        </div>
        <div class="thumbs">
          <button
            v-for="(item, index) in thumbnails"
            :key="`${item}-${index}`"
            type="button"
            :class="{
              active: isImage(item)
                ? activeImage === item
                : color === item || (!color && !activeImage && index === 0),
            }"
            @click="pickThumb(item)"
          >
            <CommonProductArt
              :product="product"
              :color="linkedColor(item)"
              :image="isImage(item) ? item : undefined"
              small
            />
          </button>
        </div>
      </div>

      <section class="product-info">
        <span class="full-entity">{{ product.entity }} · {{ entity.name }}</span>
        <h1>{{ product.name }}</h1>
        <strong class="detail-price">{{ peso(product.price) }}</strong>
        <div :class="['detail-stock', { low: total <= 5, out: total === 0 }]">
          <i />{{ total === 0 ? 'Sold out' : 'Stock: ' + total + ' left' }}
        </div>
        <div class="divider" />

        <fieldset v-if="product.colors.length > 1">
          <legend>{{ optionLabel }} <small>{{ color || `Choose a ${optionLabel.toLowerCase()}` }}</small></legend>
          <div class="swatches">
            <button v-for="item in product.colors" :key="item" :class="{ selected: color === item }" @click="pickColor(item)">
              <span
                :class="{ 'radio-dot': !hasColorSwatch(item), checked: color === item }"
                :style="hasColorSwatch(item) ? { background: swatchColors[item] } : undefined"
              />{{ item }}
            </button>
          </div>
        </fieldset>

        <fieldset v-if="product.type !== 'ONE'">
          <legend>Size <small>{{ size || 'Choose a size' }}</small></legend>
          <div class="size-row">
            <button
              v-for="item in product.sizes"
              :key="item"
              :disabled="!sizeAvailable(item)"
              :class="{ selected: size === item }"
              @click="size = item"
            >
              {{ item }}
            </button>
          </div>
        </fieldset>

        <p v-if="color && size" class="variant-stock">
          <CheckCircle2 :size="17" />
          {{ selectedStock ? selectedStock + ' available in ' + color + ' / ' + (size === 'ONE' ? 'One size' : size) : 'This variant is unavailable' }}
        </p>

        <div class="specs">
          <h3>Item specs</h3>
          <dl>
            <div><dt>Material</dt><dd>{{ product.specs.material }}</dd></div>
            <div><dt>Fit / Size</dt><dd>{{ product.specs.fit }}</dd></div>
            <div><dt>Print</dt><dd>{{ product.specs.print }}</dd></div>
            <div><dt>Care</dt><dd>{{ product.specs.care }}</dd></div>
          </dl>
        </div>

        <div v-if="product.type !== 'ONE'" class="size-guide">
          <button @click="guide = !guide">Size guide <ChevronDown :size="18" /></button>
          <table v-if="guide">
            <thead><tr><th>Size</th><th>Chest</th><th>Length</th></tr></thead>
            <tbody>
              <tr v-for="(item, index) in product.sizes" :key="item">
                <td>{{ item }}</td><td>{{ 36 + index * 2 }}"</td><td>{{ 25 + index }}"</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="pickup-box">
          <Package :size="20" />
          <div><b>Campus pickup</b><p>{{ entity.office }}</p><small>{{ entity.hours }}</small></div>
        </div>

        <CommonButton class="wide" :disabled="!color || !size || !selectedStock" @click="preorder">
          Order Now <ArrowRight :size="17" />
        </CommonButton>
        <p class="order-note">One item per pre-order. You can place another pre-order after this one.</p>
      </section>
    </div>
    <CommonReviews :product-id="product.id" />
  </main>
</template>

<style scoped>
.thumbs {
  display: grid;
  grid-template-columns: repeat(6, minmax(0, 1fr));
  gap: 0.5rem;
  width: 100%;
  margin-top: 0.75rem;
}

.thumbs button {
  width: 100%;
  height: auto;
  aspect-ratio: 1 / 1;
  padding: 0;
  overflow: hidden;
  border-radius: 0.65rem;
}

.thumbs button :deep(img) {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.swatches button span.radio-dot {
  box-sizing: border-box;
  background: #ffffff;
  border: 1.5px solid #cbd5e1;
  transition: background-color 0.15s ease, border-color 0.15s ease, box-shadow 0.15s ease;
}

.swatches button span.radio-dot.checked {
  background: #066839;
  border-color: #066839;
  box-shadow: inset 0 0 0 2px #ffffff;
}
</style>