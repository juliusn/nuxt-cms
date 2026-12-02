import type { Ref } from 'vue'
import { useRequestURL, useSeoMeta } from '#imports'
import type { PageContent } from '#shared/types/content'
import { useSiteSettings } from '~/composables/useSiteSettings'
import { resolveSeoImageUrl } from '~/utils/seo'

export function usePageSeo(page: Ref<PageContent | null | undefined>) {
  const { data: site } = useSiteSettings()
  const { origin } = useRequestURL()
  const title = () => page.value?.seo?.title || page.value?.header?.title || site.value?.seo?.title || site.value?.name
  const description = () => page.value?.seo?.description ?? site.value?.seo?.description
  const image = () => resolveSeoImageUrl(page.value?.seo?.image?.src ?? site.value?.seo?.image?.src, origin)

  useSeoMeta({
    title,
    description,
    ogTitle: title,
    ogDescription: description,
    ogImage: image,
    twitterCard: () => image() ? 'summary_large_image' : 'summary'
  })
}
