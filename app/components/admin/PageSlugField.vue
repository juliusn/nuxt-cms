<script setup lang="ts">
import { UFormField, UInput } from '#components'
import { normalizePageSlug, pageSlugMaxLength, pageSlugPattern } from '#shared/schemas/page'

const slug = defineModel<string>({ required: true })

function onSlugInput(event: Event) {
  const input = event.target
  if (!(input instanceof HTMLInputElement)) return

  const value = input.value
  const normalized = normalizePageSlug(value)
  slug.value = normalized

  if (value !== normalized) {
    const start = input.selectionStart
    const end = input.selectionEnd
    input.value = normalized
    if (start !== null && end !== null) {
      input.setSelectionRange(
        normalizePageSlug(value.slice(0, start)).length,
        normalizePageSlug(value.slice(0, end)).length
      )
    }
  }
}
</script>

<template>
  <UFormField
    label="Route"
    name="slug"
    :description="`Up to ${pageSlugMaxLength} characters: letters, numbers, and single hyphens.`"
    required
  >
    <UInput
      v-model="slug"
      :maxlength="pageSlugMaxLength"
      :pattern="pageSlugPattern.source"
      autocapitalize="none"
      :spellcheck="false"
      class="form-control"
      @input="onSlugInput"
    />
  </UFormField>
</template>
