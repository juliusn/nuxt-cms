<script setup lang="ts">
import { UAlert, UForm } from '#components'
import type { FormSubmitEvent } from '@nuxt/ui'
import { computed, useTemplateRef, watch } from 'vue'
import { pageContentDraftSchema, pageContentToDraft } from '#shared/schemas/page-form'
import type { ValidatedPageContentDraft } from '#shared/schemas/page-form'
import type { PageContent } from '#shared/types/content'
import { useFormDraft } from '~/composables/useFormDraft'
import { useFormPending } from '~/composables/useFormPending'
import LayoutStack from '~/components/layout/LayoutStack.vue'
import FormActions from '~/components/form/FormActions.vue'
import PageHeaderFields from '~/components/admin/PageHeaderFields.vue'
import PageBlocksEditor from '~/components/admin/PageBlocksEditor.vue'
import SeoFields from '~/components/form/SeoFields.vue'

const { initialPage, saving = false, error, onSubmit: submit } = defineProps<{
  initialPage: PageContent
  saving?: boolean
  error?: string
  onSubmit: (page: ValidatedPageContentDraft) => Promise<void> | void
}>()
const emit = defineEmits<{ reset: [] }>()
const { pending } = useFormPending()
const busy = computed(() => saving || pending.value)
const { state, hasChanges, canSubmit, resetVersion, reset } = useFormDraft(
  () => pageContentToDraft(initialPage),
  pageContentDraftSchema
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

async function onSubmit(event: FormSubmitEvent<ValidatedPageContentDraft>) {
  if (busy.value || !canSubmit.value) return
  await submit(event.data)
}
</script>

<template>
  <UForm
    ref="form"
    v-slot="{ loading }"
    :key="resetVersion"
    :state="state"
    :schema="pageContentDraftSchema"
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
        Edit home page
      </h1>
      <UAlert
        v-if="error"
        color="error"
        variant="outline"
        title="Could not save the home page"
        :description="error"
      />
      <PageHeaderFields v-model="state.header" />
      <SeoFields v-model="state.seo" />
      <PageBlocksEditor v-model="state.blocks" />
      <FormActions
        :can-reset="hasChanges"
        :can-submit="canSubmit"
        :disabled="busy || loading"
        :loading="saving"
        @reset="resetForm"
      />
    </LayoutStack>
  </UForm>
</template>
