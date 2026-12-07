import { randomUUID } from 'node:crypto'
import { getBlobStorage } from './blob-storage'
import type { ImageInput } from '../../shared/schemas/image'
import type { Image } from '../../shared/types/content'

export type ImageUpload = { key: string, file: File }
export type UploadedImages = Map<string, { id: string, storageKey: string }>

const imageExtensions: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/svg+xml': 'svg'
}

export function resolveUploadedImage(image: ImageInput | undefined, key: string, uploaded: UploadedImages): Image | undefined {
  if (!image) return undefined
  const record = uploaded.get(key)
  const src = record ? `/api/media/${record.id}` : image.src
  if (!src) throw new Error('Missing image upload')
  return { src, alt: image.alt }
}

export async function withImageUploads<T>(images: ImageUpload[], save: (uploaded: UploadedImages) => Promise<T>) {
  const blob = getBlobStorage()
  const uploadedPaths: string[] = []
  const records: UploadedImages = new Map()

  try {
    for (const { key, file } of images) {
      const id = randomUUID()
      const storageKey = `images/${id}.${imageExtensions[file.type]}`
      // Track the path before writing so even a partially failed upload is cleaned up.
      uploadedPaths.push(storageKey)
      await blob.put(storageKey, file)
      records.set(key, { id, storageKey })
    }
    return await save(records)
  } catch (error) {
    // Blob storage is outside the database transaction and needs explicit cleanup.
    const cleanup = await Promise.allSettled(uploadedPaths.map(path => blob.delete(path)))
    cleanup.forEach((result, index) => {
      if (result.status === 'rejected') {
        console.error('Failed to clean up an image after saving content failed', {
          pathname: uploadedPaths[index],
          error: result.reason
        })
      }
    })
    throw error
  }
}
