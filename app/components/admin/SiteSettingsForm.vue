<script setup lang="ts">
import { UAlert, UForm, UFormField, UInput } from '#components'
import type { FormSubmitEvent } from '@nuxt/ui'
import { computed } from 'vue'
import { siteDraftSchema, siteToDraft } from '#shared/schemas/site-settings'
import type { ValidatedSiteDraft } from '#shared/schemas/site-settings'
import type { SiteSettings } from '#shared/types/content'
import { useFormDraft } from '~/composables/useFormDraft'
import { useFormPending } from '~/composables/useFormPending'
import LayoutStack from '~/components/layout/LayoutStack.vue'
import FormActions from '~/components/form/FormActions.vue'
import OptionalImageField from '~/components/form/OptionalImageField.vue'
import SeoFields from '~/components/form/SeoFields.vue'

const { initialSettings, saving = false, disabled = false, error, onSubmit: submit } = defineProps<{
  initialSettings?: SiteSettings | null
  saving?: boolean
  disabled?: boolean
  error?: string
  onSubmit: (settings: ValidatedSiteDraft) => Promise<void> | void
}>()
const emit = defineEmits<{ reset: [] }>()
const { pending } = useFormPending()
const busy = computed(() => saving || disabled || pending.value)
const { state, hasChanges, canSubmit, resetVersion, reset } = useFormDraft(
  () => siteToDraft(initialSettings),
  siteDraftSchema
)

function resetForm() {
  if (busy.value || !hasChanges.value) return
  reset()
  emit('reset')
}

async function onSubmit(event: FormSubmitEvent<ValidatedSiteDraft>) {
  if (busy.value || !canSubmit.value) return
  await submit(event.data)
}
</script>

<template>
  <UForm
    v-slot="{ loading }"
    :key="resetVersion"
    :schema="siteDraftSchema"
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
      <UAlert
        v-if="error"
        color="error"
        variant="outline"
        title="Could not save site settings"
        :description="error"
      />
      <UFormField
        label="Site name"
        name="name"
        description="Shown in the header when no logo is selected."
        required
      >
        <UInput
          v-model="state.name"
          :maxlength="120"
          class="form-control"
        />
      </UFormField>
      <OptionalImageField
        v-model="state.logo"
        label="Site logo"
        name="logo"
        class="form-panel"
      />
      <OptionalImageField
        v-model="state.favicon"
        label="Favicon"
        name="favicon"
        class="form-panel"
      />
      <SeoFields v-model="state.seo" />
      <FormActions
        submit-label="Save site settings"
        :can-reset="hasChanges"
        :can-submit="canSubmit"
        :disabled="busy || loading"
        :loading="saving"
        @reset="resetForm"
      />
    </LayoutStack>
  </UForm>
</template>
