import { defineEventHandler, sendRedirect } from 'nuxt/server'
import { githubIdentitySchema } from '../../../shared/schemas/auth'
import { createInitialAdmin, findGitHubAdmin } from '../../utils/admin'
import { hasSetupPermission } from '../../utils/auth-policy'

const github = defineOAuthGitHubEventHandler({
  config: { scope: [], emailRequired: false },
  async onSuccess(event, { user }) {
    const identity = githubIdentitySchema.parse(user)
    const githubId = String(identity.id)
    let admin = await findGitHubAdmin(githubId)
    if (!admin) {
      const session = await getUserSession(event)
      if (hasSetupPermission(session.secure?.setupExpiresAt)) {
        admin = await createInitialAdmin(githubId, identity.login)
      }
    }

    if (!admin) {
      await clearUserSession(event)
      return sendRedirect(event, '/auth/login?error=access-denied')
    }

    await replaceUserSession(event, { user: { ...admin, login: identity.login } })
    return sendRedirect(event, '/admin')
  },
  async onError(event) {
    await clearUserSession(event)
    return sendRedirect(event, '/auth/login?error=github')
  }
})

export default defineEventHandler(async (event) => {
  try {
    return await github(event)
  } catch {
    await clearUserSession(event)
    return sendRedirect(event, '/auth/login?error=github')
  }
})
