<script setup lang="ts">
import {
  AlertTriangle,
  Bell,
  ChevronDown,
  Clock,
  ExternalLink,
  Home,
  LogOut,
  Menu,
  MessageSquare,
  Package,
  RotateCcw,
  Search,
  ShoppingBag,
  Tag,
  X,
} from '@lucide/vue'
import { totalStock } from '~/utils/constants'
import type { OfficerTab } from '~/types'

const emit = defineEmits<{
  (e: 'logoutClick'): void
}>()

const route = useRoute()
const auth = useAuth()
const { user, entity, products, orders, officerTab: tab, logout: storeLogout, toast } = useStore()

const searchQuery = useState<string>('officer-search', () => '')
const activeSection = useState<OfficerTab | 'dashboard'>('officer-nav-section', () => 'dashboard')
const mobileOpen = ref(false)
const profileMenuOpen = ref(false)
const notifMenuOpen = ref(false)
const avatarLoadError = ref(false)

const entityLabel = computed(() => {
  const u = (auth.user.value || user.value) as
    | { entity?: string; org?: string; organization?: string; college?: string }
    | null
    | undefined
  return (
    u?.entity?.trim() ||
    u?.org?.trim() ||
    u?.organization?.trim() ||
    u?.college?.trim() ||
    entity.value ||
    'CCIS'
  )
})

const orgLogoSrc = computed(() => {
  const slug = entityLabel.value.toLowerCase().trim()
  const ext = slug === 'cofes' ? 'jpg' : 'png'
  return `/assets/orgs/${slug}.${ext}`
})

watch(entityLabel, () => {
  avatarLoadError.value = false
})

const officerInitials = computed(() => entityLabel.value.slice(0, 2).toUpperCase())

// Live notifications computed from store orders & inventory
const entityProducts = computed(() => products.value.filter((p) => p.entity === entity.value))
const entityOrders = computed(() =>
  orders.value.filter((o) => entityProducts.value.some((p) => p.id === o.productId)),
)

interface NavNotification {
  id: string
  title: string
  detail: string
  target: OfficerTab
  tone: 'amber' | 'red' | 'green'
  icon: any
}

const notifications = computed<NavNotification[]>(() => {
  const list: NavNotification[] = []

  const pendingCount = entityOrders.value.filter(
    (o) => o.status === 'Pending Verification' && o.refund?.status !== 'Requested' && o.refund?.status !== 'Refunded',
  ).length
  if (pendingCount > 0) {
    list.push({
      id: 'pending-orders',
      title: `${pendingCount} ${pendingCount === 1 ? 'order' : 'orders'} pending verification`,
      detail: 'Review payment receipts to approve for pickup.',
      target: 'orders',
      tone: 'amber',
      icon: Clock,
    })
  }

  const refundCount = entityOrders.value.filter((o) => o.refund?.status === 'Requested').length
  if (refundCount > 0) {
    list.push({
      id: 'refund-requests',
      title: `${refundCount} ${refundCount === 1 ? 'refund request' : 'refund requests'}`,
      detail: 'Action required in Orders management.',
      target: 'orders',
      tone: 'red',
      icon: RotateCcw,
    })
  }

  const lowOrOut = entityProducts.value.filter((p) => totalStock(p) <= 5)
  for (const item of lowOrOut) {
    const stock = totalStock(item)
    list.push({
      id: `stock-${item.id}`,
      title: stock === 0 ? `${item.name} is sold out` : `${item.name} is low on stock (${stock} left)`,
      detail: 'Click to restock in Inventory.',
      target: 'inventory',
      tone: stock === 0 ? 'red' : 'amber',
      icon: AlertTriangle,
    })
  }

  return list
})

const navItems: { key: OfficerTab | 'dashboard'; label: string; icon: any }[] = [
  { key: 'dashboard', label: 'Dashboard', icon: Home },
  { key: 'inventory', label: 'Inventory', icon: Package },
  { key: 'products', label: 'Products', icon: Tag },
  { key: 'orders', label: 'Orders', icon: ShoppingBag },
  { key: 'feedback', label: 'Feedback', icon: MessageSquare },
]

const selectNav = async (key: OfficerTab | 'dashboard') => {
  mobileOpen.value = false
  notifMenuOpen.value = false
  profileMenuOpen.value = false
  activeSection.value = key
  if (route.path !== '/officer') {
    await navigateTo('/officer')
  }
  tab.value = key === 'dashboard' ? 'orders' : key
}

