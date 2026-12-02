<script setup lang="ts">
import { $fetch, createError, definePageMeta, refreshNuxtData, useFetch, useRoute, useToast } from '#imports'
import { ref } from 'vue'
import { createPageFormData } from '#shared/schemas/page-form'
import type { ValidatedPageDraft } from '#shared/schemas/page-form'
import PageForm from '~/components/admin/PageForm.vue'

definePageMeta({ key: route => route.path })

const route = useRoute('admin-edit-page-id')
const pageId = Number(route.params.id)
if (!Number.isInteger(pageId) || pageId < 1 || pageId > 2147483647) {
  throw createError({ statusCode: 404, statusMessage: 'Page not found', fatal: true })
}
const { data: page, error } = await useFetch(() => `/api/pages/${pageId}`)
if (error.value) {
  throw createError({
    fatal: true,
    statusCode: error.value.statusCode ?? 500,
    statusMessage: error.value.statusCode === 404 ? 'Page not found' : 'Could not load page'
  })
}
if (!page.value) throw createError({ statusCode: 404, statusMessage: 'Page not found', fatal: true })

const saving = ref(false)
const saveError = ref<string>()
const toast = useToast()

async function savePage(draft: ValidatedPageDraft) {
  if (saving.value) return
  saving.value = true
  saveError.value = undefined

  try {
    try {
      page.value = await $fetch(`/api/pages/${pageId}`, {
        method: 'PUT',
        body: createPageFormData(draft)
      })
    } catch (error) {
      const conflict = error instanceof Error && 'statusCode' in error && error.statusCode === 409
      saveError.value = conflict
        ? 'A page with this route already exists. Choose another route.'
        : 'The page could not be saved. Your changes are still here; please try again.'
      return
    }
    toast.add({ title: 'Page saved', color: 'success' })
    await refreshNuxtData('public-navigation')
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <PageForm
    v-if="page"
    :error="saveError"
    :initial-page="page"
    :saving="saving"
    @submit="savePage"
    @reset="saveError = undefined"
  />
</template>
