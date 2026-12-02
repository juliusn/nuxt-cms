<script setup lang="ts">
import { UTabs } from '#components'
import { useRoute, useRouter, useToast } from '#imports'
import type { TabsItem } from '@nuxt/ui'
import { computed } from 'vue'
import ImagesEditorPanel from '~/components/admin/ImagesEditorPanel.vue'
import PagesEditorPanel from '~/components/admin/PagesEditorPanel.vue'
import SiteSettingsEditorPanel from '~/components/admin/SiteSettingsEditorPanel.vue'

const panels = [
  { label: 'Site settings', value: 'site', slot: 'site' },
  { label: 'Pages', value: 'pages', slot: 'pages' },
  { label: 'Images', value: 'images', slot: 'images' }
] satisfies TabsItem[]
const route = useRoute('admin')
const router = useRouter()
const toast = useToast()
const selectedPanel = computed({
  get: () => panels.find(panel => panel.value === route.query.panel)?.value ?? 'site',
  set: (value) => { void selectPanel(value) }
})

async function selectPanel(value: string) {
  if (value === selectedPanel.value) return
  try {
    await router.replace({ query: { ...route.query, panel: value } })
  } catch {
    toast.add({ title: 'Could not switch admin panel', color: 'error' })
  }
}
</script>

<template>
  <UTabs
    v-model="selectedPanel"
    :items="panels"
    :unmount-on-hide="false"
  >
    <template #site>
      <SiteSettingsEditorPanel />
    </template>
    <template #pages>
      <PagesEditorPanel />
    </template>
    <template #images>
      <ImagesEditorPanel />
    </template>
  </UTabs>
</template>
