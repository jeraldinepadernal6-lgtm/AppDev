<script setup lang="ts">
import { ArrowLeft, ArrowRight, CheckCircle2, CircleAlert, Mail } from '@lucide/vue'

definePageMeta({ layout: 'blank' })

const email = ref('')
const error = ref('')
const sent = ref(false)

const submit = () => {
  error.value = ''
  if (!email.value.trim() || !email.value.toLowerCase().endsWith('@carsu.edu.ph')) {
    error.value = 'Please enter a valid @carsu.edu.ph email address.'
    return
  }
  sent.value = true
}
</script>

<template>
  <main class="reset-page">
    <div class="reset-card">
      <NuxtLink to="/login" class="back-link">
        <ArrowLeft :size="16" />
        <span>Back to Log In</span>
      </NuxtLink>

      <div class="logo-row">
        <CommonLogo />
      </div>

      <template v-if="!sent">
        <div class="header-block">
          <h1>Reset Password</h1>
          <p class="subtitle">
            Enter your institutional email and we'll send a password reset link.
          </p>
        </div>

        <div v-if="error" class="error-banner" role="alert">
          <CircleAlert :size="17" />
          <span>{{ error }}</span>
        </div>

        <form class="reset-form" @submit.prevent="submit">
          <label class="field">
            <span class="field-label">Institutional Email</span>
            <div class="input-shell">
              <Mail :size="18" class="input-icon" />
              <input
                v-model="email"
                type="email"
                autocomplete="email"
                placeholder="name@carsu.edu.ph"
              />
            </div>
          </label>

          <button type="submit" class="submit-btn">
            <span>Send Reset Link</span>
            <ArrowRight :size="18" class="btn-arrow" />
          </button>
        </form>
      </template>

      <div v-else class="success-box">
        <CheckCircle2 :size="40" class="success-icon" />
        <h2>Check your inbox</h2>
        <p>
          If an account exists for <b>{{ email }}</b>, a password reset link has been sent.
        </p>
      </div>
    </div>
  </main>
</template>

<style scoped>
.reset-page {
  min-height: 100vh;
  display: grid;
  place-items: center;
  padding: 24px;
  background: #f3f6f4;
  font-family: 'Plus Jakarta Sans', 'Inter', system-ui, sans-serif;
}

.reset-card {
  width: 100%;
  max-width: 440px;
  padding: 36px 36px 40px;
  background: #ffffff;
  border-radius: 24px;
  border: 1px solid rgba(6, 78, 59, 0.12);
  box-shadow: 0 20px 50px -15px rgba(6, 78, 59, 0.14);
}

.back-link {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  margin-bottom: 18px;
  font-size: 14px;
  font-weight: 700;
  line-height: 1.2;
  color: #066839;
  text-decoration: none;
  transition: color 0.15s ease, transform 0.15s ease;
}

.back-link:hover {
  color: #044727;
}

.back-link:focus-visible {
  outline: 2px solid #066839;
  outline-offset: 4px;
  border-radius: 6px;
}

.logo-row {
  display: flex;
  align-items: center;
  margin-bottom: 20px;
}

.header-block {
  margin-bottom: 22px;
}

h1 {
  margin: 0 0 8px;
  font-size: 26px;
  font-weight: 700;
  line-height: 1.2;
  letter-spacing: -0.02em;
  color: #111827;
}

.subtitle {
  margin: 0;
  font-size: 14.5px;
  font-weight: 400;
  color: #4b5563;
  line-height: 1.55;
}

.error-banner {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 11px 14px;
  margin-bottom: 18px;
  border-radius: 14px;
  background: #fef2f2;
  border: 1px solid #fecaca;
  color: #b91c1c;
  font-size: 13.5px;
  line-height: 1.4;
}

.reset-form {
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.field-label {
  font-size: 14px;
  font-weight: 700;
  line-height: 1.3;
  color: #111827;
}

.input-shell {
  display: flex;
  align-items: center;
  gap: 10px;
  height: 48px;
  padding: 0 16px;
  border-radius: 999px;
  border: 1.5px solid #d1d5db;
  background: #ffffff;
  transition: border-color 0.15s ease, box-shadow 0.15s ease;
}

.input-shell:focus-within {
  border-color: #066839;
  box-shadow: 0 0 0 3px rgba(6, 104, 57, 0.12);
}

.input-icon {
  flex: none;
  color: #6b7280;
}

.input-shell input {
  width: 100%;
  height: 100%;
  border: none;
  outline: none;
  background: transparent;
  font-size: 14.5px;
  color: #111827;
}

.input-shell input::placeholder {
  color: #9ca3af;
}

.submit-btn {
  height: 50px;
  margin-top: 4px;
  padding: 0 20px;
  border: none;
  border-radius: 999px;
  background: #f4c430;
  color: #043e25;
  font-size: 15px;
  font-weight: 800;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  cursor: pointer;
  transition: background-color 0.15s ease, transform 0.15s ease;
}

.submit-btn:hover {
  background: #eab920;
}

.submit-btn:active {
  transform: translateY(1px);
}

.submit-btn:focus-visible {
  outline: 3px solid rgba(6, 104, 57, 0.25);
  outline-offset: 2px;
}

.btn-arrow {
  flex: none;
}

.success-box {
  text-align: center;
  padding: 16px 0 8px;
}

.success-icon {
  color: #066839;
  margin-bottom: 12px;
}

.success-box h2 {
  margin: 0 0 6px;
  font-size: 21px;
  color: #111827;
}

.success-box p {
  margin: 0;
  font-size: 14.5px;
  color: #4b5563;
  line-height: 1.55;
}

@media (max-width: 480px) {
  .reset-card {
    padding: 28px 22px 32px;
    border-radius: 20px;
  }

  h1 {
    font-size: 23px;
  }
}
</style>