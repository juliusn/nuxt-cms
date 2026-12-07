import z from 'zod'
import { featureCardBlockSchema, pageContentSchema, pageSchema, sectionBlockSchema, validateBlockIds } from './page'
import { appendImageToFormData, imageToDraft } from './image'
import { sectionImageDraftSchema } from './section-image'
import { appendSeoToFormData, seoDraftSchema, seoToDraft } from './seo'
import { pageContentInputSchema, pageInputSchema, sectionImageField } from './page-input'
import type { Page, PageContent } from '../types/content'

const sectionDraftSchema = sectionBlockSchema.shape.content.extend({ image: sectionImageDraftSchema.optional() })

export const pageContentDraftSchema = pageContentInputSchema.extend({
  seo: seoDraftSchema.optional(),
  blocks: z.array(z.discriminatedUnion('type', [
    sectionBlockSchema.extend({ content: sectionDraftSchema }),
    featureCardBlockSchema
  ])).superRefine(validateBlockIds)
})

export const pageDraftSchema = pageContentDraftSchema.extend({
  slug: pageInputSchema.shape.slug,
  navigationLabel: pageInputSchema.shape.navigationLabel
})

export type SectionDraft = z.input<typeof sectionDraftSchema>
export type PageContentDraft = z.input<typeof pageContentDraftSchema>
export type ValidatedPageContentDraft = z.output<typeof pageContentDraftSchema>
export type PageDraft = z.input<typeof pageDraftSchema>
export type ValidatedPageDraft = z.output<typeof pageDraftSchema>

export function pageContentToDraft(page?: PageContent): PageContentDraft {
  if (!page) return { blocks: [] }
  // Parsing also creates a fresh copy, so edits never mutate the reset baseline.
  const saved = pageContentSchema.parse(page)
  return {
    ...saved,
    seo: seoToDraft(saved.seo),
    blocks: saved.blocks.map((block) => {
      if (block.type !== 'section') return block
      const image = imageToDraft(block.content.image)
      return { ...block, content: { ...block.content, image } }
    })
  }
}

export function pageToDraft(page?: Page): PageDraft {
  if (!page) return { slug: '', navigationLabel: '', blocks: [] }
  const saved = pageSchema.parse(page)
  return { ...pageContentToDraft(saved), slug: saved.slug, navigationLabel: saved.navigationLabel }
}

export function createPageFormData(draft: ValidatedPageContentDraft) {
  const body = new FormData()
  const blocks = draft.blocks.map((block) => {
    if (block.type !== 'section' || !block.content.image) return block

    const image = {
      ...appendImageToFormData(body, sectionImageField(block.id), block.content.image),
      expandable: block.content.image.expandable
    }
    return { ...block, content: { ...block.content, image } }
  })

  body.append('page', JSON.stringify({ ...draft, seo: appendSeoToFormData(body, draft.seo), blocks }))
  return body
}
