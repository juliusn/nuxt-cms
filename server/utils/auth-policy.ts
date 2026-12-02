import { createHash, timingSafeEqual } from 'node:crypto'

export function isReadRequest(method: string) {
  return method === 'GET' || method === 'HEAD'
}

export function isPublicApiRequest(path: string, method: string) {
  if (path === '/api/_auth/session') return isReadRequest(method) || method === 'DELETE'
  if (path === '/api/auth/setup') return method === 'POST'
  if (!isReadRequest(method)) return false

  return path === '/api/auth/status'
    || path === '/api/site'
    || path === '/api/home-page'
    || path.startsWith('/api/public/')
    || path.startsWith('/api/_nuxt_icon/')
    || /^\/api\/media\/[^/]+$/.test(path)
}

export function isTrustedWriteRequest(url: URL, origin?: string, fetchSite?: string, referer?: string) {
  if (origin) return origin === url.origin && (!fetchSite || fetchSite === 'same-origin')
  if (fetchSite) return fetchSite === 'same-origin'
  if (referer) {
    try {
      return new URL(referer).origin === url.origin
    } catch {
      return false
    }
  }
  return false
}

export function matchesSetupSecret(submitted: string, expected: string) {
  if (expected.length < 32) return false
  const digest = (value: string) => createHash('sha256').update(value).digest()
  return timingSafeEqual(digest(submitted), digest(expected))
}

export function hasSetupPermission(expiresAt: unknown, now = Date.now()) {
  return typeof expiresAt === 'number' && Number.isFinite(expiresAt) && expiresAt > now
}