// the layout shows an "are you sure?" box before logging out
const requestLogout = inject<() => void>('requestOfficerLogout')
const askLogout = () => {
  profileMenuOpen.value = false
  mobileOpen.value = false
  emit('logoutClick')
  return requestLogout ? requestLogout() : onOfficerLogoutClick()
}

const toggleNotifMenu = () => {
  profileMenuOpen.value = false
  notifMenuOpen.value = !notifMenuOpen.value
}

const toggleProfileMenu = () => {
  notifMenuOpen.value = false
  profileMenuOpen.value = !profileMenuOpen.value
}

const isActiveNav = (key: OfficerTab | 'dashboard') => {
  return activeSection.value === key
}

const goStore = () => {
  mobileOpen.value = false
  notifMenuOpen.value = false
  profileMenuOpen.value = false
  return navigateTo('/')
}

const onOfficerLogoutClick = async () => {
  mobileOpen.value = false
  profileMenuOpen.value = false
  notifMenuOpen.value = false

  // Clear both useStore() and useAuth() states & token cookie
  if (typeof storeLogout === 'function') {
    storeLogout()
  }
  user.value = null
  auth.token.value = null
  auth.user.value = null

  toast('Logged out.')
  await navigateTo('/login', { replace: true })
}
</script>

<template>
  <!-- Mobile Drawer Overlay -->
  <div v-if="mobileOpen" class="sidebar-backdrop" @click="mobileOpen = false" />

  <!-- Left Dark-Green Sidebar -->
  <aside class="officer-sidebar" :class="{ open: mobileOpen }">
    <div class="sidebar-top">
      <div class="sidebar-brand">
        <button type="button" class="brand-button" @click="selectNav('dashboard')">
          <CommonLogo inverse />
        </button>
        <button type="button" class="close-drawer" aria-label="Close sidebar" @click="mobileOpen = false">
          <X :size="20" />
        </button>
      </div>

      <nav class="sidebar-links" aria-label="Officer navigation">
        <button
          v-for="item in navItems"
          :key="item.key"
          type="button"
          class="sidebar-link"
          :class="{ active: isActiveNav(item.key) }"
          @click="selectNav(item.key)"
        >
          <component :is="item.icon" :size="19" />
          <span>{{ item.label }}</span>
        </button>
      </nav>
    </div>

    <!-- Decorative CSU Green & Gold Wave Accent -->
    <div class="sidebar-wave" aria-hidden="true">
      <svg viewBox="0 0 240 165" preserveAspectRatio="none">
        <path d="M0,18 C75,38 145,105 240,128 L240,165 L0,165 Z" fill="#18602c" opacity="0.7" />
        <path d="M0,45 C80,55 150,115 240,136 L240,165 L0,165 Z" fill="#3a8634" opacity="0.85" />
        <path d="M0,78 C78,74 152,126 240,145 L240,165 L0,165 Z" fill="#f5d547" />
        <path d="M0,96 C82,92 156,138 240,154 L240,165 L0,165 Z" fill="#063018" />
        <path d="M0,134 C82,112 162,136 240,165 L0,165 Z" fill="#0d4a26" />
      </svg>
    </div>
  </aside>

  <!-- Top Utility Header -->
  <header class="officer-topbar">
    <div class="topbar-left">
      <button
        type="button"
        class="mobile-menu-btn"
        aria-label="Open menu"
        @click="mobileOpen = true"
      >
        <Menu :size="20" />
      </button>

      <div class="topbar-search">
        <Search :size="16" class="search-icon" />
        <input
          v-model="searchQuery"
          type="text"
          class="topbar-search-input"
          placeholder="Search products..."
          aria-label="Search products"
        />
      </div>
    </div>

    <div class="topbar-right">
      <button type="button" class="view-store-btn" @click="goStore">
        <ExternalLink :size="16" />
        <span>View Store</span>
      </button>

      <!-- Notifications Bell + Popover -->
      <div class="notif-wrap">
        <button
          type="button"
          class="notif-btn"
          aria-label="Notifications"
          :aria-expanded="notifMenuOpen"
          @click="toggleNotifMenu"
        >
          <Bell :size="19" />
          <span v-if="notifications.length > 0" class="notif-dot" />
        </button>

        <div v-if="notifMenuOpen" class="notif-dropdown">
          <div class="notif-dropdown-header">
            <strong>Notifications</strong>
            <span class="notif-badge">{{ notifications.length }}</span>
          </div>

          <div v-if="notifications.length" class="notif-list">
            <button
              v-for="item in notifications"
              :key="item.id"
              type="button"
              class="notif-item"
              @click="selectNav(item.target)"
            >
              <span class="notif-item-icon" :class="item.tone">
                <component :is="item.icon" :size="15" />
              </span>
              <span class="notif-item-text">
                <b>{{ item.title }}</b>
                <small>{{ item.detail }}</small>
              </span>
            </button>
          </div>

          <p v-else class="notif-empty">You're all caught up! No pending alerts.</p>
        </div>
      </div>

      <!-- Profile Menu with Org Logo -->
      <div class="profile-wrap">
        <button type="button" class="profile-btn" @click="toggleProfileMenu">
          <img
            v-if="!avatarLoadError"
            :src="orgLogoSrc"
            :alt="`${entityLabel} logo`"
            class="avatar-logo"
            @error="avatarLoadError = true"
          />
          <span v-else class="avatar-circle">{{ officerInitials }}</span>
          <span class="profile-name">{{ entityLabel }} Officer</span>
          <ChevronDown :size="16" />
        </button>

        <div v-if="profileMenuOpen" class="profile-dropdown">
          <button type="button" class="dropdown-logout" @click="askLogout">
            <LogOut :size="16" />
            <span>Log Out</span>
          </button>
        </div>
      </div>
    </div>
  </header>
