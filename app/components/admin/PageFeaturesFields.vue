<script setup lang="ts">
import LayoutStack from '~/components/layout/LayoutStack.vue'
import LayoutGroup from '~/components/layout/LayoutGroup.vue'
import { UButton, UFieldGroup, UFormField, UInput, UTextarea } from '#components'
import type { Section } from '#shared/types/content'
import IconPickerField from '~/components/form/IconPickerField.vue'

defineProps<{ name: string }>()
const features = defineModel<Section['features']>({ required: true })

function moveFeature(index: number, direction: -1 | 1) {
  const destination = index + direction
  if (destination < 0 || destination >= features.value.length) return
  const [feature] = features.value.splice(index, 1)
  if (feature) features.value.splice(destination, 0, feature)
}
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
      <LayoutGroup>
        <UFieldGroup>
          <UButton
            type="button"
            variant="outline"
            icon="i-lucide-arrow-up"
            :disabled="index === 0"
            :aria-label="`Move feature ${index + 1} up`"
            @click="moveFeature(index, -1)"
          />
          <UButton
            type="button"
            variant="outline"
            icon="i-lucide-arrow-down"
            :disabled="index === features.length - 1"
            :aria-label="`Move feature ${index + 1} down`"
            @click="moveFeature(index, 1)"
          />
        </UFieldGroup>
        <UButton
          type="button"
          color="error"
          variant="outline"
          :aria-label="`Remove feature ${index + 1}`"
          @click="features.splice(index, 1)"
        >
          Remove feature
        </UButton>
      </LayoutGroup>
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
