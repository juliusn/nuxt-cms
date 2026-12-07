<script setup lang="ts">
import { $fetch, createError, navigateTo, useToast } from '#imports'
import { ref } from 'vue'
import { createPageFormData } from '#shared/schemas/page-form'
import type { ValidatedPageContentDraft } from '#shared/schemas/page-form'
import HomePageForm from '~/components/admin/HomePageForm.vue'
import { useHomePage } from '~/composables/useHomePage'

const { data: page, error } = await useHomePage()
if (error.value || !page.value) {
  throw createError({
    fatal: true,
    status: error.value?.status ?? 500,
    statusText: 'Could not load home page'
  })
}

const saving = ref(false)
const saveError = ref<string>()
const toast = useToast()

async function savePage(draft: ValidatedPageContentDraft) {
  if (saving.value) return
  saving.value = true
  saveError.value = undefined

  try {
    try {
      page.value = await $fetch('/api/home-page', { method: 'PUT', body: createPageFormData(draft) })
    } catch {
      saveError.value = 'The home page could not be saved. Your changes are still here; please try again.'
      return
    }
    toast.add({ title: 'Home page saved', color: 'success' })
    await navigateTo('/admin?panel=pages')
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <HomePageForm
    v-if="page"
    :initial-page="page"
    :saving="saving"
    :error="saveError"
    @submit="savePage"
    @reset="saveError = undefined"
  />
</template>
