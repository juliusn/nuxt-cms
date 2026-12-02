<script setup lang="ts">
import { computed } from 'vue'
import { Vue3IconPicker } from 'vue3-icon-picker'
import 'vue3-icon-picker/dist/style.css'
import { ClientOnly, UButton } from '#components'
import { useAppConfig, useColorMode } from '#imports'
import { useFormField } from '@nuxt/ui/composables/useFormField'

const icon = defineModel<string>()
const colorMode = useColorMode()
const appConfig = useAppConfig()
const { labelId, disabled, ariaAttrs, emitFormChange, emitFormFocus, emitFormBlur } = useFormField({}, { bind: false })
const pickerValue = computed(() => {
  const value = icon.value
  if (!value?.startsWith('i-')) return value || null

  const name = value.slice(2)
  const collection = appConfig.icon.collections
    ?.filter(prefix => name.startsWith(`${prefix}-`))
    .sort((a, b) => b.length - a.length)[0]
  return collection ? `${collection}:${name.slice(collection.length + 1)}` : value
})

function selectIcon(value: string | string[] | null) {
  if (disabled.value || Array.isArray(value)) return
  icon.value = value || undefined
  emitFormChange()
}

function preventSearchSubmit(event: KeyboardEvent) {
  if (event.target instanceof HTMLInputElement) event.preventDefault()
}
</script>

<template>
  <div
    v-bind="ariaAttrs"
    class="form-control"
    role="group"
    :aria-labelledby="labelId"
    :aria-disabled="disabled"
    :inert="disabled"
    @focusin="emitFormFocus"
    @focusout="emitFormBlur"
    @keydown.enter="preventSearchSubmit"
  >
    <ClientOnly>
      <Vue3IconPicker
        :model-value="pickerValue"
        :disabled="disabled"
        :theme="colorMode.value === 'dark' ? 'dark' : 'light'"
        selected-icon-color="var(--ui-primary)"
        placeholder="Select an icon"
        search-placeholder="Search icons"
        value-type="name"
        input-size="large"
        clearable
        @update:model-value="selectIcon"
      />
      <template #fallback>
        <UButton
          class="form-control"
          color="neutral"
          variant="outline"
          disabled
        >
          {{ icon || 'Select an icon' }}
        </UButton>
      </template>
    </ClientOnly>
    <p
      v-if="icon"
      class="form-empty mt-1"
    >
      {{ pickerValue }}
    </p>
  </div>
</template>

<style scoped>
.form-control :deep(.v3ip__custom-select) {
  --v3ip-surface: var(--ui-bg);
  --v3ip-ground: var(--ui-bg-elevated);
  --v3ip-ink: var(--ui-text);
  --v3ip-muted: var(--ui-text-muted);
  --v3ip-line: var(--ui-border-accented);
  --v3ip-accent: var(--ui-primary);
  --v3ip-radius: var(--ui-radius);

  min-width: 0;
  font: inherit;
}

.form-control[aria-disabled="true"] {
  opacity: 0.5;
}
</style>
