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
  Mail,
  Phone,
  User,
  X,
} from '@lucide/vue'
import { collegeOptions } from '~/utils/constants'

definePageMeta({ layout: 'blank' })

const route = useRoute()
const { register } = useStore()
const sentMessage = ref('')

const redirect = computed(() => {
  const value = route.query.redirect
  return typeof value === 'string' && value.startsWith('/') && !value.startsWith('//') ? value : '/'
})

const fullName = ref('')
const studentId = ref('')
const email = ref('')
const college = ref('')
const programYear = ref('')
const contactNumber = ref('')
const password = ref('')
const confirmPassword = ref('')
const agreed = ref(false)
const showPassword = ref(false)
const error = ref('')
const loading = ref(false)

const cancel = () => navigateTo(redirect.value)

const toTitleCase = (str: string) =>
  str
    .toLowerCase()
    .replace(/\b\w/g, (char) => char.toUpperCase())

const formatProgramYear = (str: string) => {
  const trimmed = str.trim().replace(/\s+/g, ' ')
  const parts = trimmed.split(/\s*-\s*/)
  if (parts.length >= 2) {
    return `${parts[0].toUpperCase()} - ${toTitleCase(parts.slice(1).join(' - '))}`
  }
  return trimmed.toUpperCase()
}

const submit = async () => {
  error.value = ''

  const nameVal = toTitleCase(fullName.value.trim().replace(/\s+/g, ' '))
  const idVal = studentId.value.trim()
  const emailVal = email.value.trim().toLowerCase()
  const phoneVal = contactNumber.value.trim()
  const collegeVal = college.value.trim()
  const programVal = formatProgramYear(programYear.value)

  // Full Name
  if (!nameVal) {
    error.value = 'Full name is required.'
    return
  }
  if (nameVal.length < 2) {
    error.value = 'Please enter a valid full name.'
    return
  }

  // Student ID
  if (!idVal) {
    error.value = 'Student ID is required.'
    return
  }
  if (!/^\d{3}-\d{5}$/.test(idVal)) {
    error.value = 'Student ID must follow the format XXX-XXXXX (e.g. 241-00517).'
    return
  }

  // Institutional Email
  if (!emailVal) {
    error.value = 'Institutional email is required.'
    return
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailVal)) {
    error.value = 'Please enter a valid email address.'
    return
  }
  if (!emailVal.endsWith('@carsu.edu.ph')) {
    error.value = 'Please use your official @carsu.edu.ph student email.'
    return
  }

  // Mobile Number (optional unless entered; validated if provided)
  if (phoneVal) {
    const cleanedPhone = phoneVal.replace(/[\s-]/g, '')
    if (!/^(09|\+639)\d{9}$/.test(cleanedPhone)) {
      error.value = 'Please enter a valid mobile number (e.g. 09XX-XXX-XXXX).'
      return
    }
  }

  // College
  if (!collegeVal) {
    error.value = 'Please select your college.'
    return
  }
  if (!collegeOptions.includes(collegeVal)) {
    error.value = 'Please select a valid college.'
    return
  }

  // Program & Year
  if (!programVal) {
    error.value = 'Program and year are required.'
    return
  }
  if (programVal.length < 2) {
    error.value = 'Please enter your program and year (e.g. BSIT - 3rd Year).'
    return
  }

  // Password
  if (!password.value) {
    error.value = 'Password is required.'
    return
  }
  if (password.value.length < 8) {
    error.value = 'Password must be at least 8 characters long.'
    return
  }
  if (!/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).+$/.test(password.value)) {
    error.value = 'Password must include uppercase, lowercase, and a number.'
    return
  }

  // Confirm Password
  if (!confirmPassword.value) {
    error.value = 'Please confirm your password.'
    return
  }
  if (password.value !== confirmPassword.value) {
    error.value = 'Passwords do not match.'
    return
  }

  // Terms & Privacy
  if (!agreed.value) {
    error.value = 'Please agree to the Terms & Conditions and Privacy Policy.'
    return
  }

  try {
    loading.value = true
    const message = await register({
      fullName: nameVal,
      studentId: idVal,
      email: emailVal,
      college: collegeVal,
      programYear: programVal,
      contactNumber: phoneVal,
      password: password.value,
    })
    if (message) {
      sentMessage.value = `${message} Check your email to verify your account before logging in.`
      return
    }
    return navigateTo(redirect.value)
  } catch (e) {
    error.value = apiError(e, 'Unable to create account. Please try again.')
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <main class="auth-page">
    <button type="button" class="auth-close" aria-label="Close registration" @click="cancel">
      <X :size="20" />
    </button>

    <div class="auth-panel">
      <!-- Left Hero Panel -->
      <section class="auth-story">
        <div class="story-top">
          <div class="brand-lockup">
            <CommonLogo inverse />
          </div>

          <div class="story-copy">
            <h1>
              Create your<br />
              <span>student account.</span>
            </h1>
            <p>
              Register with your CSU student credentials to pre-order campus merch, pay online, and claim on campus.
            </p>
          </div>
        </div>

        <div class="perks">
          <span><CheckCircle2 :size="18" /> Exclusive to enrolled CSU students</span>
          <span><CheckCircle2 :size="18" /> Track order &amp; payment status</span>
          <span><CheckCircle2 :size="18" /> Fast org booth claiming</span>
        </div>
      </section>

      <!-- Right Form Panel -->
      <section class="auth-form-col">
        <div class="form-heading">
          <h2>Student Sign Up</h2>
          <p v-if="sentMessage" role="status" class="sent-message">
            {{ sentMessage }} <NuxtLink to="/login">Go to log in</NuxtLink>
          </p>
        </div>

        <div v-if="error" class="error-banner" role="alert">
          <CircleAlert :size="17" />
          <span>{{ error }}</span>
        </div>

        <form class="auth-form" autocomplete="off" @submit.prevent="submit">
          <div class="two-col">
            <label class="field">
              <span class="field-label">Full Name</span>
              <div class="input-shell">
                <User :size="17" class="input-icon" />
                <input
                  v-model="fullName"
                  type="text"
                  autocomplete="off"
                  placeholder="e.g. Juan Dela Cruz"
                />
              </div>
            </label>

            <label class="field">
              <span class="field-label">Student ID</span>
              <div class="input-shell">
                <GraduationCap :size="17" class="input-icon" />
                <input
                  v-model="studentId"
                  type="text"
                  autocomplete="off"
                  maxlength="9"
                  placeholder="e.g. 241-00517"
                />
              </div>
            </label>
          </div>

          <div class="two-col">
            <label class="field">
              <span class="field-label">Institutional Email</span>
              <div class="input-shell">
                <Mail :size="17" class="input-icon" />
                <input
                  v-model="email"
                  type="email"
                  autocomplete="off"
                  placeholder="name@carsu.edu.ph"
                />
              </div>
            </label>

            <label class="field">
              <span class="field-label">Mobile Number</span>
              <div class="input-shell">
                <Phone :size="17" class="input-icon" />
                <input
                  v-model="contactNumber"
                  type="tel"
                  autocomplete="off"
                  placeholder="09XX-XXX-XXXX"
                />
              </div>
            </label>
          </div>

          <div class="two-col">
            <label class="field">
              <span class="field-label">College</span>
              <div class="input-shell">
                <Building2 :size="17" class="input-icon" />
                <select v-model="college" :class="{ 'is-placeholder': !college }">
                  <option value="">Select college</option>
                  <option v-for="item in collegeOptions" :key="item" :value="item">
                    {{ item }}
                  </option>
                </select>
              </div>
            </label>

            <label class="field">
              <span class="field-label">Program &amp; Year</span>
              <div class="input-shell">
                <GraduationCap :size="17" class="input-icon" />
                <input
                  v-model="programYear"
                  type="text"
                  autocomplete="off"
                  placeholder="e.g. BSIT - 3rd Year"
                />
              </div>
            </label>
          </div>

          <div class="two-col">
            <label class="field">
              <span class="field-label">Password</span>
              <div class="input-shell">
                <LockKeyhole :size="17" class="input-icon" />
                <input
                  v-model="password"
                  :type="showPassword ? 'text' : 'password'"
                  autocomplete="new-password"
                  placeholder="Min. 8 characters"
                />
                <button
                  type="button"
                  class="toggle-pw"
                  :aria-label="showPassword ? 'Hide password' : 'Show password'"
                  @click="showPassword = !showPassword"
                >
                  <EyeOff v-if="showPassword" :size="17" />
                  <Eye v-else :size="17" />
                </button>
              </div>
            </label>

            <label class="field">
              <span class="field-label">Confirm Password</span>
              <div class="input-shell">
                <LockKeyhole :size="17" class="input-icon" />
                <input
                  v-model="confirmPassword"
                  :type="showPassword ? 'text' : 'password'"
                  autocomplete="new-password"
                  placeholder="Re-enter password"
                />
              </div>
            </label>
          </div>

          <label class="consent-row">
            <input v-model="agreed" type="checkbox" />
            <span class="consent-text">
              I agree to the <strong>Terms &amp; Conditions</strong> and
              <strong>Privacy Policy</strong> for campus order processing.
            </span>
          </label>

          <button type="submit" class="submit-btn" :disabled="loading">
            <span>{{ loading ? 'Creating account...' : 'Create Student Account' }}</span>
            <ArrowRight :size="18" />
          </button>
        </form>

        <p class="switch-auth">
          Already have an account?
          <NuxtLink :to="redirect !== '/' ? `/login?redirect=${encodeURIComponent(redirect)}` : '/login'">
            Log in here
          </NuxtLink>
        </p>
      </section>
    </div>
  </main>
</template>

<style scoped>
.sent-message { padding: 14px; border-radius: 10px; background: #ecfdf5; color: #065f46; }
.auth-page {
  min-height: 100vh;
  display: grid;
  place-items: center;
  padding: 2rem 1.25rem;
  position: relative;
  font-family: 'Plus Jakarta Sans', 'Inter', system-ui, -apple-system, sans-serif;
}

.auth-close {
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
}

.auth-panel {
  width: 100%;
  max-width: 1160px;
  min-height: 640px;
  display: grid;
  grid-template-columns: 0.88fr 1.12fr;
  background: #ffffff;
  border: 1px solid rgba(6, 78, 59, 0.12);
  border-radius: 28px;
  overflow: hidden;
  box-shadow: 0 24px 60px -15px rgba(6, 78, 59, 0.16);
}

.auth-story {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  padding: 2.5rem 2.5rem 2rem;
  background-color: #043e25;
  background-image:
    linear-gradient(
      180deg,
      rgba(4, 62, 37, 0.96) 0%,
      rgba(4, 62, 37, 0.78) 55%,
      rgba(3, 46, 27, 0.88) 100%
    ),
    url('/assets/csu-monochrome.jpg');
  background-size: cover;
  background-position: center;
  color: #ffffff;
  border-right: 3px solid #f4c430;
}

.brand-lockup {
  margin-bottom: 2rem;
}

.story-copy h1 {
  margin: 0 0 0.85rem;
  font-size: clamp(2rem, 3vw, 2.6rem);
  font-weight: 700;
  line-height: 1.12;
  color: #ffffff;
}

.story-copy h1 span {
  color: #f4c430;
}

.story-copy p {
  margin: 0;
  max-width: 34ch;
  font-size: 0.95rem;
  line-height: 1.55;
  color: rgba(255, 255, 255, 0.92);
}

.perks {
  display: flex;
  flex-direction: column;
  gap: 0.65rem;
  padding-top: 1.5rem;
}

.perks span {
  display: inline-flex;
  align-items: center;
  gap: 0.6rem;
  font-size: 0.88rem;
  font-weight: 600;
}

.perks svg {
  color: #f4c430;
  flex-shrink: 0;
}

.auth-form-col {
  display: flex;
  flex-direction: column;
  justify-content: center;
  padding: 2.25rem 3rem;
  background: #ffffff;
}

.form-heading {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 1rem;
  margin-bottom: 1.1rem;
}

.form-heading h2 {
  margin: 0;
  font-size: 1.6rem;
  font-weight: 600;
  color: #111827;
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
}

.auth-form {
  display: flex;
  flex-direction: column;
  gap: 0.85rem;
}

.two-col {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.85rem;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
}

.field-label {
  font-size: 0.85rem;
  font-weight: 700;
  color: #111827;
}

.input-shell {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  height: 2.75rem;
  padding: 0 1rem;
  border-radius: 999px;
  border: 1.5px solid #d1d5db;
  background: #ffffff;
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
  border: none;
  outline: none;
  background: transparent;
  font-size: 0.9rem;
  color: #111827;
}

.input-shell select.is-placeholder {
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

.consent-row {
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: flex-start;
  gap: 0.6rem;
  width: 100%;
  margin: 0;
  padding: 0;
  text-align: left;
  cursor: pointer;
}

.consent-row input[type='checkbox'] {
  flex: 0 0 16px;
  width: 16px;
  height: 16px;
  min-width: 16px;
  min-height: 16px;
  margin: 0;
  padding: 0;
  accent-color: #066839;
  cursor: pointer;
}

.consent-text {
  flex: 1 1 auto;
  margin: 0;
  text-align: left;
  font-size: 0.82rem;
  color: #374151;
  line-height: 1.4;
}

.consent-text strong {
  color: #066839;
  font-weight: 700;
}

.submit-btn {
  margin-top: 0.25rem;
  height: 3.1rem;
  width: 100%;
  border: none;
  border-radius: 999px;
  background: #f4c430;
  color: #043e25;
  font-size: 0.98rem;
  font-weight: 800;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.6rem;
  cursor: pointer;
}

.submit-btn:hover:not(:disabled) {
  background: #ffd24d;
}

.submit-btn:disabled {
  opacity: 0.65;
  cursor: not-allowed;
}

.switch-auth {
  margin: 0.95rem 0 0;
  text-align: center;
  font-size: 0.88rem;
  color: #374151;
}

.switch-auth a {
  color: #066839;
  font-weight: 700;
  text-decoration: none;
  border-bottom: 2px solid #f4c430;
}

@media (max-width: 900px) {
  .auth-panel {
    grid-template-columns: 1fr;
    max-width: 560px;
  }

  .auth-story {
    border-right: none;
    border-bottom: 3px solid #f4c430;
  }

  .auth-form-col {
    padding: 2rem 1.5rem;
  }

  .two-col {
    grid-template-columns: 1fr;
  }
}
</style>