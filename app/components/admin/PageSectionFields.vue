<script setup lang="ts">
import { UFormField, UInput, USwitch, UTextarea } from '#components'
import type { SectionDraft } from '#shared/schemas/page-form'
import OptionalImageField from '~/components/form/OptionalImageField.vue'
import IconPickerField from '~/components/form/IconPickerField.vue'
import PageFeaturesFields from '~/components/admin/PageFeaturesFields.vue'

defineProps<{ name: string }>()
const section = defineModel<SectionDraft>({ required: true })
</script>

<template>
  <UFormField
    label="Title"
    :name="`${name}.title`"
  >
    <UInput
      v-model.optional="section.title"
      class="form-control"
    />
  </UFormField>
  <UFormField
    label="Description"
    :name="`${name}.description`"
  >
    <UTextarea
      v-model.optional="section.description"
      class="form-control"
    />
  </UFormField>
  <UFormField
    label="Icon"
    :name="`${name}.icon`"
  >
    <IconPickerField v-model="section.icon" />
  </UFormField>
  <OptionalImageField
    v-model="section.image"
    label="Section image"
    :name="`${name}.image`"
  >
    <UFormField
      v-if="section.image"
      :name="`${name}.image.expandable`"
    >
      <USwitch
        v-model="section.image.expandable"
        label="Allow image expansion"
        description="Let visitors open this image at full resolution in a modal."
      />
    </UFormField>
  </OptionalImageField>
  <PageFeaturesFields
    v-model="section.features"
    :name="`${name}.features`"
  />
</template>
