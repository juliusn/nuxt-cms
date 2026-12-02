<script setup lang="ts">
import { UPageCard, UPageFeature, UPageGrid } from '#components'
import type { CardWithFeatures } from '#shared/types/content'
import LayoutStack from '~/components/layout/LayoutStack.vue'

const { cards } = defineProps<{ cards: CardWithFeatures[] }>()
</script>

<template>
  <UPageGrid>
    <UPageCard
      v-for="card in cards"
      :key="card.title"
      v-bind="card"
    >
      <LayoutStack>
        <UPageFeature
          v-for="feature in card.features"
          :key="feature.title"
          v-bind="feature"
        />
      </LayoutStack>
    </UPageCard>
  </UPageGrid>
</template>
