<script setup lang="ts">
/** Shared pill button. Pass `to` to make it a link; otherwise it's a <button>. */
withDefaults(defineProps<{
  variant?: 'primary' | 'secondary' | 'ghost' | 'light' | 'danger'
  type?: 'button' | 'submit' | 'reset'
  to?: string
}>(), {
  variant: 'primary',
  type: 'button',
  to: undefined,
})
</script>

<template>
  <NuxtLink v-if="to" :to="to" :class="['button', variant]">
    <slot />
  </NuxtLink>
  <button v-else :type="type" :class="['button', variant]">
    <slot />
  </button>
</template>