<script setup lang="ts">
import { ArrowUp, Clock, MapPin, Wallet } from '@lucide/vue'
import { productTypes } from '~/data/productTypes'
import type { ProductTypeKey } from '~/data/productTypes'

/** Role-aware footer. Pass `officer` for the compact officer version. */
defineProps<{ officer?: boolean }>()

const route = useRoute()
const { role } = useStore()
const year = new Date().getFullYear()

const toTop = () => window.scrollTo({ top: 0, behavior: 'smooth' })
const go = (path: string) => navigateTo(path)
const goHome = async () => {
  if (route.path === '/') return toTop()
  await navigateTo('/')
}
// scroll to a section of the home page without putting #hash in the address bar
const scrollToId = async (id: string) => {
  if (route.path !== '/') {
    await navigateTo('/')
    await nextTick()
  }
  requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' }))
}
const openType = async (key: ProductTypeKey) => {
  await navigateTo({ path: '/', query: { type: key } })
  await nextTick()
  return scrollToId('catalog')
}
</script>

<template>
  <footer v-if="officer" class="officer-footer">
    <CommonLogo inverse />
    <span>Caraga State University · Campus Merch Order System · Prototype</span>
  </footer>

  <footer v-else class="site-footer">
    <!-- wave on top: same colors as the hero and the template -->
    <svg class="foot-wave" viewBox="0 0 1440 210" preserveAspectRatio="none" aria-hidden="true">
      <path d="M0 164 C740 124 1140 24 1440 14 V210 H0 Z" fill="#1b704c" />
      <path d="M0 180 C740 140 1140 40 1440 30 V210 H0 Z" fill="#075443" />
      <path d="M0 196 C740 156 1140 56 1440 46 V210 H0 Z" fill="#043a2f" />
      <path
        d="M0 164 C740 124 1140 24 1440 14"
        fill="none"
        stroke="#f4c430"
        stroke-width="5"
        stroke-linecap="round"
        vector-effect="non-scaling-stroke"
      />
    </svg>

    <div class="foot-inner">
      <section class="foot-brand">
        <div class="lockup">
          <span class="seal"><img src="/assets/csu-logo.png" alt="Caraga State University seal" /></span>
          <span class="rule" />
          <span class="merch">Uni<em>Merch</em></span>
        </div>
        <p class="blurb">
          Official campus merchandise, exclusive to currently enrolled CSU Main Campus students.
        </p>
      </section>

      <nav class="foot-col" aria-label="Shop by type">
        <h3>Shop by type</h3>
        <ul>
          <li v-for="type in productTypes" :key="type.key">
            <button class="flink" @click="openType(type.key)">{{ type.label }}</button>
          </li>
        </ul>
      </nav>

      <nav class="foot-col" aria-label="Quick links">
        <h3>Quick links</h3>
        <ul>
          <li><button class="flink" @click="goHome">Home</button></li>
          <li><button class="flink" @click="scrollToId('guide')">How to order</button></li>
          <li v-if="role !== 'guest'"><button class="flink" @click="go('/my-orders')">Track order</button></li>
          <li v-if="role === 'guest'"><button class="flink" @click="go('/login')">Log in</button></li>
        </ul>
      </nav>

      <section class="foot-col">
        <h3>Pickup &amp; payment</h3>
        <ul class="facts">
          <li><MapPin :size="18" /><span>Claim your order at your college or organization's office</span></li>
          <li><Clock :size="18" /><span>Mon–Fri · 1:00–4:00 PM</span></li>
          <li><Wallet :size="18" /><span>Pay with GCash or Maya</span></li>
        </ul>
      </section>
    </div>

    <div class="foot-bar">
      <p>© {{ year }} Caraga State University, Main Campus · UniMerch Campus Merch Order System · Prototype</p>
      <button class="to-top" aria-label="Back to top" @click="toTop"><ArrowUp :size="20" /></button>
    </div>
  </footer>
</template>

