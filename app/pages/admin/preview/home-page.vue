<script setup lang="ts">
import { createError, useSeoMeta } from '#imports'
import ContentRenderer from '~/components/ContentRenderer.vue'
import { useHomePage } from '~/composables/useHomePage'
import { usePageSeo } from '~/composables/usePageSeo'

const { data: page, error } = await useHomePage()
if (error.value || !page.value) {
  throw createError({
    fatal: true,
    statusCode: error.value?.statusCode ?? 500,
    statusMessage: 'Could not load home page preview'
  })
}

usePageSeo(page)
useSeoMeta({ robots: 'noindex, nofollow' })
</script>

<template>
  <ContentRenderer
    v-if="page"
    :header="page.header"
    :blocks="page.blocks"
  />
</template>
