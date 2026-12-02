<script setup lang="ts">
import { UAlert, UAuthForm, UPageCard } from '#components'
import type { AuthFormField, FormSubmitEvent } from '@nuxt/ui'
import { $fetch, navigateTo, useFetch, useRoute, useSeoMeta, useUserSession } from '#imports'
import { computed, ref } from 'vue'
import { setupSchema } from '#shared/schemas/auth'

const { data: auth, status, error, refresh } = await useFetch('/api/auth/status', { key: 'auth-status' })
const { loggedIn } = useUserSession()
if (loggedIn.value) await navigateTo('/admin')

const route = useRoute()
const settingUp = ref(false)
const setupError = ref<string>()
const title = computed(() => auth.value?.initialized ? 'Sign in' : 'Set up your CMS')

const fields = [{
  name: 'secret',
  type: 'password',
  label: 'Installation secret',
  autocomplete: 'off',
  required: true
}] satisfies AuthFormField[]

const providers = computed(() => [{
  label: 'Continue with GitHub',
  icon: 'i-simple-icons-github',
  to: '/auth/github',
  external: true,
  disabled: !auth.value?.configured
}])

const loginError = computed(() => {
  if (route.query.error === 'access-denied') return 'This GitHub account does not have admin access.'
  if (route.query.error === 'github') return 'GitHub sign-in could not be completed. Please try again.'
  return undefined
})

useSeoMeta({ title, robots: 'noindex, nofollow' })

async function authorizeSetup(event: FormSubmitEvent<{ secret: string }>) {
  if (settingUp.value || !auth.value?.configured) return
  settingUp.value = true
  setupError.value = undefined
  try {
    await $fetch('/api/auth/setup', { method: 'POST', body: event.data })
    await navigateTo('/auth/github', { external: true })
  } catch {
    setupError.value = 'Setup could not be completed. Check the installation secret or reload the page and try again.'
  } finally {
    settingUp.value = false
  }
}
</script>

<template>
  <UPageCard class="cms-form">
    <UAlert
      v-if="error"
      color="error"
      variant="outline"
      title="Could not load sign-in"
      :actions="[{ label: 'Retry', loadingAuto: true, onClick: () => refresh() }]"
    />
    <UAuthForm
      v-else
      :description="auth?.initialized
        ? 'Sign in with the GitHub account linked to this installation.'
        : 'Enter the installation secret, then link your GitHub account as the site admin.'"
      icon="i-lucide-shield-check"
      :fields="auth?.initialized ? undefined : fields"
      :providers="auth?.initialized ? providers : undefined"
      :schema="setupSchema"
      :loading="settingUp"
      :disabled="settingUp || status === 'pending' || !auth?.configured"
      :submit="{ label: 'Continue with GitHub', icon: 'i-simple-icons-github' }"
      @submit="authorizeSetup"
    >
      <template #title>
        <h1>{{ title }}</h1>
      </template>
      <template #validation>
        <UAlert
          v-if="setupError"
          color="error"
          variant="outline"
          :title="setupError"
        />
      </template>
      <template #footer>
        <UAlert
          v-if="!auth?.configured"
          color="warning"
          variant="outline"
          title="Sign-in is not configured for this installation yet."
        />
        <UAlert
          v-else-if="loginError"
          color="error"
          variant="outline"
          :title="loginError"
        />
      </template>
    </UAuthForm>
  </UPageCard>
</template>
