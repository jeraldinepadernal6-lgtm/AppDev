<script setup lang="ts">
import {
  Check, ChevronDown, ClipboardList, House, LayoutDashboard, LogIn, LogOut, Menu, PackageCheck, Search,
  Store, User, X,
} from '@lucide/vue'
import { demoUsers, entities } from '~/data/mockData'
import { matchesType, productTypes } from '~/data/productTypes'
import { matchesEvent, matchesYear, merchEvents, merchYears } from '~/data/merchFilters'

const route = useRoute()
const store = useStore()
const { role, search, logout, studentOrders, products, user: authUser } = store

const root = ref<HTMLElement | null>(null)
const menu = ref(false) // mobile panel
const shopOpen = ref(false)
const accountOpen = ref(false)

type Key = 'home' | 'shop' | 'order'
const picked = ref<'' | 'shop' | 'order'>('')
const activeKey = computed<Key | ''>(() => {
  if (route.path === '/') return picked.value || 'home'
  if (route.path.startsWith('/products')) return 'shop'
  return ''
})
const currentOf = (key: Key) => {
  if (activeKey.value !== key) return undefined
  return key === 'order' ? 'location' : 'page'
}

const cartCount = computed(() =>
  role.value === 'student' ? studentOrders.value.filter((order) => order.status !== 'Claimed').length : 0,
)

const activeUser = computed(() => {
  if (authUser?.value) return authUser.value
  if (role.value === 'officer') return demoUsers.officer
  if (role.value === 'student') return demoUsers.student
  return null
})

const displayName = computed(
  () => activeUser.value?.fullName ?? 'Account',
)

const firstName = computed(() => {
  if (role.value === 'officer') return 'Officer'
  const raw = activeUser.value?.fullName ?? ''
  return raw.trim().split(/\s+/)[0] ?? ''
})

const closeAll = () => {
  menu.value = false
  shopOpen.value = false
  accountOpen.value = false
}

type Target = string | { path: string; query?: Record<string, string>; hash?: string }
const go = (to: Target) => {
  closeAll()
  return navigateTo(to)
}
const goHome = () => {
  picked.value = ''
  if (route.path === '/') {
    closeAll()
    window.scrollTo({ top: 0, behavior: 'smooth' })
    return
  }
  return go('/')
}
const scrollToId = async (id: string) => {
  if (route.path !== '/') {
    await navigateTo('/')
    await nextTick()
  }
  requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' }))
}
const goHowToOrder = () => {
  picked.value = 'order'
  closeAll()
  return scrollToId('guide')
}

// Shop menu: Type, Organization, Event, and Year
const activeEntity = computed(() =>
  route.path === '/' && typeof route.query.entity === 'string' ? route.query.entity : '',
)
const activeType = computed(() =>
  route.path === '/' && typeof route.query.type === 'string' ? route.query.type : '',
)
const activeEvent = computed(() =>
  route.path === '/' && typeof route.query.event === 'string' ? route.query.event : '',
)
const activeYear = computed(() =>
  route.path === '/' && typeof route.query.year === 'string' ? route.query.year : '',
)

const typeOptions = computed(() =>
  productTypes.map((type) => ({
    key: type.key as string,
    label: type.label as string,
    count: products.value.filter((item) => matchesType(item, type.key)).length,
  })),
)

const orgOptions = computed(() => [
  { key: '', label: 'All Merch', title: 'Every college and organization', count: products.value.length },
  ...entities.map((entity) => ({
    key: entity.code,
    label: entity.code,
    title: entity.name,
    count: products.value.filter((item) => item.entity === entity.code).length,
  })),
])

const eventOptions = computed(() =>
  merchEvents.map((ev) => ({
    key: ev.key,
    label: ev.label,
    count: products.value.filter((item) => matchesEvent(item, ev.key)).length,
  })),
)

const yearOptions = computed(() =>
  merchYears.map((yr) => ({
    key: String(yr.key),
    label: yr.label,
    count: products.value.filter((item) => matchesYear(item, yr.key)).length,
  })),
)

