<script setup lang="ts">
import { UButton, UModal, UPageSection } from '#components'
import type { Section } from '#shared/types/content'

const { section, reverse } = defineProps<{ section: Section, reverse: boolean }>()
</script>

<template>
  <UPageSection
    :icon="section.icon"
    :title="section.title"
    :description="section.description"
    :features="section.features"
    :reverse
    orientation="horizontal"
  >
    <UModal
      v-if="section.image?.expandable"
      :title="section.image.alt || section.title || 'Section image'"
      :ui="{ content: 'w-max max-w-none divide-y-0' }"
    >
      <button
        type="button"
        class="mx-auto block rounded-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
        :aria-label="`View ${section.image.alt || section.title || 'section image'} at full resolution`"
      >
        <img
          class="mx-auto rounded-xl"
          :alt="section.image.alt"
          :src="section.image.src"
        >
      </button>
      <template #content="{ close }">
        <img
          class="block max-h-[calc(100dvh-4rem)] max-w-[calc(100vw-2rem)] object-contain sm:max-w-[calc(100vw-4rem)]"
          :alt="section.image.alt"
          :src="section.image.src"
        >
        <UButton
          type="button"
          class="absolute top-2 right-2"
          color="neutral"
          variant="solid"
          icon="i-lucide-x"
          aria-label="Close image"
          @click="close"
        />
      </template>
    </UModal>
    <img
      v-else-if="section.image"
      class="mx-auto rounded-xl"
      :alt="section.image.alt"
      :src="section.image.src"
    >
  </UPageSection>
</template>
