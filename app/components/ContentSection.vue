<script setup lang="ts">
import { UPageSection } from '#components'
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
    <img
      v-if="section.image"
      class="mx-auto rounded-xl"
      :alt="section.image.alt"
      :src="section.image.src"
    >
  </UPageSection>
</template>
