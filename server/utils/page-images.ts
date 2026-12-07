import { resolveUploadedImage } from './image-uploads'
import type { UploadedImages } from './image-uploads'
import { sectionImageField } from '../../shared/schemas/page-input'
import type { PageContentInput } from '../../shared/schemas/page-input'
import { seoImageField } from '../../shared/schemas/seo'
import type { PageContent } from '../../shared/types/content'

export function getPageImages(page: Pick<PageContent | PageContentInput, 'seo' | 'blocks'>) {
  return [page.seo?.image, ...page.blocks.flatMap(block => block.type === 'section' ? [block.content.image] : [])]
}

export function resolvePageImages(input: PageContentInput, uploaded: UploadedImages): PageContent {
  return {
    header: input.header,
    seo: input.seo ? { ...input.seo, image: resolveUploadedImage(input.seo.image, seoImageField, uploaded) } : undefined,
    blocks: input.blocks.map((block) => {
      if (block.type !== 'section') return block
      const resolved = resolveUploadedImage(block.content.image, sectionImageField(block.id), uploaded)
      const image = resolved ? { ...resolved, expandable: block.content.image?.expandable ?? false } : undefined
      return { ...block, content: { ...block.content, image } }
    })
  }
}
