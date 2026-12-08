<script setup lang="ts">
/** Text-and-dot order or stock badge. */
const props = defineProps<{ status: string }>()
const slug = computed(() => props.status.toLowerCase().replaceAll(' ', '-'))
</script>

<template>
  <span :class="['status', slug]"><i />{{ status }}</span>
</template>