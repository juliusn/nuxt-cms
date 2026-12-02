<script setup lang="ts">
import LayoutStack from '~/components/layout/LayoutStack.vue'
import { UButton, UFormField, UInput, UTextarea } from '#components'
import type { SeoDraft } from '#shared/schemas/seo'
import OptionalImageField from '~/components/form/OptionalImageField.vue'

const seo = defineModel<SeoDraft>()
</script>

<template>
  <LayoutStack
    as="fieldset"
    class="form-panel"
  >
    <legend class="form-item-title">
      SEO
    </legend>
    <template v-if="seo">
      <UFormField
        label="SEO title"
        name="seo.title"
        required
      >
        <UInput
          v-model="seo.title"
          class="form-control"
        />
      </UFormField>
      <UFormField
        label="SEO description"
        name="seo.description"
      >
        <UTextarea
          v-model.optional="seo.description"
          class="form-control"
        />
      </UFormField>
      <OptionalImageField
        v-model="seo.image"
        label="Social image"
        name="seo.image"
      />
      <UButton
        type="button"
        color="error"
        variant="outline"
        @click="seo = undefined"
      >
        Remove SEO
      </UButton>
    </template>
    <UButton
      v-else
      type="button"
      variant="outline"
      icon="i-lucide-plus"
      @click="seo = { title: '' }"
    >
      Add SEO
    </UButton>
  </LayoutStack>
</template>
