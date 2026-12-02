<script setup lang="ts">
import { createError, definePageMeta, useRoute } from '#imports'
import { pageSlugMaxLength, pageSlugPattern } from '#shared/schemas/page'
import ContentRenderer from '~/components/ContentRenderer.vue'
import { usePublishedPage } from '~/composables/usePublishedPage'

definePageMeta({
  key: route => route.path,
  validate: route => 'page' in route.params && typeof route.params.page === 'string'
    && route.params.page.length <= pageSlugMaxLength
    && pageSlugPattern.test(route.params.page)
})

const route = useRoute('page')

const { data: page, error } = await usePublishedPage(route.params.page)

if (error.value) {
  throw createError({
    fatal: true,
    status: error.value.status ?? 500,
    statusText: error.value.status === 404 ? 'Page not found' : 'Could not load page'
  })
}

if (!page.value) {
  throw createError({
    fatal: true,
    status: 404,
    statusText: 'Page not found'
  })
}
</script>

<template>
  <ContentRenderer
    v-if="page"
    :header="page.header"
    :blocks="page.blocks"
  />
</template>