</template>

<style scoped>
.officer-sidebar {
  position: fixed;
  top: 0;
  left: 0;
  bottom: 0;
  width: 240px;
  background: linear-gradient(180deg, #0b4624 0%, #07331a 100%);
  color: #fff;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  padding: 22px 14px 0;
  z-index: 40;
  overflow: hidden;
}

.sidebar-top {
  position: relative;
  z-index: 2;
}

.sidebar-brand {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 4px 8px 24px;
}

.brand-button {
  background: transparent;
  border: 0;
  cursor: pointer;
  padding: 0;
}

.close-drawer {
  display: none;
  background: transparent;
  border: 0;
  color: #fff;
  cursor: pointer;
}

.sidebar-links {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.sidebar-link {
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
  padding: 12px 16px;
  border: 0;
  border-radius: 999px;
  background: transparent;
  color: rgba(255, 255, 255, 0.88);
  font-size: 15px;
  font-weight: 500;
  cursor: pointer;
  text-align: left;
  transition: background 0.15s ease, color 0.15s ease;
}

.sidebar-link:hover {
  background: rgba(255, 255, 255, 0.1);
  color: #fff;
}

.sidebar-link.active {
  background: #f5d558;
  color: #0b3b1e;
  font-weight: 700;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.18);
}

.sidebar-wave {
  position: relative;
  width: calc(100% + 28px);
  margin-left: -14px;
  height: 155px;
  flex-shrink: 0;
  pointer-events: none;
}

.sidebar-wave svg {
  display: block;
  width: 100%;
  height: 100%;
}

.officer-topbar {
  position: sticky;
  top: 0;
  z-index: 30;
  margin-left: 240px;
  height: 68px;
  background: #ffffff;
  border-bottom: 1px solid #e5ebe7;
  padding: 0 28px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}

.topbar-left {
  display: flex;
  align-items: center;
  gap: 12px;
  flex: 1;
}

.mobile-menu-btn {
  display: none;
  border: 1px solid #dce3df;
  background: #fff;
  border-radius: 10px;
  padding: 8px;
  cursor: pointer;
}

.topbar-search {
  display: flex;
  align-items: center;
  gap: 10px;
  background: #f2f5f3;
  border: 1px solid #e3e9e5;
  border-radius: 999px;
  height: 40px;
  padding: 0 16px;
  width: 100%;
  max-width: 360px;
  transition: border-color 0.15s ease, background 0.15s ease;
}

.topbar-search:focus-within {
  background: #ffffff;
  border-color: #0d4a27;
}

.search-icon {
  color: #6b7b72;
  flex-shrink: 0;
}

.topbar-search-input {
  border: 0 !important;
  background: transparent !important;
  box-shadow: none !important;
  outline: none !important;
  height: 36px !important;
  min-height: 0 !important;
  padding: 0 !important;
  margin: 0 !important;
  width: 100%;
  font-size: 14px;
  color: #162b1f;
}

.topbar-right {
  display: flex;
  align-items: center;
  gap: 14px;
}

.view-store-btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  background: #0d4a27;
  color: #fff;
  border: 0;
  border-radius: 999px;
  padding: 9px 18px;
  font-size: 13.5px;
  font-weight: 600;
  cursor: pointer;
}