const isTypeChosen = (key: string) => activeType.value === key
const isOrgChosen = (key: string) =>
  key === ''
    ? !activeEntity.value && !activeType.value && !activeEvent.value && !activeYear.value
    : activeEntity.value === key && !activeType.value && !activeEvent.value && !activeYear.value
const isEventChosen = (key: string) => activeEvent.value === key
const isYearChosen = (key: string) => activeYear.value === key

const goCatalog = async (query: Record<string, string>) => {
  picked.value = 'shop'
  closeAll()
  await navigateTo({ path: '/', query })
  await nextTick()
  return scrollToId('catalog')
}

const shopType = (key: string) => goCatalog({ type: key })
const shopOrg = (key: string) => goCatalog(key ? { entity: key } : {})
const shopEvent = (key: string) => goCatalog({ event: key })
const shopYear = (key: string) => goCatalog({ year: key })

const onLogout = () => {
  closeAll()
  return logout('Signed out of your student account.')
}
const toggleShop = () => {
  shopOpen.value = !shopOpen.value
  accountOpen.value = false
}
const toggleAccount = () => {
  accountOpen.value = !accountOpen.value
  shopOpen.value = false
}

const onSearch = async () => {
  if (route.path !== '/') await navigateTo('/')
  document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' })
}

const onDocClick = (event: MouseEvent) => {
  if (root.value && !root.value.contains(event.target as Node)) {
    shopOpen.value = false
    accountOpen.value = false
  }
}
onMounted(() => document.addEventListener('click', onDocClick))
onBeforeUnmount(() => document.removeEventListener('click', onDocClick))
watch(() => route.path, () => {
  closeAll()
  if (route.path !== '/') picked.value = ''
})
</script>

