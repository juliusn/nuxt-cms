import z from 'zod'
import type { Image } from '../types/content'

export const imageMimeTypes = ['image/jpeg', 'image/png', 'image/svg+xml']
const imageMaxSize = 4 * 1024 * 1024

export const imageSchema = z.object({
  src: z.string().trim().min(1, 'Enter an image URL or path'),
  alt: z.string().trim()
})

export const imageMetadataSchema = imageSchema.pick({ alt: true })
export const imageInputSchema = imageMetadataSchema.extend({
  src: z.string().trim().min(1).optional()
})
export const imageFileSchema = z.file({ error: 'Choose an image file' })
  .max(imageMaxSize, 'Images must be at most 4 MB')
  .mime(imageMimeTypes, 'Choose a JPEG, PNG, or SVG image')

export const imageDraftSchema = imageInputSchema.extend({
  file: imageFileSchema.nullable()
}).refine(image => image.file !== null || !!image.src, {
  path: ['file'],
  message: 'Upload an image or select one from the gallery'
})

export type ImageDraft = z.input<typeof imageDraftSchema>
export type ImageInput = z.output<typeof imageInputSchema>

export function imageToDraft(image?: Image): ImageDraft | undefined {
  return image ? { ...image, file: null } : undefined
}

export function appendImageToFormData(body: FormData, field: string, image?: ImageDraft): ImageInput | undefined {
  if (!image) return undefined
  const { file, src, alt } = image
  if (file) body.append(field, file)
  return file ? { alt } : { src, alt }
}
