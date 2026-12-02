import assert from 'node:assert/strict'
import { test } from 'node:test'
import { githubIdentitySchema, setupSchema } from '../shared/schemas/auth'
import { hasSetupPermission, isPublicApiRequest, isTrustedWriteRequest, matchesSetupSecret } from '../server/utils/auth-policy'

test('only published content, image delivery, icon data, and auth entrypoints are publicly accessible', () => {
  for (const path of ['/api/public/page', '/api/public/navigation', '/api/home-page', '/api/site', '/api/media/image-id', '/api/_nuxt_icon/lucide.json']) {
    assert.equal(isPublicApiRequest(path, 'GET'), true, path)
    assert.equal(isPublicApiRequest(path, 'HEAD'), true, path)
    assert.equal(isPublicApiRequest(path, 'POST'), false, path)
    assert.equal(isPublicApiRequest(path, 'PUT'), false, path)
    assert.equal(isPublicApiRequest(path, 'DELETE'), false, path)
  }
  for (const path of ['/api/pages', '/api/pages/1', '/api/pages/1/preview', '/api/pages/order', '/api/pages/1/published', '/api/media', '/api/media/image-id/metadata', '/api/private/new-endpoint']) {
    for (const method of ['GET', 'POST', 'PUT', 'PATCH', 'DELETE']) {
      assert.equal(isPublicApiRequest(path, method), false, `${method} ${path}`)
    }
  }
  assert.equal(isPublicApiRequest('/api/auth/status', 'GET'), true)
  assert.equal(isPublicApiRequest('/api/auth/setup', 'POST'), true)
  assert.equal(isPublicApiRequest('/api/auth/setup', 'GET'), false)
  assert.equal(isPublicApiRequest('/api/_auth/session', 'GET'), true)
  assert.equal(isPublicApiRequest('/api/_auth/session', 'DELETE'), true)
  assert.equal(isPublicApiRequest('/api/_auth/session', 'POST'), false)
})

test('content writes and setup require a trusted same-origin request', () => {
  const url = new URL('https://cms.example.com/api/pages')
  assert.equal(isTrustedWriteRequest(url, url.origin, 'same-origin'), true)
  assert.equal(isTrustedWriteRequest(url, undefined, 'same-origin'), true)
  assert.equal(isTrustedWriteRequest(url, undefined, undefined, `${url.origin}/admin`), true)
  for (const origin of ['null', 'https://other.example.com', 'https://cms.example.com.attacker.test', 'http://cms.example.com']) {
    assert.equal(isTrustedWriteRequest(url, origin, 'same-origin'), false, origin)
  }
  assert.equal(isTrustedWriteRequest(url, url.origin, 'cross-site'), false)
  assert.equal(isTrustedWriteRequest(url, undefined, 'same-site'), false)
  assert.equal(isTrustedWriteRequest(url), false)
  assert.equal(isTrustedWriteRequest(url, undefined, undefined, 'not a URL'), false)
})

test('initial admin setup validates its secret and has a bounded authorization lifetime', () => {
  const secret = 'a-random-installation-secret-with-at-least-32-characters'
  assert.equal(matchesSetupSecret(secret, secret), true)
  assert.equal(matchesSetupSecret('wrong secret', secret), false)
  assert.equal(matchesSetupSecret('', ''), false)
  assert.equal(matchesSetupSecret('short', 'short'), false)
  assert.equal(setupSchema.safeParse({ secret }).success, true)
  assert.equal(setupSchema.safeParse({ secret: '' }).success, false)
  assert.equal(setupSchema.safeParse({ secret, githubId: '123' }).success, false)
  const now = 1000
  assert.equal(hasSetupPermission(now + 600_000, now), true)
  for (const expiresAt of [undefined, null, '2000', now, now - 1, NaN, Infinity]) {
    assert.equal(hasSetupPermission(expiresAt, now), false)
  }
})

test('GitHub identities use durable numeric account IDs', () => {
  assert.deepEqual(githubIdentitySchema.parse({ id: 123, login: 'owner', email: null }), { id: 123, login: 'owner' })
  for (const id of [0, -1, 1.5, '123', Number.MAX_SAFE_INTEGER + 1]) {
    assert.equal(githubIdentitySchema.safeParse({ id, login: 'owner' }).success, false)
  }
})
