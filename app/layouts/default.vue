<script setup lang="ts">
import { UColorModeButton, UContainer, UHeader, UMain, UNavigationMenu, UPage, UPageBody } from '#components'
import { useError, useFetch, useHead, useRequestURL, useSeoMeta } from '#imports'
import AdminMenu from '~/components/admin/AdminMenu.vue'
import { useSiteSettings } from '~/composables/useSiteSettings'
import { resolveSeoImageUrl } from '~/utils/seo'

const error = useError()
const { origin } = useRequestURL()
const [{ data: site }, { data: navigation }] = await Promise.all([
  useSiteSettings(),
  useFetch('/api/public/navigation', {
    key: 'public-navigation',
    default: () => []
  })
])

useHead({
  meta: [
    { name: 'viewport', content: 'width=device-width, initial-scale=1' }
  ],
  link: [
    { rel: 'icon', type: 'image/svg+xml', href: '/favicon.ico' }
  ],
  htmlAttrs: {
    lang: 'en'
  }
})

const title = () => error.value
  ? `${error.value.statusCode} - ${error.value.statusMessage || 'Something went wrong'}`
  : site.value?.seo?.title || site.value?.name
const description = () => error.value ? undefined : site.value?.seo?.description
const image = () => error.value ? undefined : resolveSeoImageUrl(site.value?.seo?.image?.src, origin)

useSeoMeta({
  title,
  description,
  ogTitle: title,
  ogDescription: description,
  ogImage: image,
  twitterCard: () => image() ? 'summary_large_image' : 'summary',
  robots: () => error.value ? 'noindex, nofollow' : undefined
})
</script>

<template>
  <div>
    <UHeader>
      <template #title>
        <img
          v-if="site?.logo"
          :alt="site.logo.alt || site.name"
          :src="site.logo.src"
          class="h-8 w-auto"
        >
        <span v-else-if="site">{{ site.name }}</span>
      </template>

      <UNavigationMenu
        :items="navigation"
        variant="link"
      />

      <template #body>
        <UNavigationMenu
          :items="navigation"
          orientation="vertical"
          variant="link"
        />
      </template>

      <template #right>
        <UColorModeButton />
        <AdminMenu />
      </template>
    </UHeader>

    <UMain>
      <UContainer class="max-w-4xl">
        <UPage>
          <UPageBody>
            <slot />
          </UPageBody>
        </UPage>
      </UContainer>
    </UMain>
  </div>
</template>
