import z from 'zod'
import { appendImageToFormData, imageDraftSchema, imageInputSchema, imageSchema, imageToDraft } from './image'
import type { Page } from '../types/content'

export const seoImageField = 'seo-image'

export const seoSchema = z.object({
  title: z.string().trim().min(1, 'Enter an SEO title'),
  description: z.string().trim().optional(),
  image: imageSchema.optional()
})

export const seoInputSchema = seoSchema.extend({ image: imageInputSchema.optional() })
export const seoDraftSchema = seoSchema.extend({ image: imageDraftSchema.optional() })
export type SeoDraft = z.input<typeof seoDraftSchema>

export function seoToDraft(seo?: Page['seo']): SeoDraft | undefined {
  return seo ? { ...seo, image: imageToDraft(seo.image) } : undefined
}

export function appendSeoToFormData(body: FormData, seo?: SeoDraft) {
  return seo ? { ...seo, image: appendImageToFormData(body, seoImageField, seo.image) } : undefined
}
