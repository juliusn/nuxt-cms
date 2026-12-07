<script setup lang="ts">
import { $fetch, navigateTo, useToast } from '#imports'
import { ref } from 'vue'
import { createPageFormData } from '#shared/schemas/page-form'
import type { ValidatedPageDraft } from '#shared/schemas/page-form'
import PageForm from '~/components/admin/PageForm.vue'

const saving = ref(false)
const saveError = ref<string>()
const toast = useToast()

async function createPage(draft: ValidatedPageDraft) {
  if (saving.value) return
  saving.value = true
  saveError.value = undefined

  try {
    try {
      await $fetch('/api/pages', {
        method: 'POST',
        body: createPageFormData(draft)
      })
    } catch (error) {
      const conflict = error instanceof Error && 'statusCode' in error && error.statusCode === 409
      saveError.value = conflict
        ? 'A page with this route already exists. Choose another route.'
        : 'The page could not be saved. Your changes are still here; please try again.'
      return
    }

    toast.add({ title: 'Page created', description: 'Saved as an unpublished draft.', color: 'success' })
    await navigateTo('/admin?panel=pages')
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <PageForm
    :error="saveError"
    :saving="saving"
    @submit="createPage"
  />
</template>
