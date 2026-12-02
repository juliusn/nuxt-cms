<script setup lang="ts">
import { UAlert, UForm, UFormField, UInput } from '#components'
import type { FormSubmitEvent } from '@nuxt/ui'
import { computed, useTemplateRef, watch } from 'vue'
import { pageDraftSchema, pageToDraft } from '#shared/schemas/page-form'
import type { ValidatedPageDraft } from '#shared/schemas/page-form'
import type { Page } from '#shared/types/content'
import { useFormDraft } from '~/composables/useFormDraft'
import LayoutStack from '~/components/layout/LayoutStack.vue'
import FormActions from '~/components/form/FormActions.vue'
import PageSlugField from '~/components/admin/PageSlugField.vue'
import PageHeaderFields from '~/components/admin/PageHeaderFields.vue'
import SeoFields from '~/components/form/SeoFields.vue'
import PageBlocksEditor from '~/components/admin/PageBlocksEditor.vue'
import { useFormPending } from '~/composables/useFormPending'

const { saving = false, initialPage, error, onSubmit: submit } = defineProps<{
  saving?: boolean
  initialPage?: Page
  error?: string
  onSubmit: (page: ValidatedPageDraft) => Promise<void> | void
}>()
const emit = defineEmits<{ reset: [] }>()
const { pending } = useFormPending()
const busy = computed(() => saving || pending.value)
const { state, hasChanges, canSubmit, resetVersion, reset } = useFormDraft(
  () => pageToDraft(initialPage),
  pageDraftSchema
)
const form = useTemplateRef('form')

watch(() => state.value.blocks.map(block => block.id), () => {
  form.value?.clear(/^blocks(?:\.|$)/)
})

function resetForm() {
  if (busy.value || !hasChanges.value) return
  reset()
  emit('reset')
}

async function onSubmit(event: FormSubmitEvent<ValidatedPageDraft>) {
  if (busy.value || !canSubmit.value) return
  await submit(event.data)
}
</script>

<template>
  <UForm
    ref="form"
    v-slot="{ loading }"
    :key="resetVersion"
    :schema="pageDraftSchema"
    :disabled="busy"
    :state="state"
    class="cms-form"
    @submit="onSubmit"
  >
    <LayoutStack
      as="fieldset"
      gap="lg"
      :disabled="busy || loading"
    >
      <h1 class="form-title">
        {{ initialPage ? 'Edit page' : 'Create a page' }}
      </h1>
      <UAlert
        v-if="error"
        color="error"
        variant="outline"
        :title="initialPage ? 'Could not save the page' : 'Could not create the page'"
        :description="error"
      />
      <LayoutStack
        as="fieldset"
        class="form-panel"
      >
        <legend class="form-item-title">
          Navigation
        </legend>
        <PageSlugField v-model="state.slug" />
        <UFormField
          label="Navigation label"
          name="navigationLabel"
          description="The text displayed in the site navigation."
          required
        >
          <UInput
            v-model="state.navigationLabel"
            class="form-control"
          />
        </UFormField>
      </LayoutStack>
      <PageHeaderFields v-model="state.header" />
      <SeoFields v-model="state.seo" />
      <PageBlocksEditor v-model="state.blocks" />
      <FormActions
        :submit-label="initialPage ? 'Save' : 'Create page'"
        :show-reset="!!initialPage"
        :can-reset="hasChanges"
        :can-submit="canSubmit"
        :disabled="busy || loading"
        :loading="saving"
        @reset="resetForm"
      />
    </LayoutStack>
  </UForm>
</template>
