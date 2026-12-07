<script setup lang="ts">
import { UFileUpload, UFormField, UInput } from '#components'
import type { FileUploadItem } from '@nuxt/ui'
import { computed, ref } from 'vue'
import { imageFileSchema, imageMimeTypes } from '#shared/schemas/image'
import type { ImageDraft } from '#shared/schemas/image'
import type { GalleryImage } from '#shared/types/content'
import ImageGalleryPicker from '~/components/form/ImageGalleryPicker.vue'
import LayoutStack from '~/components/layout/LayoutStack.vue'

const { allowGallery = true } = defineProps<{ name: string, allowGallery?: boolean }>()
const image = defineModel<ImageDraft>({ required: true })
const selectionError = ref<string>()
const selectedFile = computed<File | FileUploadItem | null>(() => {
  if (image.value.file) return image.value.file
  if (image.value.src) {
    return { name: 'Current image', avatar: { src: image.value.src, alt: image.value.alt } }
  }
  return null
})

function selectImage(file: File | FileUploadItem | null | undefined) {
  selectionError.value = undefined
  if (!file) {
    image.value.file = null
    delete image.value.src
    return
  }
  if (!(file instanceof File)) return

  const result = imageFileSchema.safeParse(file)
  if (!result.success) {
    selectionError.value = result.error.issues[0]?.message
    return
  }

  image.value.file = result.data
  delete image.value.src
}

function selectGalleryImage(selected: GalleryImage) {
  selectionError.value = undefined
  image.value = { ...image.value, src: selected.src, alt: selected.alt, file: null }
}
</script>

<template>
  <UFormField
    :label="allowGallery ? 'Image' : 'Image file'"
    :name="`${name}.file`"
    :error="selectionError"
    required
  >
    <LayoutStack>
      <UFileUpload
        :model-value="selectedFile"
        reset
        :accept="imageMimeTypes.join(',')"
        icon="i-lucide-image"
        label="Drop your image here or click to select"
        description="PNG, JPG or SVG (max. 4 MB)."
        :file-delete="{ color: 'error', variant: 'outline' }"
        class="form-control"
        @update:model-value="selectImage"
        @reject="selectionError = 'Choose a JPEG, PNG, or SVG image.'"
      />
      <ImageGalleryPicker
        v-if="allowGallery"
        @select="selectGalleryImage"
      />
    </LayoutStack>
  </UFormField>
  <UFormField
    label="Alternative text"
    :name="`${name}.alt`"
  >
    <UInput
      v-model="image.alt"
      class="form-control"
    />
  </UFormField>
</template>