<template>
  <header ref="root" class="site-nav">
    <div class="nav-inner">
      <!-- left: brand lockup -->
      <button class="brand" aria-label="UniMerch, back to the top of the home page" @click="goHome">
        <img class="brand-logo" src="/assets/csu-logo.png" alt="Caraga State University seal" />
        <span class="brand-rule" />
        <span class="brand-merch">UniMerch</span>
      </button>

      <!-- center: primary navigation -->
      <nav :class="['links', { open: menu }]" aria-label="Main navigation">
        <label class="search mobile-search">
          <Search :size="20" />
          <span class="sr-only">Search for merchandise</span>
          <input v-model="search" placeholder="Search for merchandise..." @input="onSearch" />
        </label>

        <button class="link" :aria-current="currentOf('home')" @click="goHome">
          <House :size="20" />Home
        </button>

        <div class="dropdown">
          <button
            class="link"
            :aria-current="currentOf('shop')"
            :aria-expanded="shopOpen"
            aria-haspopup="menu"
            @click.stop="toggleShop"
          >
            <Store :size="20" />Shop <ChevronDown class="chevron" :size="14" />
          </button>
          <div v-if="shopOpen" class="menu wide">
            <div class="menu-cols">
              <div class="menu-col">
                <p class="menu-title">Shop by type</p>
                <button
                  v-for="option in typeOptions"
                  :key="option.key"
                  :disabled="option.count === 0"
                  :aria-current="isTypeChosen(option.key) ? 'true' : undefined"
                  @click="shopType(option.key)"
                >
                  <i class="tick"><Check v-if="isTypeChosen(option.key)" :size="16" /></i>
                  <b>{{ option.label }}</b><span>{{ option.count }} {{ option.count === 1 ? 'item' : 'items' }}</span>
                </button>
              </div>

              <div class="menu-col">
                <p class="menu-title">Shop by organization</p>
                <button
                  v-for="option in orgOptions"
                  :key="option.key || 'all'"
                  :title="option.title"
                  :disabled="option.count === 0"
                  :aria-current="isOrgChosen(option.key) ? 'true' : undefined"
                  @click="shopOrg(option.key)"
                >
                  <i class="tick"><Check v-if="isOrgChosen(option.key)" :size="16" /></i>
                  <b>{{ option.label }}</b><span>{{ option.count }} {{ option.count === 1 ? 'item' : 'items' }}</span>
                </button>
              </div>

              <div class="menu-col">
                <p class="menu-title">Shop by event</p>
                <button
                  v-for="option in eventOptions"
                  :key="option.key"
                  :disabled="option.count === 0"
                  :aria-current="isEventChosen(option.key) ? 'true' : undefined"
                  @click="shopEvent(option.key)"
                >
                  <i class="tick"><Check v-if="isEventChosen(option.key)" :size="16" /></i>
                  <b>{{ option.label }}</b><span>{{ option.count }} {{ option.count === 1 ? 'item' : 'items' }}</span>
                </button>

                <p class="menu-title menu-sub-title">Shop by year</p>
                <button
                  v-for="option in yearOptions"
                  :key="option.key"
                  :disabled="option.count === 0"
                  :aria-current="isYearChosen(option.key) ? 'true' : undefined"
                  @click="shopYear(option.key)"
                >
                  <i class="tick"><Check v-if="isYearChosen(option.key)" :size="16" /></i>
                  <b>{{ option.label }}</b><span>{{ option.count }} {{ option.count === 1 ? 'item' : 'items' }}</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        <button class="link" :aria-current="currentOf('order')" @click="goHowToOrder">
          <ClipboardList :size="20" />How to Order
        </button>
      </nav>

      <!-- right: search, account, my orders -->
      <div class="tools">
        <label class="search">
          <Search :size="20" />
          <span class="sr-only">Search for merchandise</span>
          <input v-model="search" placeholder="Search for merchandise..." @input="onSearch" />
        </label>

        <button v-if="!role || role === 'guest'" class="login-btn" @click="go('/login')">
          <LogIn :size="20" /><span class="label">Log In</span>
        </button>
        <div v-else class="dropdown">
          <button
            class="account"
            :aria-label="'Account menu for ' + displayName"
            aria-haspopup="menu"
            :aria-expanded="accountOpen"
            @click.stop="toggleAccount"
          >
            <User :size="20" /><span class="name">{{ firstName || displayName }}</span><ChevronDown class="chevron" :size="14" />
          </button>
          <div v-if="accountOpen" class="menu right">
            <p class="who">Signed in as {{ displayName }}</p>
            <template v-if="role === 'student'">
              <button @click="go('/profile')"><User :size="17" />Profile</button>
            </template>
            <button v-else @click="go('/officer')"><LayoutDashboard :size="17" />Officer dashboard</button>
            <button @click="onLogout"><LogOut :size="17" />Log Out</button>
          </div>
        </div>

        <button
          v-if="role === 'student'"
          class="round"
          title="My Orders"
          :aria-label="'My orders, ' + cartCount + ' in progress'"
          :aria-current="route.path === '/my-orders' ? 'page' : undefined"
          @click="go('/my-orders')"
        >
          <PackageCheck :size="22" />
          <span v-if="cartCount > 0" class="badge">{{ cartCount }}</span>
        </button>
      </div>

      <button class="burger" aria-label="Toggle menu" :aria-expanded="menu" @click.stop="menu = !menu">
        <X v-if="menu" />
        <Menu v-else />
      </button>
    </div>
  </header>
</template>

<style scoped>
.site-nav {
  --green: #075443;
  --press: #04382d;
  --gold: #f4c430;
  position: sticky;
  top: 0;
  z-index: 60;
  background: #ffffff;
  border-bottom: 1px solid #eef0ee;
}
.nav-inner {
  width: min(1280px, 92%);
  height: 80px;
  margin: auto;
  padding: 0;
  display: flex;
  align-items: center;
  gap: 24px;
}

.brand {
  flex: none;
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 4px 0;
  border: 0;
  border-radius: 12px;
  background: none;
  text-align: left;
}
.brand-logo { width: 58px; height: 58px; object-fit: contain; }
.brand-rule { width: 2px; height: 48px; background: var(--green); opacity: 0.85; }
.brand-merch { color: var(--green); font-size: 30px; font-weight: 800; line-height: 1; letter-spacing: -0.03em; }