.view-store-btn:hover {
  background: #09381d;
}

.notif-wrap {
  position: relative;
}

.notif-btn {
  position: relative;
  border: 0;
  background: transparent;
  color: #2c3e35;
  padding: 8px;
  border-radius: 999px;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.notif-btn:hover {
  background: #f2f5f3;
}

.notif-dot {
  position: absolute;
  top: 7px;
  right: 8px;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #e11d48;
  border: 1.5px solid #ffffff;
}

.notif-dropdown {
  position: absolute;
  right: 0;
  top: calc(100% + 10px);
  width: 310px;
  background: #ffffff;
  border: 1px solid #e2e8e4;
  border-radius: 14px;
  box-shadow: 0 14px 32px rgba(0, 0, 0, 0.12);
  overflow: hidden;
  z-index: 50;
}

.notif-dropdown-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 16px;
  border-bottom: 1px solid #edf2ef;
  font-size: 13.5px;
  color: #162b1f;
}

.notif-badge {
  background: #eaf4ee;
  color: #0d5c2f;
  font-size: 11.5px;
  font-weight: 700;
  padding: 2px 8px;
  border-radius: 999px;
}

.notif-list {
  display: flex;
  flex-direction: column;
  max-height: 280px;
  overflow-y: auto;
}

.notif-item {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  width: 100%;
  padding: 11px 16px;
  border: 0;
  border-bottom: 1px solid #f2f5f3;
  background: #ffffff;
  text-align: left;
  cursor: pointer;
}

.notif-item:last-child {
  border-bottom: 0;
}

.notif-item:hover {
  background: #f7faf8;
}

.notif-item-icon {
  width: 28px;
  height: 28px;
  border-radius: 8px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  margin-top: 1px;
}

.notif-item-icon.amber {
  background: #fef6e0;
  color: #d98a00;
}

.notif-item-icon.red {
  background: #fee2e2;
  color: #dc2626;
}

.notif-item-icon.green {
  background: #eaf4ee;
  color: #0d5c2f;
}

.notif-item-text {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.notif-item-text b {
  font-size: 13px;
  font-weight: 600;
  color: #162b1f;
}

.notif-item-text small {
  font-size: 12px;
  color: #5c6e64;
}

.notif-empty {
  margin: 0;
  padding: 20px 16px;
  text-align: center;
  font-size: 13px;
  color: #6a7c72;
}

.profile-wrap {
  position: relative;
}

.profile-btn {
  display: inline-flex;
  align-items: center;
  gap: 9px;
  border: 0;
  background: transparent;
  cursor: pointer;
  padding: 4px 6px;
  border-radius: 999px;
}

.avatar-logo {
  width: 34px;
  height: 34px;
  border-radius: 50%;
  object-fit: cover;
  background: #ffffff;
  border: 1.5px solid #dce5e0;
  flex-shrink: 0;
}

.avatar-circle {
  width: 34px;
  height: 34px;
  border-radius: 50%;
  background: #0d4a27;
  color: #fff;
  font-size: 12px;
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.profile-name {
  font-size: 14px;
  font-weight: 600;
  color: #162b1f;
}

.profile-dropdown {
  position: absolute;
  right: 0;
  top: calc(100% + 8px);
  background: #fff;
  border: 1px solid #e2e8e4;
  border-radius: 12px;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.1);
  padding: 6px;
  min-width: 150px;
  z-index: 50;
}

.dropdown-logout {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  padding: 9px 12px;
  border: 0;
  background: transparent;
  color: #b91c1c;
  font-size: 14px;
  font-weight: 600;
  border-radius: 8px;
  cursor: pointer;
}

.dropdown-logout:hover {
  background: #fef2f2;
}

@media (max-width: 960px) {
  .officer-sidebar {
    transform: translateX(-100%);
    transition: transform 0.2s ease;
  }
  .officer-sidebar.open {
    transform: translateX(0);
  }
  .close-drawer,
  .mobile-menu-btn {
    display: inline-flex;
  }
  .sidebar-brand {
    justify-content: space-between;
  }
  .officer-topbar {
    margin-left: 0;
    padding: 0 16px;
  }
  .sidebar-backdrop {
    position: fixed;
    inset: 0;
    background: rgba(0, 0, 0, 0.45);
    z-index: 35;
  }
}
</style>