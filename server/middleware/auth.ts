import { createError, defineEventHandler, getRequestHeader, getRequestURL, isNuxtError, sendRedirect, useRuntimeConfig } from 'nuxt/server'
import { requireSiteAdmin } from '../utils/admin'
import { isPublicApiRequest, isReadRequest, isTrustedWriteRequest } from '../utils/auth-policy'

export default defineEventHandler(async (event) => {
  const url = getRequestURL(event)
  let path: string
  try {
    path = decodeURIComponent(url.pathname).replace(/\/{2,}/g, '/')
  } catch {
    throw createError({ status: 400, message: 'Invalid request path' })
  }

  const adminRoute = path === '/admin' || path.startsWith('/admin/')

  if (adminRoute || path.startsWith('/auth/') || path.startsWith('/api/auth/') || path === '/api/_auth/session') {
    event.res.headers.set('Cache-Control', 'private, no-store')
  }

  if (adminRoute) {
    try {
      await requireSiteAdmin(event)
    } catch (error) {
      if (isNuxtError(error) && (error.status === 401 || error.status === 403)) {
        return sendRedirect(event, '/auth/login')
      }
      throw error
    }
    return
  }

  if (!path.startsWith('/api/')) return
  const method = event.req.method
  if (!isPublicApiRequest(path, method)) {
    event.res.headers.set('Cache-Control', 'private, no-store')
    await requireSiteAdmin(event)
  }

  if (!isReadRequest(method)) {
    const callbackURL = useRuntimeConfig().oauth.github.redirectURL
    const trustedURL = callbackURL ? new URL(callbackURL) : url
    if (!isTrustedWriteRequest(
      trustedURL,
      getRequestHeader(event, 'origin'),
      getRequestHeader(event, 'sec-fetch-site'),
      getRequestHeader(event, 'referer')
    )) {
      throw createError({ status: 403, message: 'Same-origin request required' })
    }
  }
})