.links {
  display: flex;
  align-items: center;
  gap: 6px;
  margin: 0 auto;
}

.link {
  position: relative;
  height: 48px;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 0 18px;
  border: 0;
  border-radius: 999px;
  background: transparent;
  color: var(--green);
  font-size: 15px;
  font-weight: 600;
  white-space: nowrap;
  transition: background 0.15s ease, color 0.15s ease;
}
.link svg {
  color: var(--green);
  transition: color 0.15s ease, transform 0.15s ease;
}

.link::after,
.round::after,
.account::after {
  content: '';
  position: absolute;
  bottom: 6px;
  height: 3px;
  border-radius: 3px;
  background: var(--indicator, var(--gold));
  transform: scaleX(0);
  transition: transform 0.18s ease;
}
.link::after { left: 18px; right: 18px; }

@media (hover: hover) and (pointer: fine) {
  .link:hover {
    background: var(--green);
    color: #ffffff;
  }
  .link:hover svg { color: var(--gold); }
}
.link:focus-visible {
  background: var(--green);
  color: #ffffff;
  outline: 3px solid var(--green);
  outline-offset: 3px;
}
.link:focus-visible svg { color: var(--gold); }
.link[aria-current],
.link[aria-expanded='true'] {
  background: var(--green);
  color: #ffffff;
}
.link[aria-current] svg,
.link[aria-expanded='true'] svg { color: var(--gold); }
.link[aria-current]::after { transform: scaleX(1); }
.link[aria-expanded='true'] .chevron { transform: rotate(180deg); }

@media (hover: hover) and (pointer: fine) {
  .site-nav:has(.link:hover, .round:hover, .login-btn:hover, .account:hover, .menu:hover, .burger:hover)
    :is(
      .links > .link[aria-current],
      .dropdown:not(:hover) > .link[aria-current],
      .dropdown:not(:hover) > .link[aria-expanded='true']
    ):not(:hover) {
    --indicator: var(--green);
    background: transparent;
    color: var(--green);
  }
  .site-nav:has(.link:hover, .round:hover, .login-btn:hover, .account:hover, .menu:hover, .burger:hover)
    :is(
      .links > .link[aria-current],
      .dropdown:not(:hover) > .link[aria-current],
      .dropdown:not(:hover) > .link[aria-expanded='true']
    ):not(:hover) svg {
    color: var(--green);
  }
  .site-nav:has(.link:hover, .round:hover, .login-btn:hover, .account:hover, .menu:hover, .burger:hover)
    :is(.dropdown:not(:hover) > .account[aria-expanded='true'], .round[aria-current]):not(:hover) {
    --indicator: var(--green);
    border-color: #d9dedb;
    background: #f6f7f6;
    color: var(--green);
  }
  .site-nav:has(.link:hover, .round:hover, .login-btn:hover, .account:hover, .menu:hover, .burger:hover)
    :is(.dropdown:not(:hover) > .account[aria-expanded='true'], .round[aria-current]):not(:hover) svg {
    color: var(--green);
  }
}
.link:active {
  background: var(--press);
  color: #ffffff;
}
.link:active svg { color: var(--gold); }

.tools { flex: none; display: flex; align-items: center; gap: 12px; }
.search {
  width: clamp(190px, 17vw, 300px);
  height: 52px;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 0 18px;
  border: 1.5px solid #d9dedb;
  border-radius: 999px;
  background: #f6f7f6;
  color: var(--green);
}
.search:focus-within {
  border-color: var(--green);
  box-shadow: 0 0 0 3px rgba(7, 84, 67, 0.18);
}
.search input {
  flex: 1;
  min-width: 0;
  height: 100%;
  min-height: 0;
  padding: 0;
  border: 0;
  border-radius: 0;
  outline: 0;
  background: transparent;
  color: #1f2937;
  font-size: 15px;
}

