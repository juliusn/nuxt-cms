<script setup lang="ts">
import { UAlert, UForm } from '#components'
import type { FormSubmitEvent } from '@nuxt/ui'
import { computed, reactive } from 'vue'
import { mediaUploadFormSchema } from '#shared/schemas/media'
import type { MediaUpload } from '#shared/schemas/media'
import type { ImageDraft } from '#shared/schemas/image'
import ImageUploadField from '~/components/form/ImageUploadField.vue'
import LayoutStack from '~/components/layout/LayoutStack.vue'
import FormActions from '~/components/form/FormActions.vue'
import { useFormPending } from '~/composables/useFormPending'

const { saving = false, disabled = false, error, onSubmit: submit } = defineProps<{
  saving?: boolean
  disabled?: boolean
  error?: string
  onSubmit: (image: MediaUpload) => Promise<void> | void
}>()
const { pending } = useFormPending()
const busy = computed(() => saving || disabled || pending.value)
const state = reactive<{ image: ImageDraft }>({ image: { file: null, alt: '' } })
const canSubmit = computed(() => mediaUploadFormSchema.safeParse(state).success)

async function onSubmit(event: FormSubmitEvent<{ image: MediaUpload }>) {
  if (busy.value || !canSubmit.value) return
  await submit(event.data.image)
}
</script>

<template>
  <UForm
    v-slot="{ loading }"
    :schema="mediaUploadFormSchema"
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
      <legend class="form-item-title">
        Upload image
      </legend>
      <UAlert
        v-if="error"
        color="error"
        variant="outline"
        title="Could not save image"
        :description="error"
      />
      <ImageUploadField
        v-model="state.image"
        name="image"
        :allow-gallery="false"
      />
      <FormActions
        :show-reset="false"
        :can-submit="canSubmit"
        :disabled="busy || loading"
        :loading="saving"
      />
    </LayoutStack>
  </UForm>
</template>
