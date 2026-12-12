<script setup lang="ts">
import { Minus, Plus } from '@lucide/vue'
import { totalStock } from '~/data/mockData'
import type { Product } from '~/data/mockData'

/** Officer stock editor. Receives the entity's products; edits go to the shared store. */
defineProps<{ products: Product[] }>()

const { products: allProducts } = useStore()

// whole numbers only, never below zero, never NaN
const clamp = (value: number) => (Number.isFinite(value) ? Math.max(0, Math.floor(value)) : 0)

const update = (id: string, key: string, value: number) => {
  allProducts.value = allProducts.value.map((product) =>
    product.id === id ? { ...product, stock: { ...product.stock, [key]: clamp(value) } } : product,
  )
}

const toggleSoldOut = (product: Product, event: Event) => {
  const input = event.target as HTMLInputElement
  const amount = input.checked ? 0 : clamp(Number(window.prompt('Restock each variant with how many items?', '5') ?? 0))
  allProducts.value = allProducts.value.map((item) =>
    item.id === product.id
      ? { ...item, stock: Object.fromEntries(Object.keys(item.stock).map((key) => [key, amount])) }
      : item,
  )
  // keep the switch in sync if the restock prompt was cancelled
  const updated = allProducts.value.find((item) => item.id === product.id)
  input.checked = updated ? totalStock(updated) === 0 : input.checked
}

const onType = (id: string, key: string, event: Event) =>
  update(id, key, Number((event.target as HTMLInputElement).value))
</script>

<template>
  <section class="dash-panel inventory-panel">
    <div class="panel-heading">
      <div>
        <h2>Inventory</h2>
        <p>Adjust stock by color and size. Changes save automatically and appear in the catalog instantly.</p>
      </div>
    </div>
    <div class="inventory-list">
      <article v-for="product in products" :key="product.id">
        <div class="inventory-product">
          <CommonProductArt :product="product" small />
          <div>
            <h3>{{ product.name }}</h3>
            <p>{{ totalStock(product) }} total units</p>
            <CommonStatusBadge v-if="totalStock(product) === 0" status="Sold out" />
            <CommonStatusBadge v-else-if="totalStock(product) <= 5" status="Low stock" />
          </div>
          <label class="switch-label">
            Sold out
            <input type="checkbox" :checked="totalStock(product) === 0" @change="toggleSoldOut(product, $event)" />
            <span />
          </label>
        </div>
        <div class="variant-grid">
          <label v-for="(value, key) in product.stock" :key="key">
            <span>{{ String(key).replace('|', ' · ') }}</span>
            <div>
              <button type="button" :aria-label="'Decrease stock for ' + String(key).replace('|', ' ')" @click="update(product.id, String(key), value - 1)"><Minus :size="14" /></button>
              <input type="number" min="0" :value="value" @input="onType(product.id, String(key), $event)" />
              <button type="button" :aria-label="'Increase stock for ' + String(key).replace('|', ' ')" @click="update(product.id, String(key), value + 1)"><Plus :size="14" /></button>
            </div>
          </label>
        </div>
      </article>
    </div>
  </section>
</template>