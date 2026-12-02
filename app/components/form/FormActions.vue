<script setup lang="ts">
import { UButton } from '#components'
import LayoutGroup from '~/components/layout/LayoutGroup.vue'

const { submitLabel = 'Save', showReset = true, canReset = false, disabled = false, loading = false } = defineProps<{
  submitLabel?: string
  showReset?: boolean
  canReset?: boolean
  canSubmit: boolean
  disabled?: boolean
  loading?: boolean
}>()
const emit = defineEmits<{ reset: [] }>()
</script>

<template>
  <LayoutGroup class="justify-end">
    <slot />
    <UButton
      v-if="showReset"
      type="button"
      color="neutral"
      variant="outline"
      :disabled="disabled || !canReset"
      @click="emit('reset')"
    >
      Reset
    </UButton>
    <UButton
      type="submit"
      loading-auto
      :loading="loading"
      :disabled="disabled || !canSubmit"
    >
      {{ submitLabel }}
    </UButton>
  </LayoutGroup>
</template>
