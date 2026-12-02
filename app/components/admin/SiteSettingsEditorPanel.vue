<script setup lang="ts">
import { UAlert, UCard } from '#components'
import { $fetch, useToast } from '#imports'
import { ref } from 'vue'
import { createSiteFormData } from '#shared/schemas/site-settings'
import type { ValidatedSiteDraft } from '#shared/schemas/site-settings'
import SiteSettingsForm from '~/components/admin/SiteSettingsForm.vue'
import { useSiteSettings } from '~/composables/useSiteSettings'

const { data: settings, status, error, refresh } = await useSiteSettings()
const saving = ref(false)
const saveError = ref<string>()
const toast = useToast()

async function saveSettings(draft: ValidatedSiteDraft) {
  if (saving.value) return
  saving.value = true
  saveError.value = undefined
  try {
    settings.value = await $fetch('/api/site', { method: 'PUT', body: createSiteFormData(draft) })
    toast.add({ title: 'Site settings saved', color: 'success' })
  } catch {
    saveError.value = 'Site settings could not be saved. Your changes are still here; please try again.'
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <UCard>
    <UAlert
      v-if="error"
      color="error"
      variant="outline"
      title="Could not load site settings"
      :actions="[{ label: 'Retry', loadingAuto: true, onClick: () => refresh() }]"
    />
    <SiteSettingsForm
      v-else
      :initial-settings="settings"
      :saving="saving"
      :disabled="status === 'pending'"
      :error="saveError"
      @submit="saveSettings"
      @reset="saveError = undefined"
    />
  </UCard>
</template>
