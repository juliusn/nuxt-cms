import assert from 'node:assert/strict'
import { test } from 'node:test'
import { resolveSeoImageUrl } from '../app/utils/seo'

test('social image paths resolve to absolute URLs with the request origin', () => {
  const src = '/api/media/01234567-89ab-4def-8123-456789abcdef'
  assert.equal(resolveSeoImageUrl(src, 'https://cms.example.com'), `https://cms.example.com${src}`)
  assert.equal(resolveSeoImageUrl(src, 'http://localhost:3000'), `http://localhost:3000${src}`)
  assert.equal(resolveSeoImageUrl('social.png', 'https://cms.example.com'), 'https://cms.example.com/social.png')
  assert.equal(resolveSeoImageUrl('https://cdn.example.com/social.png', 'https://cms.example.com'), 'https://cdn.example.com/social.png')
})

test('missing, malformed, and non-HTTP social image URLs are omitted', () => {
  for (const src of [undefined, '', 'http://[', 'javascript:alert(1)', 'data:image/png;base64,abc', 'file:///image.png']) {
    assert.equal(resolveSeoImageUrl(src, 'https://cms.example.com'), undefined, String(src))
  }
})
