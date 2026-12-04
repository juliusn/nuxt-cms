<script setup lang="ts">
import { UColorModeSelect, UContainer, UHeader, UMain, UNavigationMenu, UPage, UPageBody } from '#components'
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

useHead(() => ({
  meta: [
    { name: 'viewport', content: 'width=device-width, initial-scale=1' }
  ],
  link: [
    { rel: 'icon', href: site.value?.favicon?.src || '/favicon.ico' }
  ],
  htmlAttrs: {
    lang: 'en'
  }
}))

const title = () => error.value
  ? `${error.value.status ?? 500} - ${error.value.statusText || 'Something went wrong'}`
  : site.value?.seo?.title || site.value?.name
const description = () => error.value ? undefined : site.value?.seo?.description
const image = () => error.value ? undefined : resolveSeoImageUrl(site.value?.seo?.image?.src, origin)

useSeoMeta({
  title,
  description,
  ogTitle: title,
  ogDescription: description,
  ogImage: image,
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
        <span v-else>{{ site?.name ?? "Untitled" }}</span>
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
        <LayoutGroup>
          <UColorModeSelect
            aria-label="Color mode"
            variant="ghost"
            :ui="{
              base: 'size-8 p-0',
              leading: 'inset-0 justify-center p-0',
              value: 'sr-only',
              trailing: 'hidden',
              content: 'min-w-32'
            }"
          />
          <AdminMenu />
        </LayoutGroup>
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
