<script setup lang="ts">
import { demoUsers } from '~/data/mockData'

definePageMeta({ middleware: 'student' })

const store = useStore()

type StudentLike = {
  id?: string
  studentId?: string
  fullName?: string
  name?: string
  email?: string
  college?: string
  programYear?: string
  contactNumber?: string
  phone?: string
}

const student = computed<StudentLike>(() => {
  if (store.user.value && store.user.value.role === 'student') {
    return store.user.value as StudentLike
  }
  return (demoUsers.student as StudentLike) ?? {}
})

const displayName = computed(() => {
  const raw = student.value.fullName ?? student.value.name ?? 'Student Account'
  return raw.trim() || 'Student Account'
})

const initials = computed(() => {
  const parts = displayName.value.split(/\s+/).filter(Boolean)
  return parts.map((part) => part[0]).join('').slice(0, 2).toUpperCase() || 'ST'
})

const details = computed(() => [
  { label: 'Student ID', value: student.value.studentId || student.value.id || '2023-00123' },
  { label: 'Email', value: student.value.email || 'student@carsu.edu.ph' },
  { label: 'Phone', value: student.value.contactNumber || student.value.phone || '+63 912 345 6789' },
  { label: 'College / Org', value: student.value.college || 'CCIS — College of Computing and Information Sciences' },
  { label: 'Program & Year', value: student.value.programYear || 'BSIT — 3rd Year' },
])
</script>

<template>
  <main class="profile-page">
    <section class="profile-card">
      <div class="profile-header">
        <div class="avatar" aria-hidden="true">{{ initials }}</div>
        <div class="profile-title-group">
          <h1>{{ displayName }}</h1>
          <p class="subtitle">Student Profile</p>
        </div>
      </div>

      <dl class="details-list">
        <div v-for="item in details" :key="item.label" class="detail-row">
          <dt>{{ item.label }}</dt>
          <dd>{{ item.value }}</dd>
        </div>
      </dl>
    </section>
  </main>
</template>

<style scoped>
.profile-page {
  width: min(840px, 92%);
  margin: 40px auto 64px;
  font-family: 'Plus Jakarta Sans', 'Inter', system-ui, sans-serif;
}

.profile-card {
  background: #ffffff;
  border: 1px solid rgba(7, 84, 67, 0.14);
  border-radius: 20px;
  padding: 28px;
  box-shadow: 0 16px 36px -18px rgba(7, 84, 67, 0.18);
}

.profile-header {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 24px;
  padding-bottom: 20px;
  border-bottom: 1px solid #eef2f0;
}

.avatar {
  width: 60px;
  height: 60px;
  border-radius: 999px;
  background: #075443;
  color: #f4c430;
  border: 2px solid #f4c430;
  font-weight: 800;
  font-size: 19px;
  letter-spacing: 0.03em;
  display: grid;
  place-items: center;
  flex: none;
}

.profile-title-group {
  min-width: 0;
}

h1 {
  margin: 0;
  font-size: 23px;
  font-weight: 700;
  line-height: 1.25;
  color: #111827;
}

.subtitle {
  margin: 4px 0 0;
  color: #4b5563;
  font-size: 14px;
  font-weight: 500;
}

.details-list {
  margin: 0;
  display: grid;
  gap: 10px;
}

.detail-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 13px 16px;
  border-radius: 12px;
  background: #f8faf9;
  border: 1px solid #eef2f0;
}

dt {
  font-weight: 600;
  font-size: 14px;
  color: #374151;
  flex-shrink: 0;
}

dd {
  margin: 0;
  font-size: 14.5px;
  font-weight: 500;
  color: #111827;
  text-align: right;
  overflow-wrap: anywhere;
}

@media (max-width: 600px) {
  .profile-card {
    padding: 20px;
    border-radius: 16px;
  }

  .detail-row {
    flex-direction: column;
    align-items: flex-start;
    gap: 4px;
  }

  dd {
    text-align: left;
  }
}
</style>