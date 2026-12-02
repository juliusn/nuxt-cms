<script setup lang="ts">
import { UAlert, UCard } from '#components'
import { $fetch, useFetch, useToast } from '#imports'
import { ref } from 'vue'
import type { MediaUpload } from '#shared/schemas/media'
import ImageGallery from '~/components/admin/ImageGallery.vue'
import ImageUploadForm from '~/components/admin/ImageUploadForm.vue'
import LayoutStack from '~/components/layout/LayoutStack.vue'

const { data: images, status, error, refresh } = await useFetch('/api/media', {
  key: 'media-images',
  default: () => []
})
const saving = ref(false)
const saveError = ref<string>()
const uploadVersion = ref(0)
const toast = useToast()

async function saveImage(image: MediaUpload) {
  if (saving.value) return
  saving.value = true
  saveError.value = undefined
  const body = new FormData()
  body.append('image', image.file)
  body.append('alt', image.alt)
  try {
    const saved = await $fetch('/api/media', { method: 'POST', body })
    images.value = [saved, ...images.value]
    uploadVersion.value++
    toast.add({ title: 'Image saved', color: 'success' })
    if (error.value) await refresh()
  } catch {
    saveError.value = 'The image could not be saved. Your selection is still here; please try again.'
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <UCard>
    <LayoutStack gap="lg">
      <ImageUploadForm
        :key="uploadVersion"
        :saving="saving"
        :disabled="status === 'pending'"
        :error="saveError"
        @submit="saveImage"
      />
      <UAlert
        v-if="error"
        color="error"
        variant="outline"
        title="Could not load images"
        :actions="[{ label: 'Retry', loadingAuto: true, onClick: () => refresh() }]"
      />
      <p
        v-else-if="status === 'pending'"
        role="status"
        class="form-empty"
      >
        Loading images…
      </p>
      <ImageGallery
        v-else
        :images="images"
      />
    </LayoutStack>
  </UCard>
</template>
