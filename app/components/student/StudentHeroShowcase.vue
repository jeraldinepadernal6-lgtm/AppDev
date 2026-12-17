<script setup lang="ts">
import { peso } from '~/utils/constants'
import type { Product } from '~/utils/constants'

/**
 * Hero collage built from the real product photos in /public/assets.
 * Each tile is one kind of merchandise (shirts, totes, jackets...) and slowly cycles through
 * every product of that kind from every college, so the whole catalog shows up in the hero.
 * Photos, names and prices all come from mockData.ts. Clicking a tile opens that product.
 */
const slots = [
  { key: 'shirt', label: 'T-Shirts', match: /t-shirt/i },
  { key: 'tote', label: 'Tote Bags', match: /tote/i },
  { key: 'jacket', label: 'Jackets', match: /jacket/i },
  { key: 'keychain', label: 'Keychains', match: /keychain/i },
  { key: 'pins', label: 'Button Pins', match: /pin/i },
  { key: 'lanyard', label: 'Lanyards', match: /lanyard/i },
]

const { products } = useStore()

const groups = computed(() =>
  slots
    .map((slot) => ({
      ...slot,
      items: products.value.filter((item) => slot.match.test(item.name) && !!item.images?.length),
    }))
    .filter((group) => group.items.length > 0),
)

type Group = (typeof groups.value)[number]

const index = ref<Record<string, number>>({})
const paused = ref('')

const current = (group: Group): Product =>
  group.items[(index.value[group.key] ?? 0) % group.items.length] ?? group.items[0]!
const photo = (item: Product) => item.images?.[0] ?? ''
const open = (group: Group) => navigateTo(`/products/${current(group).id}`)

// load the next photo ahead of time so the fade never shows an empty frame
const preloadNext = (group: Group) => {
  const next = group.items[((index.value[group.key] ?? 0) + 1) % group.items.length]
  if (next) new Image().src = photo(next)
}

const starters: ReturnType<typeof setTimeout>[] = []
const tickers: ReturnType<typeof setInterval>[] = []

onMounted(() => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  groups.value.forEach((group, position) => {
    if (group.items.length < 2) return
    preloadNext(group)
    // stagger the tiles so they never all change at once
    starters.push(
      setTimeout(() => {
        tickers.push(
          setInterval(() => {
            if (paused.value === group.key) return
            index.value[group.key] = ((index.value[group.key] ?? 0) + 1) % group.items.length
            preloadNext(group)
          }, 4200),
        )
      }, 1500 + position * 700),
    )
  })
})

onBeforeUnmount(() => {
  starters.forEach((id) => clearTimeout(id))
  tickers.forEach((id) => clearInterval(id))
})
</script>

<template>
  <div class="showcase" role="group" aria-label="Featured campus merchandise">
    <span class="glow" aria-hidden="true" />
    <button
      v-for="group in groups"
      :key="group.key"
      type="button"
      :class="['tile', group.key]"
      :aria-label="'View ' + current(group).name"
      @click="open(group)"
      @mouseenter="paused = group.key"
      @mouseleave="paused = ''"
      @focus="paused = group.key"
      @blur="paused = ''"
    >
      <span class="photo">
        <Transition name="swap">
          <img :key="current(group).id" :src="photo(current(group))" :alt="current(group).name" />
        </Transition>
      </span>
      <span class="caption">
        <b>{{ group.label }}</b>
        <small>{{ current(group).entity }} · {{ peso(current(group).price) }}</small>
      </span>
    </button>
  </div>
</template>

<style scoped>
.showcase {
  position: relative;
  width: 100%;
  max-width: 560px;
  margin-left: auto;
  aspect-ratio: 1;
}
.glow {
  position: absolute;
  inset: -6% -2%;
  z-index: 0;
  pointer-events: none;
  background: radial-gradient(closest-side, rgba(245, 158, 11, 0.3), rgba(245, 158, 11, 0) 72%);
  filter: blur(8px);
}

.tile {
  position: absolute;
  left: var(--x);
  top: var(--y);
  width: var(--w);
  height: var(--h);
  z-index: var(--z);
  padding: 0;
  border: 0;
  background: none;
  color: inherit;
  text-align: left;
  cursor: pointer;
  rotate: var(--r);
  transition: rotate 0.35s ease, scale 0.35s ease;
  animation: float 7s ease-in-out infinite;
  animation-delay: var(--d);
}
.tile:hover,
.tile:focus-visible {
  rotate: 0deg;
  scale: 1.05;
  z-index: 9;
  animation-play-state: paused;
}

/* where each kind of merchandise sits in the collage */
.shirt { --x: 15%; --y: 0%; --w: 42%; --h: 50%; --r: -3deg; --z: 3; --d: 0s; }
.tote { --x: 61%; --y: 3%; --w: 37%; --h: 48%; --r: 3deg; --z: 2; --d: -1.4s; }
.jacket { --x: 0%; --y: 33%; --w: 33%; --h: 42%; --r: -5deg; --z: 2; --d: -2.8s; }
.keychain { --x: 36%; --y: 54%; --w: 27%; --h: 29%; --r: 3deg; --z: 5; --d: -4.2s; }
.pins { --x: 67%; --y: 55%; --w: 30%; --h: 29%; --r: -3deg; --z: 4; --d: -5.6s; }
.lanyard { --x: 8%; --y: 84%; --w: 84%; --h: 16%; --r: 0deg; --z: 3; --d: -3.5s; }

.photo {
  position: absolute;
  inset: 0;
  overflow: hidden;
  border-radius: 22px;
  background: #fff;
  box-shadow: 0 18px 40px rgba(2, 44, 34, 0.4), 0 2px 6px rgba(2, 44, 34, 0.25);
}
.photo img {
  position: absolute;
  inset: 6px;
  width: calc(100% - 12px);
  height: calc(100% - 12px);
  object-fit: cover;
  border-radius: 16px;
}
.swap-enter-active,
.swap-leave-active {
  transition: opacity 0.9s ease;
}
.swap-enter-from,
.swap-leave-to {
  opacity: 0;
}

.caption {
  position: absolute;
  left: 14px;
  bottom: 14px;
  z-index: 2;
  display: flex;
  flex-direction: column;
  gap: 1px;
  padding: 6px 10px;
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.94);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.18);
}
.caption b {
  color: var(--forest);
  font-size: 11px;
  line-height: 1.2;
}
.caption small {
  color: var(--muted);
  font-size: 10px;
  line-height: 1.2;
}

@keyframes float {
  0%,
  100% { translate: 0 0; }
  50% { translate: 0 -9px; }
}

@media (max-width: 1000px) {
  .showcase { max-width: 480px; margin: 0 auto; }
}

@media (max-width: 600px) {
  .showcase {
    aspect-ratio: auto;
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 12px;
  }
  .glow { display: none; }
  .tile {
    position: relative;
    left: auto;
    top: auto;
    width: auto;
    height: auto;
    aspect-ratio: 1;
    rotate: 0deg;
    animation: none;
  }
  .lanyard { grid-column: 1 / -1; aspect-ratio: 3 / 1; }
}

@media (prefers-reduced-motion: reduce) {
  .tile { animation: none; }
  .swap-enter-active,
  .swap-leave-active { transition: none; }
}
</style>