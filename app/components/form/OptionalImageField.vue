<script setup lang="ts">
import { UButton } from '#components'
import type { ImageDraft } from '#shared/schemas/image'
import ImageUploadField from '~/components/form/ImageUploadField.vue'
import LayoutStack from '~/components/layout/LayoutStack.vue'

defineProps<{ label: string, name: string }>()
const image = defineModel<ImageDraft>()
</script>

<template>
  <LayoutStack as="fieldset">
    <legend class="form-item-title">
      {{ label }}
    </legend>
    <template v-if="image">
      <ImageUploadField
        v-model="image"
        :name="name"
      />
      <slot />
      <UButton
        type="button"
        color="error"
        variant="outline"
        @click="image = undefined"
      >
        Remove {{ label.toLowerCase() }}
      </UButton>
    </template>
    <UButton
      v-else
      type="button"
      variant="outline"
      icon="i-lucide-plus"
      @click="image = { file: null, alt: '' }"
    >
      Add {{ label.toLowerCase() }}
    </UButton>
  </LayoutStack>
</template>
