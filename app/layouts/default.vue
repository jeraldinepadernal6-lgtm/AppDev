<script setup lang="ts">
const route = useRoute()
</script>

<template>
  <div>
    <StudentNav />
    <div :key="route.path" class="screen-fade">
      <slot />
    </div>
    <CommonFooter id="contact" style="scroll-margin-top: 90px" />
  </div>
</template>