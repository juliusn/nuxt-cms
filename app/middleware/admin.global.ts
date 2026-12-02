import { defineNuxtRouteMiddleware, navigateTo, useUserSession } from '#imports'

export default defineNuxtRouteMiddleware(async (to) => {
  if (to.path !== '/admin' && !to.path.startsWith('/admin/')) return
  const { loggedIn, fetch: refreshSession } = useUserSession()
  await refreshSession()
  if (!loggedIn.value) return navigateTo('/auth/login')
})
