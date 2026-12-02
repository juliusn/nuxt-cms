<script setup lang="ts">
const { as: tag = 'div', gap = 'md' } = defineProps<{
  as?: keyof HTMLElementTagNameMap
  gap?: 'sm' | 'md' | 'lg'
}>()
</script>

<template>
  <component
    :is="tag"
    class="layout-stack"
    :data-gap="gap"
  >
    <slot />
  </component>
</template>
