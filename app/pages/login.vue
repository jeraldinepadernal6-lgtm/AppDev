<script setup lang="ts">
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  CircleAlert,
  Eye,
  EyeOff,
  GraduationCap,
  LockKeyhole,
  ShieldCheck,
  User,
  X,
} from '@lucide/vue'
import { demoUsers, entities } from '~/data/mockData'

definePageMeta({ layout: 'blank' })

const route = useRoute()
const config = useRuntimeConfig()
const isMock = computed(() => Boolean(config.public.useMock))

const { login } = useAuth()
const { login: apiLogin } = useStore()
const store = typeof useStore === 'function' ? useStore() : null

// ?redirect=/products/USG-1 means "send me back here after login" and also shows the notice
const redirect = computed(() => {
  const value = route.query.redirect
  return typeof value === 'string' && value.startsWith('/') && !value.startsWith('//') ? value : ''
})
const notice = computed(() => redirect.value !== '')

const mode = ref<'student' | 'officer'>('student')
const id = ref('')
const password = ref('')
const entity = ref('')
const error = ref('')
const showPassword = ref(false)
const submitting = ref(false)

const setMode = (next: 'student' | 'officer') => {
  mode.value = next
  error.value = ''
}

const cancel = () => navigateTo(redirect.value || '/')

const demo = () => {
  if (!isMock.value) return
  id.value = demoUsers[mode.value].id
  password.value = demoUsers[mode.value].password
  entity.value = mode.value === 'officer' ? (demoUsers.officer.entity || 'CCIS') : ''
  error.value = ''
}

