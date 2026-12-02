import { createError } from 'nuxt/server'
import { getSessionAdmin } from '../utils/admin'

export default defineNitroPlugin(() => {
  sessionHooks.hook('fetch', async (session, event) => {
    if (session.user && !await getSessionAdmin(session.user)) {
      await clearUserSession(event)
      throw createError({ status: 401, message: 'Session is no longer authorized' })
    }
  })
})
