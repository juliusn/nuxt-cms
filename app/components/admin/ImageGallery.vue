<script setup lang="ts">
import { NuxtLink } from '#components'
import type { GalleryImage } from '#shared/types/content'

const { selectable = false } = defineProps<{ images: GalleryImage[], selectable?: boolean }>()
const emit = defineEmits<{ select: [image: GalleryImage] }>()
</script>

<template>
  <p
    v-if="!images.length"
    class="form-empty"
  >
    No images yet.
  </p>
  <div
    v-else
    class="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4"
  >
    <component
      :is="selectable ? 'button' : NuxtLink"
      v-for="image in images"
      :key="image.id"
      :to="selectable ? undefined : `/admin/edit-image/${image.id}`"
      :type="selectable ? 'button' : undefined"
      :aria-label="`${selectable ? 'Select' : 'Edit'} image: ${image.alt || 'Untitled image'}`"
      class="overflow-hidden rounded-lg border border-default text-left transition-colors hover:border-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
      @click="selectable && emit('select', image)"
    >
      <img
        :src="image.src"
        alt=""
        loading="lazy"
        decoding="async"
        class="aspect-square w-full object-cover"
      >
      <p class="truncate p-3 text-sm">
        {{ image.alt || 'Untitled image' }}
      </p>
    </component>
  </div>
</template>
