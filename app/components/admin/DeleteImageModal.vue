<script setup lang="ts">
import { UAlert, UButton, UModal } from '#components'
import { $fetch, useToast } from '#imports'
import { ref, watch } from 'vue'
import type { GalleryImage } from '#shared/types/content'
import LayoutGroup from '~/components/layout/LayoutGroup.vue'

const { image, onDeleted } = defineProps<{
  image: GalleryImage
  onDeleted?: () => Promise<void> | void
}>()
const open = defineModel<boolean>('open', { required: true })
const deleting = ref(false)
const deleteError = ref<string>()
const toast = useToast()

watch(open, () => {
  deleteError.value = undefined
})

async function deleteImage() {
  if (deleting.value) return
  deleting.value = true
  deleteError.value = undefined
  try {
    try {
      await $fetch(`/api/media/${image.id}`, { method: 'DELETE' })
    } catch (error) {
      const statusCode = error instanceof Error && 'statusCode' in error ? error.statusCode : undefined
      if (statusCode !== 404) {
        deleteError.value = statusCode === 409
          ? 'This image is used by a page or site settings. Remove those references before deleting it.'
          : 'The image could not be deleted. Please try again.'
        return
      }
    }
    await onDeleted?.()
    open.value = false
    toast.add({ title: 'Image deleted', color: 'success' })
  } finally {
    deleting.value = false
  }
}
</script>

<template>
  <UModal
    v-model:open="open"
    title="Delete image?"
    :description="`Permanently delete ${image.alt || 'this image'} and its file? Images in use cannot be deleted.`"
    :dismissible="!deleting"
    :close="!deleting"
  >
    <template #body>
      <UAlert
        v-if="deleteError"
        color="error"
        variant="outline"
        title="Could not delete image"
        :description="deleteError"
      />
      <p v-else>
        This cannot be undone.
      </p>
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
          loading-auto
          :loading="deleting"
          @click="deleteImage"
        >
          Delete image
        </UButton>
      </LayoutGroup>
    </template>
  </UModal>
</template>
