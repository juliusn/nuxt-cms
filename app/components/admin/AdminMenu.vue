<script setup lang="ts">
import { UButton, UDropdownMenu } from '#components'
import type { DropdownMenuItem } from '@nuxt/ui'
import { navigateTo, useRoute, useToast, useUserSession } from '#imports'
import { computed, ref } from 'vue'

const { loggedIn, clear } = useUserSession()
const route = useRoute()
const toast = useToast()
const signingOut = ref(false)
const withinAdmin = computed(() => route.path === '/admin' || route.path.startsWith('/admin/'))
const items = computed<DropdownMenuItem[][]>(() => [
  [
    { label: 'Site settings', icon: 'i-lucide-settings', to: '/admin?panel=site', exactQuery: true },
    { label: 'Pages', icon: 'i-lucide-files', to: '/admin?panel=pages', exactQuery: true },
    { label: 'Images', icon: 'i-lucide-images', to: '/admin?panel=images', exactQuery: true }
  ],
  [
    {
      label: 'Sign out',
      icon: 'i-lucide-log-out',
      loading: signingOut.value,
      disabled: signingOut.value,
      onSelect: signOut
    }
  ]
])

async function signOut() {
  if (signingOut.value) return
  signingOut.value = true
  try {
    await clear()
    await navigateTo('/auth/login')
  } catch {
    toast.add({ title: 'Could not sign out. Please try again.', color: 'error' })
  } finally {
    signingOut.value = false
  }
}
</script>

<template>
  <UDropdownMenu
    v-if="loggedIn"
    :items="items"
    :content="{ align: 'end' }"
    :disabled="signingOut"
  >
    <UButton
      icon="i-lucide-settings"
      aria-label="Open admin menu"
      size="md"
      :color="withinAdmin ? 'primary' : 'neutral'"
      variant="ghost"
      :loading="signingOut"
    />
  </UDropdownMenu>
</template>
