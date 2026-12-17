<script setup lang="ts">
import { BookOpen, Package, ShoppingBag } from '@lucide/vue'
import { swatchColors } from '~/utils/constants'
import type { Product } from '~/utils/constants'

/** Product image or fallback placeholder. */
const props = defineProps<{
  product: Product
  color?: string
  image?: string
  small?: boolean
  overview?: boolean
}>()

const selected = computed(() => props.color || props.product.colors[0] || '')

// Order of preference:
// 1. an image passed in directly
// 2. in overview mode (catalog cards), the overview/all-designs picture (images[0]) first
// 3. the photo of the chosen color/design (or first color when not in overview mode)
// 4. fallback to images[0]
const productImage = computed(() => {
  if (props.image) return props.image
  if (props.overview && props.product.images?.[0]) return props.product.images[0]

  return props.product.imageByColor?.[selected.value] || props.product.images?.[0]
})

const icon = computed(() => {
  if (props.product.type !== 'ONE') return ShoppingBag
  if (props.product.name.includes('Tote')) return ShoppingBag
  if (props.product.name.includes('Notebook')) return BookOpen
  return Package
})

const label = computed(() =>
  props.product.type === 'ONE' ? props.product.name.split(' ').slice(-2).join(' ') : props.product.type,
)

const altText = computed(() => `${props.product.entity} ${props.product.category.toLowerCase()} merchandise`)
const accentColor = computed(() => (swatchColors && swatchColors[selected.value]) || '#14532d')
</script>

<template>
  <div :class="['product-art', { small }]" :style="{ '--product-color': accentColor }">
    <img v-if="productImage" :src="productImage" :alt="altText" />
    <template v-else>
      <span class="art-icon"><component :is="icon" /></span>
      <small>{{ label }}</small>
    </template>
  </div>
</template>