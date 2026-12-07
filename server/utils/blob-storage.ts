import { createBlobStorage } from '@nuxthub/core/blob'
import type { BlobStorage } from '@nuxthub/core/blob'
import { createDriver } from '@nuxthub/core/blob/drivers/s3'
import { blob as localBlob } from 'hub:blob'
import { getS3StorageOptions } from './blob-storage-config'

let storage: BlobStorage | undefined

export function getBlobStorage(): BlobStorage {
  if (!storage) {
    const options = getS3StorageOptions(process.env)
    storage = options ? createBlobStorage(createDriver(options)) : localBlob
  }
  return storage
}
