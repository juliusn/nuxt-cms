<script setup lang="ts">
import { UAlert, UButton, UCard } from '#components'
import { useFetch } from '#imports'
import { usePageActions } from '~/composables/usePageActions'
import PagesTable from '~/components/admin/PagesTable.vue'
import LayoutGroup from '~/components/layout/LayoutGroup.vue'
import LayoutStack from '~/components/layout/LayoutStack.vue'

const { data: pages, status, error, refresh } = await useFetch('/api/pages', {
  default: () => []
})
const {
  reordering,
  reorderError,
  publishingId,
  publicationError,
  updatePublication,
  reorderPages,
  removePage
} = usePageActions(pages, refresh)
</script>

<template>
  <LayoutStack gap="lg">
    <UCard
      as="section"
      aria-labelledby="home-page-heading"
    >
      <template #title>
        <LayoutGroup class="justify-between">
          <h2 id="home-page-heading">
            Home page
          </h2>
          <LayoutGroup>
            <UButton
              to="/admin/preview/home-page"
              icon="i-lucide-eye"
              variant="outline"
            >
              Preview home page
            </UButton>
            <UButton
              to="/admin/edit-home-page"
              icon="i-lucide-pencil"
              variant="outline"
            >
              Edit home page
            </UButton>
          </LayoutGroup>
        </LayoutGroup>
      </template>
    </UCard>

    <UCard
      as="section"
      aria-labelledby="navigation-pages-heading"
    >
      <template #title>
        <LayoutGroup class="justify-between">
          <h2 id="navigation-pages-heading">
            Navigation pages
          </h2>
          <UButton
            to="/admin/new-page"
            icon="i-lucide-plus"
          >
            Create a new page
          </UButton>
        </LayoutGroup>
      </template>
      <LayoutStack>
        <UAlert
          v-if="publicationError"
          color="error"
          variant="outline"
          title="Could not update publication status"
          :description="publicationError"
        />
        <UAlert
          v-if="reorderError"
          color="error"
          variant="outline"
          title="Could not save page order"
          :description="reorderError"
        />
        <UAlert
          v-if="error"
          color="error"
          variant="outline"
          title="Could not load pages"
          description="Please try again."
          :actions="[{
            label: 'Retry',
            color: 'neutral',
            variant: 'outline',
            loadingAuto: true,
            onClick: () => refresh()
          }]"
        />
        <PagesTable
          v-else
          :pages="pages"
          :loading="status === 'pending'"
          :reordering="reordering"
          :publishing-id="publishingId"
          @deleted="removePage"
          @reorder="reorderPages"
          @publication-change="updatePublication"
        />
      </LayoutStack>
    </UCard>
  </LayoutStack>
</template>
