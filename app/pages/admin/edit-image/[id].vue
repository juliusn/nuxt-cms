<script setup lang="ts">
import { $fetch, clearNuxtData, createError, definePageMeta, navigateTo, useFetch, useRoute, useToast } from '#imports'
import { ref } from 'vue'
import { mediaParams } from '#shared/schemas/media'
import type { MediaMetadata } from '#shared/schemas/media'
import DeleteImageModal from '~/components/admin/DeleteImageModal.vue'
import ImageForm from '~/components/admin/ImageForm.vue'

definePageMeta({ key: route => route.path })

const route = useRoute('admin-edit-image-id')
const params = mediaParams.safeParse(route.params)
if (!params.success) throw createError({ statusCode: 404, statusMessage: 'Image not found', fatal: true })
const id = params.data.id
const { data: image, error } = await useFetch(() => `/api/media/${id}/metadata`)
if (error.value) {
  throw createError({
    statusCode: error.value.statusCode ?? 500,
    statusMessage: error.value.statusCode === 404 ? 'Image not found' : 'Could not load image',
    fatal: true
  })
}
if (!image.value) throw createError({ statusCode: 404, statusMessage: 'Image not found', fatal: true })

const saving = ref(false)
const saveError = ref<string>()
const deleteOpen = ref(false)
const toast = useToast()

async function saveImage(metadata: MediaMetadata) {
  if (saving.value || deleteOpen.value) return
  saving.value = true
  saveError.value = undefined
  try {
    image.value = await $fetch(`/api/media/${id}`, { method: 'PUT', body: metadata })
    clearNuxtData('media-images')
    toast.add({ title: 'Image saved', color: 'success' })
    await navigateTo('/admin?panel=images')
  } catch {
    saveError.value = 'The image could not be saved. Your changes are still here; please try again.'
  } finally {
    saving.value = false
  }
}

async function onDeleted() {
  clearNuxtData('media-images')
  await navigateTo('/admin?panel=images')
}
</script>

<template>
  <div>
    <ImageForm
      v-if="image"
      :error="saveError"
      :image="image"
      :saving="saving"
      :disabled="deleteOpen"
      @submit="saveImage"
      @reset="saveError = undefined"
      @delete="deleteOpen = true"
    />
    <DeleteImageModal
      v-if="image"
      v-model:open="deleteOpen"
      :image="image"
      @deleted="onDeleted"
    />
  </div>
</template>
