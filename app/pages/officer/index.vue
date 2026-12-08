<script setup lang="ts">
import {
  ArrowDown,
  ArrowRight,
  ChevronDown,
  Info,
  Package,
  PackageCheck,
  Plus,
  ShieldCheck,
  ShoppingCart,
  Wallet,
  X,
} from '@lucide/vue'
import { entities, heroImage } from '~/data/mockData'
import { isProductType, matchesType, productTypes } from '~/data/productTypes'
import {
  inEntityFilter,
  isOrgGroup,
  orgLogos,
} from '~/data/orgGroups'
import {
  isMerchEvent,
  matchesEvent,
  matchesYear,
  merchEvents,
  merchYears,
  parseMerchYear,
} from '~/data/merchFilters'

useHead({
  link: [
    { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
    { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' },
    { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=Kaushan+Script&display=swap' },
  ],
})

const route = useRoute()
const { products, search } = useStore()

const sort = ref('featured')

const colleges = entities.filter((item) => item.code !== 'USG' && item.code !== 'LCO')

const entityOptions = [
  { key: 'All', label: 'All' },
  { key: 'USG', label: 'USG' },
  { key: 'LCO', label: 'LCO' },
  ...colleges.map((item) => ({ key: item.code, label: item.code })),
]

const validEntity = (value: unknown) =>
  typeof value === 'string' &&
  (isOrgGroup(value) || entities.some((item) => item.code === value))
    ? value
    : 'All'

const selectedEntity = computed(() => validEntity(route.query.entity))
const selectedType = computed(() => (isProductType(route.query.type) ? route.query.type : ''))
const selectedEvent = computed(() => (isMerchEvent(route.query.event) ? route.query.event : ''))
const selectedYear = computed(() => parseMerchYear(route.query.year))

const activeType = computed(() => productTypes.find((type) => type.key === selectedType.value))
const activeEntity = computed(() => entities.find((item) => item.code === selectedEntity.value))

const orgLabel = computed(
  () => entityOptions.find((option) => option.key === selectedEntity.value)?.label ?? 'All',
)

const failedOrgLogo = ref<string | null>(null)

const activeOrgLogo = computed(() => {
  if (!activeEntity.value) return ''
  return orgLogos[activeEntity.value.code] || ''
})

const handleOrgLogoError = () => {
  failedOrgLogo.value = activeEntity.value?.code ?? null
}

watch(selectedEntity, () => {
  failedOrgLogo.value = null
})

const setFilter = (next: {
  entity?: string
  type?: string
  event?: string
  year?: number | ''
}) => {
  const query = { ...route.query }

  if ('entity' in next) {
    if (next.entity && next.entity !== 'All') query.entity = next.entity
    else delete query.entity
  }

  if ('type' in next) {
    if (next.type) query.type = next.type
    else delete query.type
  }

  if ('event' in next) {
    if (next.event) query.event = next.event
    else delete query.event
  }

  if ('year' in next) {
    if (next.year) query.year = String(next.year)
    else delete query.year
  }

  return navigateTo(
    { path: '/', query, hash: route.hash },
    { replace: true },
  )
}

const pickType = (key: string) =>
  setFilter(key ? { type: key, entity: 'All' } : { type: '' })

const typeCount = (key: string) =>
  products.value.filter((item) =>
    matchesType(item, key as (typeof productTypes)[number]['key']),
  ).length

const eventCount = (key: string) =>
  products.value.filter((item) => matchesEvent(item, key)).length

const yearCount = (year: number) =>
  products.value.filter((item) => matchesYear(item, year as 2025 | 2026)).length

const filtered = computed(() => {
  const term = search.value.trim().toLowerCase()

  const list = products.value.filter(
    (item) =>
      inEntityFilter(item.entity, selectedEntity.value) &&
      (!selectedType.value || matchesType(item, selectedType.value)) &&
      (!selectedEvent.value || matchesEvent(item, selectedEvent.value)) &&
      (!selectedYear.value || matchesYear(item, selectedYear.value)) &&
      (!term ||
        [item.name, item.entity, item.category, item.event, String(item.year)].some((value) =>
          value.toLowerCase().includes(term),
        )),
  )

  if (sort.value === 'price-asc') return [...list].sort((a, b) => a.price - b.price)
  if (sort.value === 'price-desc') return [...list].sort((a, b) => b.price - a.price)
  if (sort.value === 'name') return [...list].sort((a, b) => a.name.localeCompare(b.name))

  return list
})

const ROWS = 3
const columns = ref(4)
const rowsShown = ref(ROWS)
const limit = computed(() => rowsShown.value * columns.value)

const showAll = computed(() =>
  Boolean(selectedType.value || selectedEvent.value || selectedYear.value),
)

const shown = computed(() =>
  showAll.value ? filtered.value : filtered.value.slice(0, limit.value),
)

const hasMore = computed(() =>
  !showAll.value && filtered.value.length > limit.value,
)

const loadMore = () => {
  rowsShown.value += ROWS
}

watch([selectedEntity, selectedType, selectedEvent, selectedYear, search, sort], () => {
  rowsShown.value = ROWS
})

let stopColumns: (() => void) | undefined

onMounted(() => {
  const wide = window.matchMedia('(min-width: 1280px)')
  const mid = window.matchMedia('(min-width: 901px)')

  const update = () => {
    columns.value = wide.matches ? 4 : mid.matches ? 3 : 2
  }

  update()

  wide.addEventListener('change', update)
  mid.addEventListener('change', update)

  stopColumns = () => {
    wide.removeEventListener('change', update)
    mid.removeEventListener('change', update)
  }
})

onBeforeUnmount(() => stopColumns?.())

const heading = computed(() => {
  const parts: string[] = []
  if (selectedEntity.value !== 'All') parts.push(orgLabel.value)
  if (activeType.value) parts.push(activeType.value.label)
  if (selectedEvent.value) parts.push(selectedEvent.value)
  if (selectedYear.value) parts.push(String(selectedYear.value))

  if (!parts.length) return 'All merchandise'
  if (parts.length === 1 && selectedEntity.value !== 'All') return `${orgLabel.value} merchandise`
  return parts.join(' · ')
})

const perks = [
  { icon: ShieldCheck, text: 'Official University Merch' },
  { icon: PackageCheck, text: 'Campus Pickup at Issuing Org' },
  { icon: Wallet, text: 'GCash or Maya on Pickup' },
]

const scrollTo = (id: string) =>
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })

const clearFilters = () => {
  search.value = ''
  return setFilter({ entity: 'All', type: '', event: '', year: '' })
}
</script>

<template>
  <div>
    <section class="home-hero">
      <div class="hero-bg" :style="{ backgroundImage: `url(${heroImage})` }" />
      <div class="hero-shade" />

      <svg
        class="hero-wave"
        viewBox="0 0 1440 220"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path
          d="M0 64 C280 58 550 176 860 124 C1110 82 1270 92 1440 40 L1440 220 L0 220 Z"
          fill="#1b704c"
        />
        <path
          d="M0 98 C290 96 560 202 870 154 C1115 116 1275 126 1440 84 L1440 220 L0 220 Z"
          fill="#075443"
        />
        <path
          d="M0 64 C280 58 550 176 860 124 C1110 82 1270 92 1440 40"
          fill="none"
          stroke="#f4c430"
          stroke-width="6"
          stroke-linecap="round"
          vector-effect="non-scaling-stroke"
        />
      </svg>

      <div class="hero-inner">
        <div class="hero-copy">
          <div class="eyebrow-line">
            <i />
            <span>CARAGA STATE UNIVERSITY • MAIN CAMPUS</span>
            <i />
          </div>

          <h1 class="brand-title">
            <span class="uni">Uni</span>

            <span class="script-wrap">
              <span class="script">Merch</span>

              <svg
                class="swoosh"
                viewBox="0 0 440 36"
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                <path
                  d="M6 28 C120 6 290 4 434 20"
                  fill="none"
                  stroke="#f4c430"
                  stroke-width="7"
                  stroke-linecap="round"
                />
              </svg>
            </span>
          </h1>

          <p class="tagline">
            Wear your <b>pride</b>. Support your <b>university</b>.
          </p>

          <p class="blurb">
            Available exclusively to currently enrolled CSU Main Campus students.
          </p>

          <div class="cta-row">
            <button type="button" class="cta gold" @click="scrollTo('catalog')">
              <ShoppingCart :size="22" />
              Shop Now
              <ArrowRight :size="22" />
            </button>

            <button type="button" class="cta ghost" @click="scrollTo('guide')">
              <Info :size="22" />
              Learn More
            </button>
          </div>
        </div>
      </div>

      <ul class="perks-bar">
        <li v-for="perk in perks" :key="perk.text">
          <component :is="perk.icon" :size="20" :stroke-width="2" />
          <span class="perk-text">{{ perk.text }}</span>
        </li>
      </ul>

      <button
        type="button"
        class="scroll-cue"
        aria-label="Scroll to merchandise catalog"
        @click="scrollTo('catalog')"
      >
        <span>Browse Catalog</span>
        <ArrowDown :size="15" />
      </button>
    </section>

    <div class="below-hero">
      <svg
        class="below-wave"
        viewBox="0 0 1440 64"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path d="M0 0 H1440 V12 L0 58 Z" fill="#1b704c" />
        <path d="M0 0 H1440 V4 L0 50 Z" fill="#075443" />
        <path
          d="M1440 12 L0 58"
          fill="none"
          stroke="#f4c430"
          stroke-width="5"
          stroke-linecap="round"
          vector-effect="non-scaling-stroke"
        />
      </svg>

      <section id="catalog" class="catalog-shell">
        <div class="filters">
          <div
            class="filter-scroll org-row"
            role="group"
            aria-label="Filter by organization"
          >
            <button
              v-for="option in entityOptions"
              :key="option.key"
              type="button"
              :aria-pressed="selectedEntity === option.key"
              :class="['filter-pill', { selected: selectedEntity === option.key }]"
              @click="setFilter({ entity: option.key })"
            >
              {{ option.label }}
            </button>
          </div>

          <div
            class="filter-scroll type-row"
            role="group"
            aria-label="Filter by type"
          >
            <span class="filter-label">Type</span>

            <button
              type="button"
              :aria-pressed="!selectedType"
              :class="['filter-pill', 'small', { selected: !selectedType }]"
              @click="pickType('')"
            >
              All types
            </button>

            <button
              v-for="type in productTypes"
              :key="type.key"
              type="button"
              :aria-pressed="selectedType === type.key"
              :class="['filter-pill', 'small', { selected: selectedType === type.key }]"
              @click="pickType(type.key)"
            >
              {{ type.label }}
              <span class="count">{{ typeCount(type.key) }}</span>
            </button>
          </div>

          <div
            class="filter-scroll meta-row"
            role="group"
            aria-label="Filter by event and year"
          >
            <span class="filter-label">Event</span>

            <button
              type="button"
              :aria-pressed="!selectedEvent"
              :class="['filter-pill', 'small', { selected: !selectedEvent }]"
              @click="setFilter({ event: '' })"
            >
              All events
            </button>

            <button
              v-for="ev in merchEvents"
              :key="ev.key"
              type="button"
              :aria-pressed="selectedEvent === ev.key"
              :class="['filter-pill', 'small', { selected: selectedEvent === ev.key }]"
              @click="setFilter({ event: selectedEvent === ev.key ? '' : ev.key })"
            >
              {{ ev.label }}
              <span class="count">{{ eventCount(ev.key) }}</span>
            </button>

            <span class="filter-label filter-sep">Year</span>

            <button
              type="button"
              :aria-pressed="!selectedYear"
              :class="['filter-pill', 'small', { selected: !selectedYear }]"
              @click="setFilter({ year: '' })"
            >
              All years
            </button>

            <button
              v-for="yr in merchYears"
              :key="yr.key"
              type="button"
              :aria-pressed="selectedYear === yr.key"
              :class="['filter-pill', 'small', { selected: selectedYear === yr.key }]"
              @click="setFilter({ year: selectedYear === yr.key ? '' : yr.key })"
            >
              {{ yr.label }}
              <span class="count">{{ yearCount(yr.key) }}</span>
            </button>
          </div>
        </div>

        <div v-if="activeEntity" class="entity-banner">
          <div class="entity-banner-info">
            <img
              v-if="activeOrgLogo && failedOrgLogo !== activeEntity.code"
              :src="activeOrgLogo"
              :alt="`${activeEntity.code} logo`"
              class="entity-logo"
              @error="handleOrgLogoError"
            />

            <span
              v-else
              class="entity-monogram"
            >
              {{ activeEntity.code }}
            </span>

            <div>
              <h2>{{ activeEntity.name }}</h2>

              <p>
                <Package :size="15" />
                Pickup: {{ activeEntity.office }}
              </p>
            </div>
          </div>

          <button type="button" @click="setFilter({ entity: 'All' })">
            Clear filter
            <X :size="14" />
          </button>
        </div>

        <div class="catalog-heading">
          <div>
            <span class="eyebrow">THE CATALOG</span>
            <h2>{{ heading }}</h2>
            <p>
              {{ filtered.length }}
              {{ filtered.length === 1 ? 'item' : 'items' }}
              available to order
            </p>
          </div>

          <label class="sort-label">
            Sort by

            <select v-model="sort">
              <option value="featured">Featured</option>
              <option value="price-asc">Price: low to high</option>
              <option value="price-desc">Price: high to low</option>
              <option value="name">Name: A to Z</option>
            </select>

            <ChevronDown :size="16" />
          </label>
        </div>

        <template v-if="filtered.length">
          <div class="product-grid">
            <StudentProductCard
              v-for="item in shown"
              :key="item.id"
              :product="item"
            />
          </div>

          <div v-if="hasMore" class="load-more">
            <CommonButton variant="secondary" @click="loadMore">
              <Plus :size="16" />
              Load more
            </CommonButton>
          </div>
        </template>

        <div v-else class="empty-state">
          <Package />
          <h2>No items found</h2>
          <p>
            Try a different search or choose another college, organization, event, or year.
          </p>
          <CommonButton @click="clearFilters">
            Clear filters
          </CommonButton>
        </div>
      </section>

      <div id="guide" class="guide-anchor">
        <StudentOrderGuide />
      </div>
    </div>
  </div>
</template>

<style scoped>
.catalog-shell,
.guide-anchor {
  width: min(1280px, 92%);
  margin-inline: auto;
  scroll-margin-top: 92px;
}

.below-hero {
  --wave-h: 64px;
  --catalog-top: calc(var(--wave-h) + 36px);

  position: relative;
  margin-top: -1px;
  background-color: #f9fafb;
  padding-bottom: clamp(32px, 3.5vw, 56px);
}

.below-wave {
  position: absolute;
  left: 0;
  right: 0;
  top: 0;
  width: 100%;
  height: var(--wave-h);
  pointer-events: none;
}

.below-hero .catalog-shell,
.below-hero .guide-anchor {
  position: relative;
}

.below-hero .catalog-shell {
  padding-top: var(--catalog-top);
  scroll-margin-top: 92px;
}

.entity-banner-info {
  display: flex;
  align-items: center;
  gap: 16px;
  min-width: 0;
}

.entity-logo {
  width: 60px;
  height: 60px;
  flex: none;
  display: block;
  object-fit: contain;
  border-radius: 14px;
  background: white;
}

.entity-monogram {
  width: 60px;
  height: 60px;
  flex: none;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 14px;
  background: #075443;
  color: white;
  font-size: 13px;
  font-weight: 800;
}

.filters {
  margin-bottom: 4px;
}

.filter-scroll {
  position: relative;
  display: flex;
  flex-wrap: nowrap;
  gap: 10px;
  overflow-x: auto;
  scrollbar-width: none;
  -ms-overflow-style: none;
  mask-image: none !important;
  -webkit-mask-image: none !important;
}

.filter-scroll::-webkit-scrollbar {
  display: none;
}

.filter-scroll::before,
.filter-scroll::after {
  content: none !important;
}

.org-row {
  padding-bottom: 12px;
}

.type-row {
  align-items: center;
  padding-bottom: 12px;
}

.meta-row {
  align-items: center;
  padding-bottom: 24px;
}

.filter-label {
  flex: none;
  padding-right: 4px;
  color: #4b5563;
  font-size: 12px;
  font-weight: 800;
  letter-spacing: 0.1em;
  text-transform: uppercase;
}

.filter-sep {
  margin-left: 8px;
}

.filter-pill {
  flex: none;
  height: 38px;
  padding: 0 16px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 999px;
  border: 1.5px solid #cbd5e1;
  background: #ffffff;
  color: #1e293b;
  font-size: 13px;
  font-weight: 600;
  white-space: nowrap;
  cursor: pointer;
  transition: border-color 0.15s ease, background-color 0.15s ease, color 0.15s ease;
}

.filter-pill:hover:not(.selected) {
  border-color: #075443;
  background: #f0fdf4;
  color: #075443;
}

.filter-pill.selected {
  border-color: #075443;
  background: #075443;
  color: #ffffff;
}

.filter-pill:focus-visible {
  outline: 2px solid #f4c430;
  outline-offset: 2px;
}

.filter-pill.small {
  height: 36px;
  padding: 0 15px;
}

.filter-pill .count {
  margin-left: 8px;
  padding: 1px 7px;
  border-radius: 999px;
  background: rgba(7, 84, 67, 0.1);
  font-size: 11px;
}

.filter-pill.selected .count {
  background: rgba(255, 255, 255, 0.22);
}

.home-hero {
  --gold: #f4c430;
  --bg-y: 85%;

  position: relative;
  min-height: calc(100dvh - 80px);
  display: flex;
  align-items: center;
  overflow: hidden;
  isolation: isolate;
  color: #fff;
}

.hero-bg {
  position: absolute;
  inset: 0;
  z-index: -3;
  background-size: cover;
  background-position: center var(--bg-y);
}

.hero-shade {
  position: absolute;
  inset: 0;
  z-index: -2;
  background:
    linear-gradient(
      90deg,
      rgba(3, 62, 48, 0.97) 0%,
      rgba(4, 72, 56, 0.9) 42%,
      rgba(7, 84, 67, 0.38) 68%,
      rgba(7, 84, 67, 0.05) 100%
    ),
    linear-gradient(
      180deg,
      rgba(0, 0, 0, 0) 55%,
      rgba(3, 62, 48, 0.45) 100%
    );
}

.hero-wave {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: -1;
  width: 100%;
  height: 140px;
}

.hero-inner {
  width: min(1280px, 92%);
  margin: auto;
  padding: 16px 0 116px;
}

.hero-copy {
  max-width: 780px;
}

.eyebrow-line {
  display: flex;
  align-items: center;
  gap: 14px;
  margin-bottom: 8px;
  font-size: 15px;
  font-weight: 700;
  letter-spacing: 0.16em;
}

.eyebrow-line i {
  display: block;
  height: 3px;
  border-radius: 3px;
  background: var(--gold);
}

.eyebrow-line i:first-child {
  width: 54px;
  flex: none;
}

.eyebrow-line i:last-child {
  width: 90px;
  flex: none;
}

.brand-title {
  display: flex;
  align-items: baseline;
  margin: 0 0 16px;
  font-size: clamp(52px, 6vw, 88px);
  font-weight: 800;
  line-height: 1;
  text-shadow: 0 4px 22px rgba(0, 0, 0, 0.35);
}

.uni {
  letter-spacing: -0.04em;
}

.script-wrap {
  position: relative;
  display: inline-block;
  margin-left: 0.04em;
}

.script {
  display: inline-block;
  color: var(--gold);
  font-family: 'Kaushan Script', cursive;
  font-size: 1.12em;
  font-weight: 400;
  line-height: 1.05;
  letter-spacing: 0;
  transform: rotate(-4deg);
}

.swoosh {
  position: absolute;
  left: 2%;
  bottom: -11%;
  width: 98%;
  height: 0.2em;
}

.tagline {
  margin: 0 0 8px;
  font-size: clamp(20px, 2.2vw, 30px);
  font-weight: 800;
  line-height: 1.2;
  white-space: nowrap;
  text-shadow: 0 2px 14px rgba(0, 0, 0, 0.48);
}

.tagline b {
  color: var(--gold);
}

.blurb {
  margin: 0 0 18px;
  max-width: 540px;
  text-wrap: balance;
  font-size: 17px;
  line-height: 1.5;
  text-shadow: 0 2px 10px rgba(0, 0, 0, 0.35);
}

.cta-row {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
}

.cta {
  height: 52px;
  display: inline-flex;
  align-items: center;
  gap: 10px;
  padding: 0 30px;
  border-radius: 999px;
  font-size: 19px;
  font-weight: 800;
  cursor: pointer;
  transition: transform 0.2s ease, background 0.2s ease;
}

.cta:hover {
  transform: translateY(-2px);
}

.cta:focus-visible {
  outline: 2px solid #ffffff;
  outline-offset: 3px;
}

.cta.gold {
  border: 0;
  background: var(--gold);
  color: #0b3d2a;
}

.cta.gold:hover {
  background: #ffd24d;
}

.cta.ghost {
  border: 2px solid rgba(255, 255, 255, 0.85);
  background: rgba(3, 58, 46, 0.6);
  backdrop-filter: blur(6px);
  -webkit-backdrop-filter: blur(6px);
  color: #fff;
}

.cta.ghost:hover {
  background: rgba(3, 58, 46, 0.85);
}

.perks-bar {
  position: absolute;
  left: 50%;
  bottom: 44px;
  transform: translateX(-50%);
  width: min(1280px, 92%);
  min-height: 52px;
  margin: 0;
  padding: 4px 16px;
  list-style: none;
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  align-items: center;
  border: 1.5px solid rgba(244, 196, 48, 0.72);
  border-radius: 999px;
  background: rgba(3, 58, 46, 0.95);
  box-shadow: 0 8px 22px rgba(3, 46, 36, 0.22);
}

.perks-bar li {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding: 8px 14px;
  font-size: 13px;
  font-weight: 600;
  line-height: 1.25;
}

.perks-bar li + li::before {
  content: '';
  position: absolute;
  left: 0;
  top: 24%;
  bottom: 24%;
  width: 1.5px;
  background: rgba(244, 196, 48, 0.55);
}

.perks-bar svg {
  flex: none;
  color: var(--gold);
}

.perk-text {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.scroll-cue {
  position: absolute;
  left: 50%;
  bottom: 10px;
  transform: translateX(-50%);
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 12px;
  border: 0;
  border-radius: 999px;
  background: rgba(3, 58, 46, 0.85);
  color: #f4c430;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.04em;
  cursor: pointer;
  transition: background-color 0.2s ease, transform 0.2s ease;
}

.scroll-cue:hover {
  background: rgba(3, 58, 46, 1);
  transform: translateX(-50%) translateY(2px);
}

.scroll-cue:focus-visible {
  outline: 2px solid #ffffff;
  outline-offset: 2px;
}

@media (min-width: 1001px) and (max-height: 760px) {
  .brand-title {
    font-size: clamp(46px, 5.4vw, 76px);
    margin-bottom: 10px;
  }

  .blurb {
    margin-bottom: 14px;
    font-size: 16px;
  }

  .hero-inner {
    padding: 12px 0 112px;
  }

  .perks-bar {
    bottom: 40px;
  }
}

@media (max-width: 1180px) {
  .perk-text {
    white-space: normal;
  }
}

@media (max-width: 1000px) {
  .home-hero {
    display: block;
    min-height: 0;
  }

  .hero-shade {
    background: linear-gradient(
      180deg,
      rgba(3, 62, 48, 0.9),
      rgba(3, 62, 48, 0.8)
    );
  }

  .hero-inner {
    padding: 40px 0 28px;
  }

  .tagline {
    white-space: normal;
  }

  .perks-bar {
    position: relative;
    left: auto;
    bottom: auto;
    transform: none;
    margin: 0 auto 16px;
    padding: