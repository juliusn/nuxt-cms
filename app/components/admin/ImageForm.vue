<script setup lang="ts">
import { UAlert, UButton, UForm, UFormField, UInput } from '#components'
import type { FormSubmitEvent } from '@nuxt/ui'
import { computed } from 'vue'
import { mediaMetadataSchema } from '#shared/schemas/media'
import type { MediaMetadata } from '#shared/schemas/media'
import type { GalleryImage } from '#shared/types/content'
import FormActions from '~/components/form/FormActions.vue'
import LayoutStack from '~/components/layout/LayoutStack.vue'
import { useFormPending } from '~/composables/useFormPending'
import { useFormDraft } from '~/composables/useFormDraft'

const { image, saving = false, disabled = false, error, onSubmit: submit } = defineProps<{
  image: GalleryImage
  saving?: boolean
  disabled?: boolean
  error?: string
  onSubmit: (metadata: MediaMetadata) => Promise<void> | void
}>()
const emit = defineEmits<{ reset: [], delete: [] }>()
const { pending } = useFormPending()
const busy = computed(() => saving || pending.value || disabled)
const { state, hasChanges, canSubmit, resetVersion, reset } = useFormDraft(
  () => ({ alt: image.alt }),
  mediaMetadataSchema
)

function resetForm() {
  if (busy.value || !hasChanges.value) return
  reset()
  emit('reset')
}

async function onSubmit(event: FormSubmitEvent<MediaMetadata>) {
  if (busy.value || !canSubmit.value) return
  await submit(event.data)
}
</script>

<template>
  <UForm
    v-slot="{ loading }"
    :key="resetVersion"
    :schema="mediaMetadataSchema"
    :state="state"
    :disabled="busy"
    class="cms-form"
    @submit="onSubmit"
  >
    <LayoutStack
      as="fieldset"
      gap="lg"
      :disabled="busy || loading"
    >
      <h1 class="form-title">
        Edit image
      </h1>
      <UAlert
        v-if="error"
        color="error"
        variant="outline"
        title="Could not save image"
        :description="error"
      />
      <img
        :src="image.src"
        :alt="image.alt"
        class="max-h-96 w-full rounded-lg object-contain"
      >
      <UFormField
        label="Alternative text"
        name="alt"
        description="Gallery description. Alternative text on existing pages is managed in their editors."
      >
        <UInput
          v-model="state.alt"
          class="form-control"
        />
      </UFormField>
      <FormActions
        :can-reset="hasChanges"
        :can-submit="canSubmit"
        :disabled="busy || loading"
        :loading="saving"
        @reset="resetForm"
      >
        <UButton
          type="button"
          color="error"
          variant="outline"
          icon="i-lucide-trash-2"
          :disabled="busy || loading"
          @click="emit('delete')"
        >
          Delete image
        </UButton>
      </FormActions>
    </LayoutStack>
  </UForm>
</template>
