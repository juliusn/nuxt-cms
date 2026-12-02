import { $fetch, refreshNuxtData } from '#imports'
import { ref } from 'vue'
import type { Ref } from 'vue'
import type { PageSummary } from '#shared/types/content'

export function usePageActions(pages: Ref<PageSummary[]>, refresh: () => Promise<unknown>) {
  const reordering = ref(false)
  const reorderError = ref<string>()
  const publishingId = ref<number>()
  const publicationError = ref<string>()

  async function updatePublication(id: number, published: boolean) {
    if (publishingId.value !== undefined || reordering.value) return
    const page = pages.value.find(page => page.id === id)
    if (!page || page.published === published) return

    const previousPublished = page.published
    publishingId.value = id
    publicationError.value = undefined
    pages.value = pages.value.map(page => page.id === id ? { ...page, published } : page)

    try {
      try {
        const updated = await $fetch(`/api/pages/${id}/published`, {
          method: 'PATCH',
          body: { published }
        })
        pages.value = pages.value.map(page => page.id === updated.id ? { ...page, published: updated.published } : page)
      } catch {
        pages.value = pages.value.map(page => page.id === id ? { ...page, published: previousPublished } : page)
        publicationError.value = 'The publication status could not be saved. The previous status has been restored.'
        return
      }
      await refreshNuxtData('public-navigation')
    } finally {
      publishingId.value = undefined
    }
  }

  async function reorderPages(ids: number[]) {
    if (reordering.value || publishingId.value !== undefined) return
    const previousPages = pages.value
    const reordered: PageSummary[] = []
    const pagesById = new Map(previousPages.map(page => [page.id, page]))
    if (ids.length !== pagesById.size || new Set(ids).size !== ids.length) return
    for (const id of ids) {
      const page = pagesById.get(id)
      if (!page) return
      reordered.push(page)
    }

    pages.value = reordered
    reordering.value = true
    reorderError.value = undefined

    try {
      try {
        await $fetch('/api/pages/order', { method: 'PUT', body: { ids } })
      } catch (error) {
        pages.value = [...previousPages]
        if (error instanceof Error && 'statusCode' in error && error.statusCode === 409) {
          await refresh()
          reorderError.value = 'The page list changed and has been reloaded. Please reorder it again.'
        } else {
          reorderError.value = 'The new order could not be saved. The previous order has been restored.'
        }
        return
      }
      await refreshNuxtData('public-navigation')
    } finally {
      reordering.value = false
    }
  }

  async function removePage(id: number) {
    pages.value = pages.value.filter(page => page.id !== id)
    await refreshNuxtData('public-navigation')
  }

  return {
    reordering,
    reorderError,
    publishingId,
    publicationError,
    updatePublication,
    reorderPages,
    removePage
  }
}