const submit = async () => {
  error.value = ''

  if (!id.value.trim() || !password.value || (mode.value === 'officer' && !entity.value)) {
    error.value = 'Please complete all required fields.'
    return
  }

  if (isMock.value) {
    const demoAccount = demoUsers[mode.value]
    if (id.value.trim() !== demoAccount.id || password.value !== demoAccount.password) {
      error.value = 'Incorrect ID or password.'
      return
    }
  }

  try {
    submitting.value = true
    if (!isMock.value) {
      await apiLogin(mode.value, entity.value, id.value.trim(), password.value)
      return navigateTo(mode.value === 'officer' ? '/officer' : redirect.value || '/')
    }
    await login(mode.value, entity.value, id.value.trim(), password.value)

    // Sync with existing store if your store exposes a login method
    if (store && typeof (store as { login?: (r: string, e?: string) => void }).login === 'function') {
      ;(store as { login: (r: string, e?: string) => void }).login(mode.value, entity.value)
    }

    return navigateTo(mode.value === 'officer' ? '/officer' : redirect.value || '/')
  } catch (e) {
    error.value = apiError(e, 'Unable to sign in. Please try again.')
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <main class="login-page">
    <button type="button" class="login-close" aria-label="Close login" @click="cancel">
      <X :size="20" />
    </button>

    <div class="login-panel">
      <!-- Left Hero Panel -->
      <section class="login-story">
        <div class="story-top">
          <div class="brand-lockup">
            <CommonLogo inverse />
          </div>

          <div class="story-copy">
            <h1>
              Log in to place<br />
              <span>your order.</span>
            </h1>
            <p>
              Students pre-order and track items. Officers approve orders and manage stock.
            </p>
          </div>
        </div>

        <div class="perks">
          <span><CheckCircle2 :size="18" /> Verified campus merchandise</span>
          <span><CheckCircle2 :size="18" /> Secure payment review</span>
          <span><CheckCircle2 :size="18" /> Simple on-campus pickup</span>
        </div>
      </section>

      <!-- Right Form Panel -->
      <section class="login-form">
        <div v-if="notice" class="notice">
          <LockKeyhole :size="18" />
          <div>
            <b>Log in to place your order.</b>
            <span>We'll return you to this item after login.</span>
          </div>
        </div>

        <div class="role-choice">
          <button
            type="button"
            class="role-card"
            :class="{ active: mode === 'student' }"
            @click="setMode('student')"
          >
            <GraduationCap :size="28" class="role-icon" />
            <span class="role-text">
              <b>Student</b>
              <small>Shop &amp; track orders</small>
            </span>
          </button>

          <button
            type="button"
            class="role-card"
            :class="{ active: mode === 'officer' }"
            @click="setMode('officer')"
          >
            <ShieldCheck :size="28" class="role-icon" />
            <span class="role-text">
              <b>Officer</b>
              <small>Manage merchandise</small>
            </span>
          </button>
        </div>

        <div class="form-heading">
          <h2>Log in as {{ mode === 'student' ? 'Student' : 'Officer' }}</h2>
          <button v-if="isMock" type="button" class="demo-btn" @click="demo">
            Use demo account
          </button>
        </div>

        <div v-if="error" class="error-banner">
          <CircleAlert :size="17" />
          <span>{{ error }}</span>
        </div>

        <form class="auth-form" autocomplete="off" @submit.prevent="submit">
          <label class="field">
            <span class="field-label">{{ mode === 'student' ? 'Student ID' : 'Officer ID' }}</span>
            <div class="input-shell">
              <User :size="18" class="input-icon" />
              <input
                v-model="id"
                type="text"
                autocomplete="off"
                :placeholder="mode === 'student' ? 'Enter your Student ID' : 'Enter your Officer ID'"
              />
            </div>
          </label>

          <label v-if="mode === 'officer'" class="field">
            <span class="field-label">College / Organization</span>
            <div class="input-shell">
              <Building2 :size="18" class="input-icon" />
              <select v-model="entity">
                <option value="">Choose your entity</option>
                <option v-for="item in entities" :key="item.code" :value="item.code">
                  {{ item.code }} — {{ item.name }}
                </option>
              </select>
            </div>
          </label>

          <label class="field">
            <span class="field-label">Password</span>
            <div class="input-shell">
              <LockKeyhole :size="18" class="input-icon" />
              <input
                v-model="password"
                :type="showPassword ? 'text' : 'password'"
                autocomplete="new-password"
                placeholder="Enter your password"
              />
              <button
                type="button"
                class="toggle-pw"
                :aria-label="showPassword ? 'Hide password' : 'Show password'"
                @click="showPassword = !showPassword"
              >
                <EyeOff v-if="showPassword" :size="18" />
                <Eye v-else :size="18" />
              </button>
            </div>
          </label>

          <button type="submit" class="submit-btn" :disabled="submitting">
            <span>
              {{
                submitting
                  ? 'Signing in...'
                  : `Log in as ${mode === 'student' ? 'Student' : 'Officer'}`
              }}
            </span>
            <ArrowRight :size="18" />
          </button>
        </form>

        <div class="auth-links">
          <NuxtLink to="/forgot-password">Forgot password?</NuxtLink>
          <span>
            New student?
            <NuxtLink :to="redirect ? `/register?redirect=${encodeURIComponent(redirect)}` : '/register'">
              Create an account
            </NuxtLink>
          </span>
        </div>
      </section>
    </div>
  </main>
</template>

<style scoped>
.login-page {
  min-height: 100vh;
  display: grid;
  place-items: center;
  padding: 2rem 1.25rem;
  position: relative;
  overflow: hidden;
  background: transparent;
  font-family: 'Plus Jakarta Sans', 'Inter', system-ui, -apple-system, sans-serif;
}

.login-close {
  position: fixed;
  top: 1.25rem;
  right: 1.25rem;
  z-index: 20;
  width: 2.5rem;
  height: 2.5rem;
  border-radius: 999px;
  border: 1px solid #d1d5db;
  background: rgba(255, 255, 255, 0.92);
  color: #1f2937;
  display: grid;
  place-items: center;
  cursor: pointer;
  box-shadow: 0 4px 12px rgba(6, 78, 59, 0.08);
  transition: all 0.18s ease;
}

.login-close:hover {
  background: #ffffff;
  border-color: #066839;
  transform: scale(1.04);
}

.login-panel {
  width: 100%;
  max-width: 1120px;
  min-height: 620px;
  display: grid;
  grid-template-columns: 0.95fr 1.05fr;
  background: #ffffff;
  border: 1px solid rgba(6, 78, 59, 0.12);
  border-radius: 28px;
  overflow: hidden;
  box-shadow:
    0 24px 60px -15px rgba(6, 78, 59, 0.16),
    0 4px 16px rgba(0, 0, 0, 0.04);
}

/* ---------------- LEFT HERO PANEL ---------------- */
.login-story {
  position: relative;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  padding: 2.5rem 2.75rem 2rem;
  background-color: #043e25;
  background-image:
    linear-gradient(
      180deg,
      rgba(4, 62, 37, 0.96) 0%,
      rgba(4, 62, 37, 0.72) 41%,
      rgba(4, 62, 37, 0.14) 58%,
      rgba(3, 46, 27, 0.72) 100%
    ),
    url('/assets/csu-monochrome.jpg');
  background-size: 110% auto;
  background-position: 94% 98%;
  background-repeat: no-repeat;
  color: #ffffff;
  overflow: hidden;
  border-right: 3px solid #f4c430;
}

.story-top {
  position: relative;
  z-index: 3;
}

.brand-lockup {
  margin-bottom: 2rem;
}

.story-copy h1 {
  margin: 0 0 0.85rem;
  font-size: clamp(2.1rem, 3.1vw, 2.75rem);
  font-weight: 700;
  line-height: 1.12;
  letter-spacing: -0.025em;
  color: #ffffff;
  text-shadow: 0 2px 12px rgba(2, 38, 22, 0.55);
}

.story-copy h1 span {
  color: #f4c430;
}

.story-copy p {
  margin: 0;
  max-width: 34ch;
  font-size: 0.96rem;
  line-height: 1.55;
  color: rgba(255, 255, 255, 0.92);
  text-shadow: 0 2px 12px rgba(2, 38, 22, 0.55);
}

.perks {
  position: relative;
  z-index: 3;
  display: flex;
  flex-direction: column;
  gap: 0.65rem;
  margin-top: auto;
  padding-top: 1.5rem;
}

.perks span {
  display: inline-flex;
  align-items: center;
  gap: 0.6rem;
  font-size: 0.88rem;
  font-weight: 600;
  color: #ffffff;
  text-shadow: 0 1px 8px rgba(2, 38, 22, 0.65);
}

.perks svg {
  color: #f4c430;
  flex-shrink: 0;
}

/* ---------------- RIGHT FORM PANEL ---------------- */
.login-form {
  display: flex;
  flex-direction: column;
  justify-content: center;
  padding: 2.25rem 3.5rem;
  background: #ffffff;
}

.notice {
  display: flex;
  align-items: flex-start;
  gap: 0.75rem;
  padding: 0.85rem 1rem;
  margin-bottom: 1.25rem;
  border-radius: 14px;
  background: #fffbeb;
  border: 1px solid #fde68a;
  color: #92400e;
  font-size: 0.85rem;
}

.notice div {
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
}

.role-choice {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;
  margin-bottom: 1.65rem;
}

.role-card {
  display: flex;
  align-items: center;
  gap: 0.9rem;
  padding: 1rem 1.25rem;
  border-radius: 16px;
  border: 1.5px solid #d1d5db;
  background: #ffffff;
  color: #111827;
  text-align: left;
  cursor: pointer;
  transition: all 0.18s ease;
}

.role-card:hover {
  border-color: #066839;
}

.role-card.active {
  background: #066839;
  border-color: #066839;
  color: #ffffff;
  box-shadow: 0 10px 22px -8px rgba(6, 104, 57, 0.45);
}

.role-icon {
  flex-shrink: 0;
  color: #374151;
}

.role-card.active .role-icon {
  color: #f4c430;
}

.role-text {
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
}

.role-text b {
  font-size: 1rem;
  font-weight: 700;
}

.role-text small {
  font-size: 0.8rem;
  color: #6b7280;
}

.role-card.active .role-text small {
  color: rgba(255, 255, 255, 0.88);
}

.form-heading {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 1rem;
  margin-bottom: 1.15rem;
}

.form-heading h2 {
  margin: 0;
  font-size: 1.65rem;
  font-weight: 600;
  color: #111827;
  letter-spacing: -0.02em;
}

.demo-btn {
  border: none;
  background: transparent;
  padding: 0 0 2px;
  font-size: 0.88rem;
  font-weight: 700;
  color: #066839;
  border-bottom: 2px solid #f4c430;
  cursor: pointer;
  transition: opacity 0.15s ease;
}

.demo-btn:hover {
  opacity: 0.78;
}

.error-banner {
  display: flex;
  align-items: center;
  gap: 0.55rem;
  padding: 0.65rem 1rem;
  margin-bottom: 0.85rem;
  border-radius: 12px;
  background: #fef2f2;
  border: 1px solid #fecaca;
  color: #b91c1c;
  font-size: 0.86rem;
  font-weight: 500;
}

.auth-form {
  display: flex;
  flex-direction: column;
  gap: 0.95rem;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
}

.field-label {
  font-size: 0.88rem;
  font-weight: 700;
  color: #111827;
}

.input-shell {
  display: flex;
  align-items: center;
  gap: 0.7rem;
  height: 2.95rem;
  padding: 0 1.1rem;
  border-radius: 999px;
  border: 1.5px solid #d1d5db;
  background: #ffffff;
  transition: border-color 0.16s ease, box-shadow 0.16s ease;
}

.input-shell:focus-within {
  border-color: #066839;
  box-shadow: 0 0 0 3px rgba(6, 104, 57, 0.12);
}

.input-icon {
  color: #6b7280;
  flex-shrink: 0;
}

.input-shell input,
.input-shell select {
  width: 100%;
  min-height: unset;
  padding: 0;
  border: none;
  border-radius: 0;
  outline: none;
  background: transparent;
  font-size: 0.94rem;
  color: #111827;
}

.input-shell input::placeholder {
  color: #6b7280;
}

.toggle-pw {
  border: none;
  background: transparent;
  padding: 0;
  color: #6b7280;
  display: grid;
  place-items: center;
  cursor: pointer;
}

.toggle-pw:hover {
  color: #111827;
}

.submit-btn {
  margin-top: 0.4rem;
  height: 3.2rem;
  width: 100%;
  border: none;
  border-radius: 999px;
  background: #f4c430;
  color: #043e25;
  font-size: 1.02rem;
  font-weight: 800;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.65rem;
  cursor: pointer;
  box-shadow: 0 8px 20px -6px rgba(244, 196, 48, 0.65);
  transition: background 0.16s ease, transform 0.12s ease;
}

.submit-btn:hover:not(:disabled) {
  background: #ffd24d;
  transform: translateY(-1px);
}

.submit-btn:disabled {
  opacity: 0.65;
  cursor: not-allowed;
}

.submit-btn:active {
  transform: scale(0.995);
}

.auth-links {
  margin-top: 0.95rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 0.75rem;
  font-size: 0.84rem;
  color: #4b5563;
}

.auth-links a {
  color: #066839;
  font-weight: 700;
  text-decoration: none;
  border-bottom: 2px solid #f4c430;
}

.prototype-note {
  margin: 0.85rem 0 0;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.45rem;
  font-size: 0.8rem;
  color: #6b7280;
}

@media (max-width: 860px) {
  .login-panel {
    grid-template-columns: 1fr;
    max-width: 520px;
    min-height: auto;
  }

  .login-story {
    padding: 2.25rem 2rem;
    background-size: 155% auto;
    background-position: 88% 98%;
    border-right: none;
    border-bottom: 3px solid #f4c430;
  }

  .perks {
    padding-top: 2.5rem;
  }

  .login-form {
    padding: 2.25rem 1.75rem;
  }
}
</style>