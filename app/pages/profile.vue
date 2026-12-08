<script setup lang="ts">
import { demoUsers } from '~/data/mockData'

definePageMeta({ middleware: 'student' })

const student = demoUsers.student
const initials = student.name.split(' ').map((part) => part[0]).join('').slice(0, 2)

const details = [
  { label: 'Student ID', value: student.id },
  { label: 'Email', value: 'alex.garcia@csu.edu.ph' },
  { label: 'Phone', value: '+63 912 345 6789' },
  { label: 'Campus', value: 'Caraga State University, Main Campus' },
]
</script>

<template>
  <main class="profile">
    <div class="profile-inner">
      <header class="who">
        <span class="who-avatar" aria-hidden="true">{{ initials }}</span>
        <div>
          <h1>{{ student.name }}</h1>
          <p>Verified student</p>
        </div>
      </header>

      <dl class="details">
        <div v-for="item in details" :key="item.label">
          <dt>{{ item.label }}</dt>
          <dd>{{ item.value }}</dd>
        </div>
      </dl>
    </div>
  </main>
</template>

<style scoped>
.profile {
  min-height: calc(100vh - 80px);
  padding: 40px 16px 96px; /* room for the footer wave */
  background: #f6f8f7;
  color: #14221d;
}

.profile-inner {
  max-width: 640px;
  margin: 0 auto;
}

.who {
  display: flex;
  align-items: center;
  gap: 14px;
  margin-bottom: 24px;
}

.who-avatar {
  display: grid;
  place-items: center;
  width: 64px;
  height: 64px;
  border-radius: 50%;
  background: #075443;
  color: #fff;
  font-size: 20px;
  font-weight: 700;
}

h1, p, dl, dd {
  margin: 0;
}

h1 { font-size: 24px; }

.who p,
dt {
  font-size: 13px;
  color: #5b6b64;
}

.details {
  padding: 4px 20px;
  background: #fff;
  border: 1px solid #e0e7e3;
  border-radius: 12px;
}

.details > div {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 8px;
  padding: 16px 0;
}

.details > div + div {
  border-top: 1px solid #e0e7e3;
}

dd {
  font-size: 14px;
  overflow-wrap: anywhere;
}
</style>