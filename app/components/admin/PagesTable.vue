<script setup lang="ts">
import { UButton, USwitch, UTable } from '#components'
import type { TableColumn } from '@nuxt/ui'
import { useSortable } from '@vueuse/integrations/useSortable'
import { computed, nextTick, ref, useTemplateRef, watch } from 'vue'
import type { PageSummary } from '#shared/types/content'
import LayoutStack from '~/components/layout/LayoutStack.vue'
import DeletePageModal from '~/components/admin/DeletePageModal.vue'

const { pages, loading = false, reordering = false, publishingId, onDeleted } = defineProps<{
  pages: PageSummary[]
  loading?: boolean
  reordering?: boolean
  publishingId?: number
  onDeleted?: (id: number) => Promise<void> | void
}>()

const emit = defineEmits<{
  'reorder': [ids: number[]]
  'publication-change': [id: number, published: boolean]
}>()
const pageToDelete = ref<PageSummary>()
const deleteModalOpen = ref(false)
const movingId = ref<number>()
const orderedPages = ref([...pages])
const tableContainer = useTemplateRef<HTMLElement>('tableContainer')
const tableBody = computed(() => tableContainer.value?.querySelector('tbody') ?? null)
const busy = computed(() => loading || reordering || publishingId !== undefined || deleteModalOpen.value)
const reorderDisabled = computed(() => busy.value || pages.length < 2)

watch(() => pages, (value) => {
  orderedPages.value = [...value]
})

const { option } = useSortable(tableBody, orderedPages, {
  handle: '.page-drag-handle',
  animation: 150,
  watchElement: true,
  disabled: reorderDisabled.value,
  async onEnd(event) {
    if (event.oldIndex === event.newIndex) return
    // VueUse updates the array on the next tick after restoring Sortable's DOM move.
    await nextTick()
    movingId.value = orderedPages.value[event.newIndex ?? -1]?.id
    emit('reorder', orderedPages.value.map(page => page.id))
  }
})

watch(reorderDisabled, value => option('disabled', value))
watch(() => reordering, (value) => {
  if (!value) movingId.value = undefined
})

function movePage(index: number, direction: -1 | 1) {
  if (reorderDisabled.value) return
  const destination = index + direction
  if (destination < 0 || destination >= orderedPages.value.length) return

  const reordered = [...orderedPages.value]
  const [page] = reordered.splice(index, 1)
  if (!page) return
  movingId.value = page.id
  reordered.splice(destination, 0, page)
  orderedPages.value = reordered
  emit('reorder', reordered.map(page => page.id))
}

function confirmDelete(page: PageSummary) {
  pageToDelete.value = page
  deleteModalOpen.value = true
}

const columns: TableColumn<PageSummary>[] = [
  { id: 'reorder', header: 'Order' },
  { accessorKey: 'slug', header: 'Route' },
  { accessorKey: 'navigationLabel', header: 'Navigation label' },
  { accessorKey: 'published', header: 'Published' },
  { id: 'preview', header: 'Preview' },
  { id: 'edit', header: 'Edit' },
  { id: 'delete', header: 'Delete' }
]

function pageRoute(slug: string) {
  return `/${slug}`
}
</script>

<template>
  <LayoutStack>
    <p
      v-if="reordering"
      role="status"
      class="form-empty"
    >
      Saving page order…
    </p>
    <div ref="tableContainer">
      <UTable
        :data="orderedPages"
        :columns="columns"
        :get-row-id="page => String(page.id)"
        :loading="loading"
        :empty="loading ? 'Loading pages…' : 'No pages yet.'"
        caption="Existing pages"
      >
        <template #reorder-cell="{ row }">
          <UButton
            color="neutral"
            variant="ghost"
            icon="i-lucide-grip-vertical"
            class="page-drag-handle"
            :disabled="reorderDisabled"
            :loading="reordering && movingId === row.original.id"
            :aria-label="`Reorder ${pageRoute(row.original.slug)} using drag or arrow keys`"
            title="Drag to reorder, or use the Up and Down arrow keys"
            @keydown.up.prevent="movePage(row.index, -1)"
            @keydown.down.prevent="movePage(row.index, 1)"
          />
        </template>
        <template #slug-cell="{ row }">
          <span class="font-mono">{{ pageRoute(row.original.slug) }}</span>
        </template>

        <template #published-cell="{ row }">
          <USwitch
            :model-value="row.original.published"
            :aria-label="`Published status of ${pageRoute(row.original.slug)}`"
            :loading="publishingId === row.original.id"
            :disabled="busy"
            @update:model-value="emit('publication-change', row.original.id, $event)"
          />
        </template>

        <template #preview-cell="{ row }">
          <UButton
            :to="`/admin/preview/${row.original.id}`"
            color="primary"
            variant="outline"
            icon="i-lucide-eye"
            :aria-label="`Preview ${pageRoute(row.original.slug)}`"
            title="Preview page"
          />
        </template>

        <template #edit-cell="{ row }">
          <UButton
            :to="`/admin/edit-page/${row.original.id}`"
            color="primary"
            variant="outline"
            icon="i-lucide-pencil"
            :aria-label="`Edit ${pageRoute(row.original.slug)}`"
            title="Edit page"
          />
        </template>

        <template #delete-cell="{ row }">
          <UButton
            color="error"
            variant="outline"
            icon="i-lucide-trash-2"
            :aria-label="`Delete ${pageRoute(row.original.slug)}`"
            title="Delete page"
            :disabled="busy"
            @click="confirmDelete(row.original)"
          />
        </template>
      </UTable>
    </div>
    <DeletePageModal
      v-if="pageToDelete"
      v-model:open="deleteModalOpen"
      :page="pageToDelete"
      @deleted="onDeleted"
    />
  </LayoutStack>
</template>
