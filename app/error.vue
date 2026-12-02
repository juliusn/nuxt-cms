<script setup lang="ts">
import { NuxtLayout, UApp, UError } from '#components'
import type { NuxtError } from '#app'

defineProps<{ error: NuxtError }>()
</script>

<template>
  <UApp>
    <NuxtLayout name="default">
      <UError
        :error="error"
        :as="{ root: 'div' }"
        :ui="{ root: 'min-h-0' }"
      />
    </NuxtLayout>
  </UApp>
</template>
