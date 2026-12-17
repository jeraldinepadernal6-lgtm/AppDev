<script setup lang="ts">
import { ArrowRight } from '@lucide/vue'
import { peso, totalStock } from '~/utils/constants'
import type { Product } from '~/utils/constants'

/** Catalog product card. Clicking it opens the product page. */
const props = defineProps<{ product: Product }>()

const stock = computed(() => totalStock(props.product))
const { ratingOf } = useStore()
const rating = computed(() => ratingOf(props.product.id))
const open = () => navigateTo(`/products/${props.product.id}`)
</script>

<template>
  <article class="product-card" @click="open">
    <div :class="['card-image', { sold: stock === 0 }]">
      <CommonProductArt :product="product" overview />
      <span class="entity-tag">{{ product.entity }}</span>
      <CommonStatusBadge v-if="stock === 0" status="Sold out" />
      <CommonStatusBadge v-if="stock > 0 && stock <= 5" :status="'Only ' + stock + ' left'" />
    </div>

    <div class="card-body">
      <h3>{{ product.name }}</h3>
      <strong class="price">{{ peso(product.price) }}</strong>
      <p v-if="rating.count" class="card-rating">★ {{ rating.average }} ({{ rating.count }})</p>

      <p :class="['stock-line', { empty: stock === 0 }]">
        <span class="stock-dot" />
        {{ stock === 0 ? 'Out of stock' : `Stock: ${stock} left` }}
      </p>

      <div class="card-foot">
        <CommonButton
          variant="primary"
          class="order-btn wide"
          :disabled="stock === 0"
          @click.stop="open"
        >
          Order Now <ArrowRight :size="15" />
        </CommonButton>
      </div>
    </div>
  </article>
</template>

<style scoped>
.card-rating { margin: 0; color: #b7791f; font-size: 13px; font-weight: 700; }
.product-card {
  display: flex;
  flex-direction: column;
  background: #ffffff;
  border: 1px solid #e5e7eb;
  border-radius: 18px;
  overflow: hidden;
  box-shadow: 0 2px 10px rgba(15, 23, 42, 0.04);
  transition: transform 0.18s ease, box-shadow 0.18s ease, border-color 0.18s ease;
  cursor: pointer;
}

.product-card:hover {
  transform: translateY(-2px);
  border-color: #cbd5e1;
  box-shadow: 0 8px 22px rgba(15, 23, 42, 0.08);
}

.product-card .card-image {
  position: relative;
  aspect-ratio: 1 / 1.02;
  width: 100%;
  overflow: hidden;
}

.product-card .card-image :deep(img) {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center;
  display: block;
}

/* Compact body with zero extra flex/global gap */
.product-card .card-body {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 0;
  padding: 12px 14px 14px;
}

/* 1. Product name */
.product-card .card-body h3 {
  margin: 0 0 4px;
  display: -webkit-box;
  overflow: hidden;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 1;
  line-clamp: 1;
  color: #1f2937;
  font-size: 15px;
  font-weight: 600;
  line-height: 1.3;
}

/* 2. Bold green price */
.product-card .card-body .price {
  margin: 0;
  color: #0b6b43;
  font-size: 20px;
  font-weight: 800;
  line-height: 1.15;
}

/* 3. Stock line with dot indicator */
.product-card .card-body .stock-line {
  margin: 6px 0 0;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: #4b5563;
  font-size: 12.5px;
  font-weight: 500;
  line-height: 1.2;
}

.stock-dot {
  width: 7px;
  height: 7px;
  border-radius: 999px;
  background: #0d9463;
  flex: none;
}

.stock-line.empty {
  color: #b91c1c;
}

.stock-line.empty .stock-dot {
  background: #dc2626;
}

/* 4. Tight button spacing (no stretching margin-top: auto) */
.product-card .card-foot {
  margin-top: 12px;
  padding-top: 0;
}

.product-card .card-foot :deep(.order-btn),
.product-card .card-foot .order-btn {
  width: 100%;
  min-height: 40px;
  margin: 0;
  border-radius: 999px;
  justify-content: center;
  gap: 8px;
  font-size: 14px;
  font-weight: 700;
}

@media (max-width: 600px) {
  .product-card {
    border-radius: 14px;
  }

  .product-card .card-body {
    padding: 10px 12px 12px;
  }

  .product-card .card-body h3 {
    font-size: 13.5px;
  }

  .product-card .card-body .price {
    font-size: 18px;
  }

  .product-card .card-body .stock-line {
    font-size: 11.5px;
  }

  .product-card .card-foot {
    margin-top: 10px;
  }

  .product-card .card-foot :deep(.order-btn),
  .product-card .card-foot .order-btn {
    min-height: 36px;
    font-size: 13px;
  }
}
</style>