.round {
  position: relative;
  width: 52px;
  height: 52px;
  display: grid;
  place-items: center;
  border: 1.5px solid #d9dedb;
  border-radius: 50%;
  background: #f6f7f6;
  color: var(--green);
  transition: background 0.15s ease, color 0.15s ease, border-color 0.15s ease;
}
.round::after { left: 50%; width: 18px; margin-left: -9px; bottom: 7px; }
@media (hover: hover) and (pointer: fine) {
  .round:hover {
    border-color: var(--green);
    background: var(--green);
    color: var(--gold);
  }
}
.round:focus-visible {
  border-color: var(--green);
  background: var(--green);
  color: var(--gold);
  outline: 3px solid var(--green);
  outline-offset: 3px;
}
.round[aria-expanded='true'],
.round[aria-current] {
  border-color: var(--green);
  background: var(--green);
  color: var(--gold);
}
.round[aria-expanded='true']::after,
.round[aria-current]::after { transform: scaleX(1); }
.round:active {
  border-color: var(--press);
  background: var(--press);
  color: var(--gold);
}

.login-btn,
.account {
  position: relative;
  height: 52px;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 0 20px;
  border: 1.5px solid #d9dedb;
  border-radius: 999px;
  background: #f6f7f6;
  color: var(--green);
  font-size: 15px;
  font-weight: 700;
  white-space: nowrap;
  transition: background 0.15s ease, color 0.15s ease, border-color 0.15s ease;
}
.account::after { left: 18px; right: 18px; }
@media (hover: hover) and (pointer: fine) {
  .login-btn:hover,
  .account:hover {
    border-color: var(--green);
    background: var(--green);
    color: #ffffff;
  }
  .login-btn:hover svg,
  .account:hover svg { color: var(--gold); }
}
.login-btn:focus-visible,
.account:focus-visible {
  border-color: var(--green);
  background: var(--green);
  color: #ffffff;
  outline: 3px solid var(--green);
  outline-offset: 3px;
}
.login-btn:focus-visible svg,
.account:focus-visible svg { color: var(--gold); }
.account[aria-expanded='true'] {
  border-color: var(--green);
  background: var(--green);
  color: #ffffff;
}
.account[aria-expanded='true'] svg { color: var(--gold); }
.account[aria-expanded='true']::after { transform: scaleX(1); }
.account[aria-expanded='true'] .chevron { transform: rotate(180deg); }
.login-btn:active,
.account:active {
  border-color: var(--press);
  background: var(--press);
  color: #ffffff;
}
.login-btn:active svg,
.account:active svg { color: var(--gold); }
.badge {
  position: absolute;
  top: -7px;
  right: -7px;
  min-width: 24px;
  height: 24px;
  padding: 0 5px;
  display: grid;
  place-items: center;
  border: 2px solid var(--green);
  border-radius: 999px;
  background: var(--gold);
  color: var(--green);
  font-size: 12px;
  font-weight: 800;
}
.search input::placeholder {
  color: #566270;
  opacity: 1;
}
.mobile-search { display: none; }

