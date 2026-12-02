import { max } from 'drizzle-orm'
import type { PageInput } from '../../shared/schemas/page-input'
import { db } from '../db'
import { media, pages } from '../db/schema'
import { getPageImages, resolvePageImages } from './page-images'
import { validateImageSources } from './image-sources'
import { withImageUploads } from './image-uploads'
import type { ImageUpload } from './image-uploads'
import { lockPageOrder } from './page-order'

export async function createPage(input: PageInput, images: ImageUpload[]) {
  return withImageUploads(images, async (uploaded) => {
    const page = resolvePageImages(input, uploaded)

    return db.transaction(async (tx) => {
      await lockPageOrder(tx)
      await validateImageSources(tx, getPageImages(input))
      const [lastPage] = await tx.select({ position: max(pages.position) }).from(pages)
      const position = (lastPage?.position ?? 0) + 1

      if (uploaded.size) {
        await tx.insert(media).values([...uploaded.values()])
      }
      const [created] = await tx.insert(pages).values({
        ...page, slug: input.slug, navigationLabel: input.navigationLabel, position
      }).returning({ id: pages.id, slug: pages.slug })
      if (!created) throw new Error('Page creation did not return a record')
      return created
    })
  })
}
