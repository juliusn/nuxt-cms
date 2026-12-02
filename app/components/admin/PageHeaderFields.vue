<script setup lang="ts">
import LayoutStack from '~/components/layout/LayoutStack.vue'
import { UButton, UFormField, UInput, UTextarea } from '#components'
import type { PageContent } from '#shared/types/content'

const header = defineModel<PageContent['header']>()
</script>

<template>
  <LayoutStack
    as="fieldset"
    class="form-panel"
  >
    <legend class="form-item-title">
      Header
    </legend>
    <template v-if="header">
      <UFormField
        label="Headline"
        name="header.headline"
      >
        <UInput
          v-model.optional="header.headline"
          class="form-control"
        />
      </UFormField>
      <UFormField
        label="Title"
        name="header.title"
      >
        <UInput
          v-model.optional="header.title"
          class="form-control"
        />
      </UFormField>
      <UFormField
        label="Description"
        name="header.description"
      >
        <UTextarea
          v-model.optional="header.description"
          class="form-control"
        />
      </UFormField>
      <UButton
        type="button"
        color="error"
        variant="outline"
        @click="header = undefined"
      >
        Remove header
      </UButton>
    </template>
    <UButton
      v-else
      type="button"
      variant="outline"
      icon="i-lucide-plus"
      @click="header = {}"
    >
      Add header
    </UButton>
  </LayoutStack>
</template>
