import z from 'zod'
import { sectionImageSchema } from './section-image'
import { seoSchema } from './seo'
import type { Page, PageContent } from '../types/content'

export const pageSlugMaxLength = 30
export const pageSlugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const optionalText = z.string().trim().optional()
const optionalLink = z.string().trim().refine((value) => {
  try {
    const url = new URL(value, 'https://example.invalid')
    return ['http:', 'https:', 'mailto:', 'tel:'].includes(url.protocol)
  } catch {
    return false
  }
}, 'Use a relative link or an HTTP, HTTPS, mailto, or tel URL').optional()

export function normalizePageSlug(value: string) {
  const slug = value.trim().toLowerCase()
  return slug.replace(/[^a-z0-9-]/g, '').replace(/-{2,}/g, '-')
}

const featureSchema = z.object({
  title: optionalText,
  description: optionalText,
  icon: optionalText,
  to: optionalLink
})

export const sectionBlockSchema = z.object({
  id: z.string().trim().min(1, 'Enter a block ID'),
  type: z.literal('section'),
  content: z.object({
    title: optionalText,
    description: optionalText,
    icon: optionalText,
    image: sectionImageSchema.optional(),
    features: z.array(featureSchema)
  })
})

export const featureCardBlockSchema = z.object({
  id: z.string().trim().min(1, 'Enter a block ID'),
  type: z.literal('featureCardBlock'),
  cards: z.array(featureSchema.extend({
    features: z.array(featureSchema)
  }))
})

export function validateBlockIds(blocks: { id: string }[], context: z.RefinementCtx) {
  const ids = new Set<string>()
  blocks.forEach((block, index) => {
    if (ids.has(block.id)) {
      context.addIssue({
        code: 'custom',
        message: 'Block IDs must be unique',
        path: [index, 'id']
      })
    }
    ids.add(block.id)
  })
}

export const pageContentSchema = z.object({
  seo: seoSchema.optional(),
  header: z.object({
    headline: optionalText,
    title: optionalText,
    description: optionalText
  }).optional(),
  blocks: z.array(z.discriminatedUnion('type', [
    sectionBlockSchema,
    featureCardBlockSchema
  ])).superRefine(validateBlockIds)
}) satisfies z.ZodType<PageContent>

export const pageSchema = pageContentSchema.extend({
  navigationLabel: z.string().trim().min(1, 'Enter a navigation label'),
  slug: z.string()
    .transform(normalizePageSlug)
    .pipe(z.string()
      .min(1, 'Enter a route slug')
      .max(pageSlugMaxLength, `Use at most ${pageSlugMaxLength} characters`)
      .regex(pageSlugPattern, 'Use lowercase letters, numbers, and single hyphens'))
}) satisfies z.ZodType<Page>
