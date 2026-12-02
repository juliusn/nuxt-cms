<script setup lang="ts">
import { UAlert, UButton, UModal } from '#components'
import { useFetch } from '#imports'
import { useFormField } from '@nuxt/ui/composables/useFormField'
import { nextTick, ref, useTemplateRef } from 'vue'
import type { GalleryImage } from '#shared/types/content'
import ImageGallery from '~/components/admin/ImageGallery.vue'
import { useFormPending } from '~/composables/useFormPending'

const open = ref(false)
const loading = ref(false)
const loadFailed = ref(false)
const galleryButton = useTemplateRef('galleryButton')
const emit = defineEmits<{ select: [image: GalleryImage] }>()
const { disabled, emitFormChange } = useFormField()
const { run } = useFormPending()
const { data: images, status, error, refresh } = useFetch('/api/media', {
  key: 'media-images',
  default: () => [],
  immediate: false
})

async function openGallery() {
  if (disabled.value || loading.value || status.value === 'pending') return
  loading.value = true
  try {
    await run(() => refresh())
    if (error.value) {
      loadFailed.value = true
      return
    }
    loadFailed.value = false
    await nextTick()
    if (!disabled.value) open.value = true
  } catch {
    loadFailed.value = true
  } finally {
    loading.value = false
  }
}

function restoreButtonFocus(event: Event) {
  event.preventDefault()
  galleryButton.value?.$el.focus({ preventScroll: true })
}

function selectImage(image: GalleryImage) {
  emit('select', image)
  emitFormChange()
  open.value = false
}
</script>

<template>
  <UButton
    ref="galleryButton"
    type="button"
    variant="outline"
    icon="i-lucide-images"
    aria-haspopup="dialog"
    :aria-expanded="open"
    :loading="loading"
    :disabled="disabled || status === 'pending'"
    @click="openGallery"
  >
    Select from gallery
  </UButton>
  <UAlert
    v-if="loadFailed"
    color="error"
    variant="outline"
    title="Could not load images"
    :actions="[{ label: 'Retry', loading, disabled: disabled || status === 'pending', onClick: openGallery }]"
  />
  <UModal
    v-model:open="open"
    title="Select an image"
    :ui="{ content: 'sm:max-w-3xl' }"
    :content="{ onCloseAutoFocus: restoreButtonFocus }"
  >
    <template #body>
      <ImageGallery
        :images="images"
        selectable
        @select="selectImage"
      />
    </template>
  </UModal>
</template>
