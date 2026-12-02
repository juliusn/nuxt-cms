import { defineEventHandler, useRuntimeConfig } from 'nuxt/server'
import { isAdminSetupComplete } from '../../utils/admin'

export default defineEventHandler(async (event) => {
  event.res.headers.set('Cache-Control', 'no-store')
  const initialized = await isAdminSetupComplete()
  const config = useRuntimeConfig()
  const configured = !!(config.oauth.github.clientId && config.oauth.github.clientSecret
    && (initialized || config.auth.setupSecret.length >= 32))
  return { initialized, configured }
})
