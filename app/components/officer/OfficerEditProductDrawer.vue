<script setup lang="ts">
import { Check, CircleAlert, Image as ImageIcon, X } from '@lucide/vue'
import { swatchColors } from '~/data/mockData'
import type { Product } from '~/data/mockData'

/** Product editing drawer. Works on a draft copy and emits `save` with the result. */
const props = defineProps<{ product: Product }>()
const emit = defineEmits<{ close: []; save: [product: Product] }>()

const draft = reactive<Product>({ ...props.product, specs: { ...props.product.specs } })
const error = ref('')

const submit = () => {
  if (!draft.name.trim() || !draft.description.trim() || draft.price <= 0) {
    error.value = 'Name, description, and a valid price are required.'
    return
  }
  emit('save', { ...draft, specs: { ...draft.specs } })
}
</script>

<template>
  <div class="drawer-backdrop" @mousedown="emit('close')">
    <aside class="edit-drawer" @mousedown.stop>
      <div class="drawer-heading">
        <div>
          <span class="eyebrow">CATALOG EDITOR</span>
          <h2>Edit product</h2>
        </div>
        <button @click="emit('close')"><X /></button>
      </div>
      <div v-if="error" class="error-banner"><CircleAlert :size="16" />{{ error }}</div>
      <div class="drawer-art">
        <CommonProductArt :product="draft" />
        <button><ImageIcon :size="16" /> Replace image</button>
      </div>
      <div class="drawer-form">
        <label>Item name<input v-model="draft.name" /></label>
        <label>Price (₱)<input v-model.number="draft.price" type="number" /></label>
        <label>Description<textarea v-model="draft.description" /></label>
        <div class="two-fields">
          <label>Material<input v-model="draft.specs.material" /></label>
          <label>Fit / Size<input v-model="draft.specs.fit" /></label>
        </div>
        <div class="two-fields">
          <label>Print method<input v-model="draft.specs.print" /></label>
          <label>Care<input v-model="draft.specs.care" /></label>
        </div>
        <fieldset>
          <legend>Colors</legend>
          <div class="chip-list">
            <span v-for="color in draft.colors" :key="color"><i :style="{ background: swatchColors[color] }" />{{ color }}</span>
          </div>
        </fieldset>
        <fieldset>
          <legend>Sizes</legend>
          <div class="chip-list"><span v-for="size in draft.sizes" :key="size">{{ size }}</span></div>
        </fieldset>
      </div>
      <div class="drawer-actions">
        <CommonButton variant="secondary" @click="emit('close')">Cancel</CommonButton>
        <CommonButton @click="submit">Save changes <Check :size="16" /></CommonButton>
      </div>
    </aside>
  </div>
</template>