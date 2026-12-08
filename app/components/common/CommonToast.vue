  <script setup lang="ts">
  import { CheckCircle2 } from '@lucide/vue'

  const { toastMessage } = useStore()
  </script>

  <template>
    <div v-if="toastMessage" class="toast" role="status">
      <CheckCircle2 :size="18" />{{ toastMessage }}
    </div>
  </template>