.dropdown { position: relative; }
.menu {
  position: absolute;
  top: calc(100% + 10px);
  left: 0;
  z-index: 70;
  min-width: 280px;
  max-height: 360px;
  overflow: auto;
  padding: 8px;
  background: #ffffff;
  border: 1px solid #e5e7eb;
  border-radius: 16px;
  box-shadow: 0 18px 40px rgba(6, 78, 59, 0.14);
}
.menu.right { left: auto; right: 0; min-width: 220px; }
.menu.wide { min-width: 780px; max-height: none; overflow: visible; padding: 10px 14px 14px; }
.menu-cols { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 0 22px; }
.menu-col + .menu-col { padding-left: 22px; border-left: 1px solid #e5e7eb; }
.menu-sub-title { margin-top: 10px; padding-top: 10px; border-top: 1px solid #f1f5f9; }
.menu.wide button { padding: 8px 12px; }
.menu button {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 12px;
  border: 0;
  border-radius: 10px;
  background: transparent;
  color: var(--green);
  font-size: 14px;
  text-align: left;
  transition: background 0.15s ease, color 0.15s ease;
}
.menu button svg { flex: none; color: var(--green); }
.menu b { color: var(--green); }
.menu span { margin-left: auto; color: #4b5563; font-size: 12px; }
.menu .tick { width: 16px; height: 16px; flex: none; display: inline-flex; }
.menu-title {
  margin: 0;
  padding: 8px 12px 6px;
  color: #4b5563;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}
.menu button:disabled { cursor: not-allowed; opacity: 0.5; }
@media (hover: hover) and (pointer: fine) {
  .menu button:not(:disabled):hover {
    background: var(--green);
    color: #ffffff;
  }
  .menu button:not(:disabled):hover svg,
  .menu button:not(:disabled):hover b { color: var(--gold); }
  .menu button:not(:disabled):hover span { color: #d1fae5; }
}
.menu button:focus-visible {
  background: var(--green);
  color: #ffffff;
  outline: 3px solid var(--green);
  outline-offset: 2px;
}
.menu button:focus-visible svg,
.menu button:focus-visible b { color: var(--gold); }
.menu button:focus-visible span { color: #d1fae5; }
.menu button:not(:disabled):active {
  background: var(--press);
  color: #ffffff;
}
.menu button:not(:disabled):active svg,
.menu button:not(:disabled):active b { color: var(--gold); }
.menu button:not(:disabled):active span { color: #d1fae5; }
.who { margin: 0; padding: 8px 12px; color: #4b5563; font-size: 12px; }

.brand:focus-visible,
.burger:focus-visible {
  outline: 3px solid var(--green);
  outline-offset: 2px;
}

.burger {
  display: none;
  width: 48px;
  height: 48px;
  place-items: center;
  border: 0;
  border-radius: 12px;
  background: #e8f3ef;
  color: var(--green);
  transition: background 0.15s ease, color 0.15s ease;
}
@media (hover: hover) and (pointer: fine) {
  .burger:hover { background: var(--green); color: var(--gold); }
}
.burger[aria-expanded='true'] { background: var(--green); color: var(--gold); }
.burger:active { background: var(--press); color: var(--gold); }

@media (max-width: 1279px) {
  .nav-inner { gap: 14px; }
  .burger { display: grid; }
  .tools { margin-left: auto; }
  .links {
    position: absolute;
    left: 0;
    right: 0;
    top: 100%;
    display: none;
    flex-direction: column;
    align-items: stretch;
    gap: 4px;
    margin: 0;
    padding: 14px 16px 18px;
    background: #ffffff;
    border-bottom: 1px solid #e5e7eb;
    box-shadow: 0 18px 30px rgba(6, 78, 59, 0.1);
  }
  .links.open { display: flex; }
  .link { justify-content: flex-start; }
  .link::after { left: 18px; right: auto; width: 28px; }
  .links .menu.wide { min-width: 0; padding: 4px 0 0; }
  .links .menu {
    position: static;
    max-height: 320px;
    margin-top: 4px;
    border: 0;
    box-shadow: none;
  }
  .search { width: 220px; }
}

@media (max-width: 760px) {
  .brand-rule { display: none; }
  .search { width: 160px; }
}

@media (max-width: 700px) {
  .menu-cols { grid-template-columns: 1fr; }
  .menu-col + .menu-col { margin-top: 8px; padding: 8px 0 0; border-left: 0; border-top: 1px solid #e5e7eb; }
}

@media (max-width: 600px) {
  .nav-inner { width: calc(100% - 28px); }
}

@media (max-width: 560px) {
  .login-btn,
  .account { padding: 0 14px; }
  .login-btn .label,
  .account .name { display: none; }
  .tools .search { display: none; }
  .mobile-search { display: flex; width: 100%; margin-bottom: 6px; }
}

@media (prefers-reduced-motion: reduce) {
  .link,
  .link svg,
  .link::after,
  .round,
  .round::after,
  .login-btn,
  .account,
  .account::after,
  .menu button,
  .burger { transition: none; }
}
</style>