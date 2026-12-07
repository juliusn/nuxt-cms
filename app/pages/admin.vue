<script setup lang="ts">
import { NuxtPage, UButton } from '#components'
import LayoutGroup from '~/components/layout/LayoutGroup.vue'
import LayoutStack from '~/components/layout/LayoutStack.vue'
</script>

<template>
  <NuxtPage v-slot="{ Component, route }">
    <LayoutStack gap="lg">
      <LayoutGroup
        v-if="route.name !== 'admin'"
        class="sticky top-(--ui-header-height) z-10 bg-default py-2"
      >
        <UButton
          :to="{ path: '/admin', query: { panel: route.path.startsWith('/admin/edit-image/') ? 'images' : 'pages' } }"
          color="neutral"
          variant="link"
          icon="i-lucide-arrow-left"
        >
          Back to admin panel
        </UButton>
      </LayoutGroup>
      <component :is="Component" />
    </LayoutStack>
  </NuxtPage>
</template>
