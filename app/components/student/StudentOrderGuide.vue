<script setup lang="ts">
import { CheckCircle2, LogIn, PackageCheck, ShieldCheck, Shirt, Store, Upload, Wallet } from '@lucide/vue'

const steps = [
  { icon: Store, title: 'Browse', text: 'Pick an item from the catalog.' },
  { icon: LogIn, title: 'Log in', text: 'Use your CSU student account to place an order.' },
  { icon: Shirt, title: 'Choose', text: 'Select your size and color. Pickup is at the office that issued the item.' },
  { icon: Wallet, title: 'Pay', text: 'Send the exact amount through GCash or Maya.' },
  { icon: Upload, title: 'Upload receipt', text: 'Add your reference number, amount and receipt screenshot.' },
  { icon: PackageCheck, title: 'Claim', text: 'After an officer approves it, show your claim code at the pickup office.' },
]
const needs = [
  'Your CSU student account',
  'A GCash or Maya account',
  'Receipt screenshot & reference',
  'Your size and color choice',
]
</script>

<template>
  <section class="guide-section">
    <div class="section-heading">
      <span class="eyebrow">SIMPLE &amp; SECURE</span>
      <h2>How to place an order</h2>
      <p>From browsing to pickup in six clear steps.</p>
    </div>
    <div class="guide-layout">
      <div class="steps-grid">
        <article v-for="(step, index) in steps" :key="step.title" class="step-card">
          <div class="step-top">
            <div class="step-icon"><component :is="step.icon" :size="22" :stroke-width="1.8" /></div>
            <div class="step-no">0{{ index + 1 }}</div>
          </div>
          <h3 class="step-title">{{ step.title }}</h3>
          <div class="step-text">{{ step.text }}</div>
        </article>
      </div>
      <aside class="need-panel">
        <span class="panel-icon"><ShieldCheck :size="22" /></span>
        <h3>What you need</h3>
        <p v-for="item in needs" :key="item"><CheckCircle2 :size="18" />{{ item }}</p>
        <small>Your payment details stay within this prototype.</small>
      </aside>
    </div>
  </section>
</template>

<style scoped>
.guide-section {
  min-height: calc(100vh - 80px);
  scroll-margin-top: 80px;
  padding: 48px 0 96px;
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.section-heading {
  margin-bottom: 20px;
}

.section-heading p {
  font-size: 15px;
  line-height: 1.5;
}

.steps-grid .step-card {
  min-height: 0;
  padding: 18px 20px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.step-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 6px;
}

.step-icon {
  width: 44px;
  height: 44px;
  display: grid;
  place-items: center;
  border-radius: 12px;
  background: var(--tint);
  border: 1px solid #bbf7d0;
  color: var(--primary);
}

.step-no {
  color: #6b7280;
  font-size: 13px;
  font-weight: 800;
  letter-spacing: 0.08em;
}

.step-title {
  margin: 0;
  color: var(--ink);
  font-size: 16.5px;
  font-weight: 800;
  line-height: 1.25;
}

.step-text {
  color: var(--muted);
  font-size: 14px;
  font-weight: 500;
  line-height: 1.55;
}

.need-panel {
  padding: 22px 24px;
}

.need-panel h3 {
  font-size: 20px;
  margin: 14px 0 14px;
}

.need-panel p {
  font-size: 14px;
  line-height: 1.45;
  margin: 11px 0;
  gap: 10px;
}

.need-panel p svg {
  flex: none;
}

.need-panel small {
  font-size: 12px;
  line-height: 1.45;
  margin-top: 20px;
  padding-top: 14px;
}
</style>