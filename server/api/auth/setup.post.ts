import { createError, defineEventHandler, readValidatedBody, useRuntimeConfig } from 'nuxt/server'
import { setupSchema } from '../../../shared/schemas/auth'
import { isAdminSetupComplete } from '../../utils/admin'
import { matchesSetupSecret } from '../../utils/auth-policy'

export default defineEventHandler(async (event) => {
  if (await isAdminSetupComplete()) {
    throw createError({ status: 403, message: 'Admin setup is already complete' })
  }

  const config = useRuntimeConfig()
  if (!config.oauth.github.clientId || !config.oauth.github.clientSecret || config.auth.setupSecret.length < 32) {
    throw createError({ status: 503, message: 'Authentication is not configured' })
  }
  const { secret } = await readValidatedBody(event, setupSchema.parse)
  if (!matchesSetupSecret(secret, config.auth.setupSecret)) {
    throw createError({ status: 403, message: 'Invalid installation secret' })
  }

  await replaceUserSession(event, { secure: { setupExpiresAt: Date.now() + 10 * 60 * 1000 } }, { maxAge: 10 * 60 })
  return { authorized: true }
})
