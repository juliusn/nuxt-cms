<script setup lang="ts">
import { UAlert, UButton, UModal } from '#components'
import { $fetch, useToast } from '#imports'
import { computed, ref, watch } from 'vue'
import type { PageSummary } from '#shared/types/content'
import LayoutGroup from '~/components/layout/LayoutGroup.vue'
import LayoutStack from '~/components/layout/LayoutStack.vue'

const { page, onDeleted } = defineProps<{
  page: PageSummary
  onDeleted?: (id: number) => Promise<void> | void
}>()
const open = defineModel<boolean>('open', { required: true })
const deleting = ref(false)
const deleteError = ref<string>()
const route = computed(() => `/${page.slug}`)
const toast = useToast()

watch(open, () => {
  deleteError.value = undefined
})

async function deletePage() {
  if (deleting.value) return
  deleting.value = true
  deleteError.value = undefined

  try {
    try {
      await $fetch(`/api/pages/${page.id}`, { method: 'DELETE' })
    } catch {
      deleteError.value = 'The page could not be deleted. Please try again.'
      return
    }

    await onDeleted?.(page.id)
    open.value = false
    toast.add({ title: 'Page deleted', description: route.value, color: 'success' })
  } finally {
    deleting.value = false
  }
}
</script>

<template>
  <UModal
    v-model:open="open"
    title="Delete page?"
    :description="`Permanently delete ${route}? This cannot be undone.`"
    :dismissible="!deleting"
    :close="!deleting"
  >
    <template #body>
      <LayoutStack>
        <p>Uploaded media files will be kept.</p>
        <UAlert
          v-if="deleteError"
          color="error"
          variant="outline"
          title="Could not delete the page"
          :description="deleteError"
        />
      </LayoutStack>
    </template>
    <template #footer>
      <LayoutGroup>
        <UButton
          color="neutral"
          variant="outline"
          :disabled="deleting"
          @click="open = false"
        >
          Cancel
        </UButton>
        <UButton
          color="error"
          variant="outline"
          icon="i-lucide-trash-2"
          loading-auto
          :loading="deleting"
          @click="deletePage"
        >
          Delete page
        </UButton>
      </LayoutGroup>
    </template>
  </UModal>
</template>
