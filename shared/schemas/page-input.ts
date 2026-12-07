import z from 'zod'
import { featureCardBlockSchema, pageContentSchema, pageSchema, sectionBlockSchema, validateBlockIds } from './page'
import { sectionImageInputSchema } from './section-image'
import { seoInputSchema } from './seo'

const sectionInputSchema = sectionBlockSchema.shape.content.extend({
  image: sectionImageInputSchema.optional()
})

export const pageContentInputSchema = pageContentSchema.extend({
  seo: seoInputSchema.optional(),
  blocks: z.array(z.discriminatedUnion('type', [
    sectionBlockSchema.extend({ content: sectionInputSchema }),
    featureCardBlockSchema
  ])).superRefine(validateBlockIds)
})

export const pageInputSchema = pageContentInputSchema.extend({
  slug: pageSchema.shape.slug.refine(slug => slug !== 'admin', 'The /admin route is reserved for the admin panel'),
  navigationLabel: pageSchema.shape.navigationLabel
})

export type PageContentInput = z.output<typeof pageContentInputSchema>
export type PageInput = z.output<typeof pageInputSchema>

export function sectionImageField(blockId: string) {
  return `section-image:${blockId}`
}
