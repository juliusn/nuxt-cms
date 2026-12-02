import { createError } from 'h3'
import { imageFileSchema } from '../../shared/schemas/image'
import type { ImageInput } from '../../shared/schemas/image'
import type { ImageUpload } from './image-uploads'

export function readImageUploads(form: FormData, metadataField: string, images: Record<string, ImageInput | undefined>): ImageUpload[] {
  const uploads: ImageUpload[] = []
  const expectedFields = new Set([metadataField])

  for (const [field, image] of Object.entries(images)) {
    if (!image || image.src) continue
    const files = form.getAll(field)
    const result = imageFileSchema.safeParse(files[0])
    if (files.length !== 1 || !result.success) {
      throw createError({ statusCode: 400, statusMessage: 'Each image must be a JPEG, PNG, or SVG up to 4 MB' })
    }
    uploads.push({ key: field, file: result.data })
    expectedFields.add(field)
  }

  for (const field of form.keys()) {
    if (!expectedFields.has(field)) throw createError({ statusCode: 400, statusMessage: 'Unexpected upload field' })
  }
  return uploads
}
