import { useFetch } from '#imports'
import { usePageSeo } from '~/composables/usePageSeo'

export function usePublishedPage(slug: string) {
  const request = useFetch('/api/public/page', { key: `published-page:${slug}`, query: { slug } })
  usePageSeo(request.data)
  return request
}
