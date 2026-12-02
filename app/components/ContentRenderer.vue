<script setup lang="ts">
import { UPageHeader } from '#components'
import type { ContentBlock, Header } from '#shared/types/content'
import ContentFeatureCards from '~/components/ContentFeatureCards.vue'
import ContentSection from '~/components/ContentSection.vue'
import LayoutStack from '~/components/layout/LayoutStack.vue'

defineProps<{
  header?: Header
  blocks: ContentBlock[]
}>()
</script>

<template>
  <LayoutStack gap="lg">
    <UPageHeader
      v-if="header"
      v-bind="header"
    />
    <template
      v-for="(block, index) in blocks"
      :key="block.id"
    >
      <ContentSection
        v-if="block.type === 'section'"
        :section="block.content"
        :reverse="!(index % 2)"
      />
      <ContentFeatureCards
        v-else-if="block.type === 'featureCardBlock'"
        :cards="block.cards"
      />
    </template>
  </LayoutStack>
</template>
