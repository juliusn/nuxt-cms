<script setup lang="ts">
import LayoutStack from '~/components/layout/LayoutStack.vue'
import LayoutGroup from '~/components/layout/LayoutGroup.vue'
import { UButton, UFormField, UInput } from '#components'
import type { PageContentDraft } from '#shared/schemas/page-form'
import PageSectionFields from '~/components/admin/PageSectionFields.vue'
import PageFeatureCardsFields from '~/components/admin/PageFeatureCardsFields.vue'

const blocks = defineModel<PageContentDraft['blocks']>({ required: true })

function addBlock(type: PageContentDraft['blocks'][number]['type']) {
  const id = crypto.randomUUID()
  blocks.value.push(type === 'section'
    ? { id, type, content: { features: [] } }
    : { id, type, cards: [] })
}

function moveBlock(index: number, direction: -1 | 1) {
  const destination = index + direction
  if (destination < 0 || destination >= blocks.value.length) return
  const [block] = blocks.value.splice(index, 1)
  if (block) blocks.value.splice(destination, 0, block)
}
</script>

<template>
  <LayoutStack
    as="fieldset"
    gap="lg"
  >
    <legend class="form-group-title">
      Content blocks
    </legend>
    <LayoutStack
      v-for="(block, index) in blocks"
      :key="block.id"
      as="fieldset"
      class="form-panel"
    >
      <legend class="form-item-title">
        Block {{ index + 1 }}: {{ block.type === 'section' ? 'Section' : 'Feature cards' }}
      </legend>
      <LayoutGroup>
        <UButton
          type="button"
          variant="outline"
          :disabled="index === 0"
          :aria-label="`Move block ${index + 1} up`"
          @click="moveBlock(index, -1)"
        >
          Move up
        </UButton>
        <UButton
          type="button"
          variant="outline"
          :disabled="index === blocks.length - 1"
          :aria-label="`Move block ${index + 1} down`"
          @click="moveBlock(index, 1)"
        >
          Move down
        </UButton>
        <UButton
          type="button"
          color="error"
          variant="outline"
          :aria-label="`Remove block ${index + 1}`"
          @click="blocks.splice(index, 1)"
        >
          Remove block
        </UButton>
      </LayoutGroup>
      <UFormField
        label="Block type"
        :name="`blocks.${index}.type`"
      >
        <UInput
          :model-value="block.type"
          readonly
          class="form-control"
        />
      </UFormField>

      <PageSectionFields
        v-if="block.type === 'section'"
        v-model="block.content"
        :name="`blocks.${index}.content`"
      />
      <PageFeatureCardsFields
        v-else
        v-model="block.cards"
        :name="`blocks.${index}.cards`"
      />
    </LayoutStack>
    <LayoutGroup>
      <UButton
        type="button"
        variant="outline"
        icon="i-lucide-plus"
        @click="addBlock('section')"
      >
        Add section
      </UButton>
      <UButton
        type="button"
        variant="outline"
        icon="i-lucide-plus"
        @click="addBlock('featureCardBlock')"
      >
        Add feature cards
      </UButton>
    </LayoutGroup>
  </LayoutStack>
</template>
