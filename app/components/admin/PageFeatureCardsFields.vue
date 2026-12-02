<script setup lang="ts">
import LayoutStack from '~/components/layout/LayoutStack.vue'
import { UButton, UFormField, UInput, UTextarea } from '#components'
import type { CardWithFeatures } from '#shared/types/content'
import PageFeaturesFields from '~/components/admin/PageFeaturesFields.vue'
import IconPickerField from '~/components/form/IconPickerField.vue'

defineProps<{ name: string }>()
const cards = defineModel<CardWithFeatures[]>({ required: true })
</script>

<template>
  <p
    v-if="!cards.length"
    class="form-empty"
  >
    No cards added.
  </p>
  <LayoutStack
    v-for="(card, cardIndex) in cards"
    :key="cardIndex"
    as="fieldset"
    class="form-panel"
  >
    <legend class="form-item-title">
      Card {{ cardIndex + 1 }}
    </legend>
    <UFormField
      label="Title"
      :name="`${name}.${cardIndex}.title`"
    >
      <UInput
        v-model.optional="card.title"
        class="form-control"
      />
    </UFormField>
    <UFormField
      label="Description"
      :name="`${name}.${cardIndex}.description`"
    >
      <UTextarea
        v-model.optional="card.description"
        class="form-control"
      />
    </UFormField>
    <UFormField
      label="Icon"
      :name="`${name}.${cardIndex}.icon`"
    >
      <IconPickerField v-model="card.icon" />
    </UFormField>
    <UFormField
      label="Link"
      :name="`${name}.${cardIndex}.to`"
    >
      <UInput
        v-model.optional="card.to"
        class="form-control"
        placeholder="/about"
      />
    </UFormField>
    <PageFeaturesFields
      v-model="card.features"
      :name="`${name}.${cardIndex}.features`"
    />
    <UButton
      type="button"
      color="error"
      variant="outline"
      :aria-label="`Remove card ${cardIndex + 1}`"
      @click="cards.splice(cardIndex, 1)"
    >
      Remove card
    </UButton>
  </LayoutStack>
  <UButton
    type="button"
    variant="outline"
    icon="i-lucide-plus"
    @click="cards.push({ features: [] })"
  >
    Add card
  </UButton>
</template>
