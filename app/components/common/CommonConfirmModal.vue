<script setup lang="ts">
defineProps<{
  open: boolean
  title: string
  description: string
  confirmLabel?: string
  cancelLabel?: string
}>()

const emit = defineEmits<{
  confirm: []
  cancel: []
}>()
</script>

<template>
  <Teleport to="body">
    <div
      v-if="open"
      class="modal-backdrop"
      role="dialog"
      aria-modal="true"
      @click.self="emit('cancel')"
    >
      <div class="modal-card">
        <h2>{{ title }}</h2>
        <p>{{ description }}</p>
        <div class="modal-actions">
          <CommonButton variant="ghost" @click="emit('cancel')">
            {{ cancelLabel ?? 'Cancel' }}
          </CommonButton>
          <CommonButton variant="danger" @click="emit('confirm')">
            {{ confirmLabel ?? 'Log Out' }}
          </CommonButton>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
.modal-backdrop {
  position: fixed;
  inset: 0;
  z-index: 90;
  display: grid;
  place-items: center;
  padding: 16px;
  background: rgba(20, 34, 29, 0.48);
}

.modal-card {
  width: min(100%, 400px);
  padding: 24px;
  border-radius: 16px;
  background: #ffffff;
  border: 1px solid #e0e7e3;
  box-shadow: 0 20px 44px rgba(7, 84, 67, 0.18);
}

h2 {
  margin: 0 0 8px;
  font-size: 19px;
  color: #14221d;
}

p {
  margin: 0 0 20px;
  font-size: 14px;
  line-height: 1.5;
  color: #5b6b64;
}

.modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}
</style><script setup lang="ts">
defineProps<{
  open: boolean
  title: string
  description: string
  confirmLabel?: string
  cancelLabel?: string
}>()

const emit = defineEmits<{
  confirm: []
  cancel: []
}>()
</script>

<template>
  <Teleport to="body">
    <div
      v-if="open"
      class="modal-backdrop"
      role="dialog"
      aria-modal="true"
      @click.self="emit('cancel')"
    >
      <div class="modal-card">
        <h2>{{ title }}</h2>
        <p>{{ description }}</p>
        <div class="modal-actions">
          <CommonButton variant="ghost" @click="emit('cancel')">
            {{ cancelLabel ?? 'Cancel' }}
          </CommonButton>
          <CommonButton variant="danger" @click="emit('confirm')">
            {{ confirmLabel ?? 'Log Out' }}
          </CommonButton>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
.modal-backdrop {
  position: fixed;
  inset: 0;
  z-index: 90;
  display: grid;
  place-items: center;
  padding: 16px;
  background: rgba(20, 34, 29, 0.48);
}

.modal-card {
  width: min(100%, 400px);
  padding: 24px;
  border-radius: 16px;
  background: #ffffff;
  border: 1px solid #e0e7e3;
  box-shadow: 0 20px 44px rgba(7, 84, 67, 0.18);
}

h2 {
  margin: 0 0 8px;
  font-size: 19px;
  color: #14221d;
}

p {
  margin: 0 0 20px;
  font-size: 14px;
  line-height: 1.5;
  color: #5b6b64;
}

.modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}
</style>