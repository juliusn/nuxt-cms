<script setup lang="ts">
import LayoutStack from '~/components/layout/LayoutStack.vue'
import { UButton, UFormField, UInput, UTextarea } from '#components'
import type { Section } from '#shared/types/content'
import IconPickerField from '~/components/form/IconPickerField.vue'

defineProps<{ name: string }>()
const features = defineModel<Section['features']>({ required: true })
</script>

<template>
  <LayoutStack as="fieldset">
    <legend class="form-item-title">
      Features
    </legend>
    <p
      v-if="!features.length"
      class="form-empty"
    >
      No features added.
    </p>
    <LayoutStack
      v-for="(feature, index) in features"
      :key="index"
      as="fieldset"
      class="form-panel"
    >
      <legend class="form-item-title">
        Feature {{ index + 1 }}
      </legend>
      <UFormField
        label="Title"
        :name="`${name}.${index}.title`"
      >
        <UInput
          v-model.optional="feature.title"
          class="form-control"
        />
      </UFormField>
      <UFormField
        label="Description"
        :name="`${name}.${index}.description`"
      >
        <UTextarea
          v-model.optional="feature.description"
          class="form-control"
        />
      </UFormField>
      <UFormField
        label="Icon"
        :name="`${name}.${index}.icon`"
      >
        <IconPickerField v-model="feature.icon" />
      </UFormField>
      <UFormField
        label="Link"
        :name="`${name}.${index}.to`"
      >
        <UInput
          v-model.optional="feature.to"
          class="form-control"
          placeholder="/about"
        />
      </UFormField>
      <UButton
        type="button"
        color="error"
        variant="outline"
        :aria-label="`Remove feature ${index + 1}`"
        @click="features.splice(index, 1)"
      >
        Remove feature
      </UButton>
    </LayoutStack>
    <UButton
      type="button"
      variant="outline"
      icon="i-lucide-plus"
      @click="features.push({})"
    >
      Add feature
    </UButton>
  </LayoutStack>
</template>
