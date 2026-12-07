import assert from 'node:assert/strict'
import { test } from 'node:test'
import { getS3StorageOptions } from '../server/utils/blob-storage-config'

const storageEnv = {
  AWS_ENDPOINT_URL_S3: 'https://storage.example.com',
  AWS_REGION: 'us-east-2',
  AWS_ACCESS_KEY_ID: 'test-access-key',
  AWS_SECRET_ACCESS_KEY: 'test-secret-key'
}

test('image storage uses runtime S3 values and the existing media bucket', () => {
  assert.deepEqual(getS3StorageOptions(storageEnv), {
    bucket: 'media',
    endpoint: storageEnv.AWS_ENDPOINT_URL_S3,
    region: storageEnv.AWS_REGION,
    accessKeyId: storageEnv.AWS_ACCESS_KEY_ID,
    secretAccessKey: storageEnv.AWS_SECRET_ACCESS_KEY
  })
})

test('image storage permits local fallback outside Vercel but requires an endpoint on Vercel', () => {
  assert.equal(getS3StorageOptions({}), undefined)
  assert.equal(getS3StorageOptions({ AWS_REGION: 'us-east-1', AWS_ACCESS_KEY_ID: 'platform-placeholder' }), undefined)
  assert.throws(() => getS3StorageOptions({ VERCEL: '1' }), /AWS_ENDPOINT_URL_S3/)
})

test('image storage rejects missing values and Vercel secret placeholders without exposing credentials', () => {
  for (const key of Object.keys(storageEnv)) {
    for (const value of [undefined, '', '[SENSITIVE]']) {
      assert.throws(() => getS3StorageOptions({ ...storageEnv, VERCEL: '1', [key]: value }), (error: unknown) => {
        assert.ok(error instanceof Error)
        assert.ok(error.message.includes(key))
        assert.equal(error.message.includes(storageEnv.AWS_ACCESS_KEY_ID), false)
        assert.equal(error.message.includes(storageEnv.AWS_SECRET_ACCESS_KEY), false)
        return true
      })
    }
  }
  for (const endpoint of ['storage.example.com', '/storage', 'ftp://storage.example.com']) {
    assert.throws(() => getS3StorageOptions({ ...storageEnv, AWS_ENDPOINT_URL_S3: endpoint }), /AWS_ENDPOINT_URL_S3/)
  }
})
