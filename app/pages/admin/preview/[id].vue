<script setup lang="ts">
import { createError, definePageMeta, useFetch, useRoute, useSeoMeta } from '#imports'
import ContentRenderer from '~/components/ContentRenderer.vue'

definePageMeta({ key: route => route.path })

const route = useRoute('admin-preview-id')
const { data: page, error } = await useFetch(() => `/api/pages/${route.params.id}/preview`)

if (error.value) {
  throw createError({
    fatal: true,
    statusCode: error.value.statusCode ?? 500,
    statusMessage: error.value.statusCode === 404 ? 'Page not found' : 'Could not load page preview'
  })
}

if (!page.value) {
  throw createError({ statusCode: 404, statusMessage: 'Page not found', fatal: true })
}

useSeoMeta({
  title: () => page.value?.seo?.title || page.value?.header?.title || 'Page preview',
  robots: 'noindex, nofollow'
})
</script>

<template>
  <ContentRenderer
    v-if="page"
    :header="page.header"
    :blocks="page.blocks"
  />
</template>