<style scoped>
.site-footer {
  --gold: #f4c430;
  --foot-wave-h: clamp(40px, 5vw, 72px);
  position: relative;
  z-index: 2;
  margin-top: 0;
  background: #043a2f;
  color: #ffffff;
}
.foot-wave {
  position: absolute;
  left: 0;
  right: 0;
  top: 1px;
  width: 100%;
  height: var(--foot-wave-h);
  transform: translateY(-100%);
  pointer-events: none;
}
.foot-inner {
  position: relative;
  width: min(1280px, 92%);
  margin: 0 auto;
  padding: 28px 0 20px;
  display: grid;
  grid-template-columns: 1.6fr 1fr 1fr 1.3fr;
  gap: 44px;
}

/* brand block: same lockup as the header */
.lockup { display: flex; align-items: center; gap: 14px; margin-bottom: 14px; }
.seal {
  flex: none;
  width: 56px;
  height: 56px;
  display: grid;
  place-items: center;
  border-radius: 50%;
  background: #ffffff;
}
.seal img { width: 46px; height: 46px; object-fit: contain; }
.rule { flex: none; width: 2px; height: 40px; background: rgba(244, 196, 48, 0.7); }
.merch { font-size: 30px; font-weight: 800; line-height: 1; letter-spacing: -0.03em; }
.merch em { color: var(--gold); font-style: normal; }
.blurb { max-width: 400px; margin: 0; color: #d1fae5; font-size: 14px; line-height: 1.65; }

/* link columns */
.foot-col h3 {
  margin: 4px 0 16px;
  color: var(--gold);
  font-size: 15px;
  font-weight: 700;
}
.foot-col ul { margin: 0; padding: 0; list-style: none; }
.foot-col li + li { margin-top: 4px; }
.flink {
  padding: 6px 0;
  border: 0;
  background: none;
  color: #d1fae5;
  font-size: 14px;
  text-align: left;
  transition: color 0.15s ease, transform 0.15s ease;
}
.flink:hover,
.flink:focus-visible {
  color: #ffffff;
  text-decoration: underline;
  text-decoration-color: var(--gold);
  text-decoration-thickness: 2px;
  text-underline-offset: 5px;
  transform: translateX(3px);
}
.flink:focus-visible,
.to-top:focus-visible { outline: 2px solid var(--gold); outline-offset: 3px; }
.flink:active { color: var(--gold); }

.facts li { display: flex; align-items: flex-start; gap: 12px; color: #d1fae5; font-size: 14px; line-height: 1.5; }
.facts li + li { margin-top: 14px; }
.facts svg { flex: none; margin-top: 1px; color: var(--gold); }

/* bottom bar */
.foot-bar {
  position: relative;
  width: min(1280px, 92%);
  margin: 0 auto;
  padding: 14px 0 18px;
  display: flex;
  align-items: center;
  gap: 24px;
  border-top: 1px solid rgba(244, 196, 48, 0.35);
  color: #a7f3d0;
  font-size: 13px;
}
.foot-bar p { margin: 0; }
.to-top {
  flex: none;
  margin-left: auto;
  width: 44px;
  height: 44px;
  display: grid;
  place-items: center;
  border: 0;
  border-radius: 50%;
  background: var(--gold);
  color: #043a2f;
  transition: background 0.15s ease, transform 0.15s ease;
}
.to-top:hover { background: #ffffff; transform: translateY(-2px); }
.to-top:active { background: #ffe08a; }

@media (max-width: 1000px) {
  .foot-inner { grid-template-columns: 1fr 1fr; gap: 36px 28px; }
  .foot-brand { grid-column: 1 / -1; }
}
@media (max-width: 600px) {
  .foot-inner { grid-template-columns: 1fr; padding-top: 40px; }
  .lockup { flex-wrap: wrap; }
  .foot-bar { flex-wrap: wrap; }
}
@media (prefers-reduced-motion: reduce) {
  .flink, .to-top { transition: none; }
}
</style>