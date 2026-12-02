<script setup lang="ts">
import { createError } from '#imports'
import ContentRenderer from '~/components/ContentRenderer.vue'
import { useHomePage } from '~/composables/useHomePage'
import { usePageSeo } from '~/composables/usePageSeo'

const { data: page, error } = await useHomePage()
if (error.value) {
  throw createError({
    fatal: true,
    statusCode: error.value.statusCode ?? 500,
    statusMessage: 'Could not load home page'
  })
}
usePageSeo(page)
</script>

<template>
  <ContentRenderer
    v-if="page"
    :header="page.header"
    :blocks="page.blocks"
  />
</template>
