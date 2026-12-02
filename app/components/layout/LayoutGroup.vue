<script setup lang="ts">
const { as: tag = 'div', gap = 'sm' } = defineProps<{
  as?: keyof HTMLElementTagNameMap
  gap?: 'sm' | 'md' | 'lg'
}>()
</script>

<template>
  <component
    :is="tag"
    class="layout-group"
    :data-gap="gap"
  >
    <slot />
  </component>
</template>
