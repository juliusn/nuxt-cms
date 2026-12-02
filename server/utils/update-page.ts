import { eq } from 'drizzle-orm'
import { createError } from 'h3'
import type { PageInput } from '../../shared/schemas/page-input'
import type { Page } from '../../shared/types/content'
import { db } from '../db'
import { media, pages } from '../db/schema'
import { getPageImages, resolvePageImages } from './page-images'
import { validateImageSources } from './image-sources'
import { withImageUploads } from './image-uploads'
import type { ImageUpload } from './image-uploads'
import { lockPageOrder } from './page-order'

export async function updatePage(id: number, input: PageInput, images: ImageUpload[]): Promise<Page> {
  return withImageUploads(images, uploaded => db.transaction(async (tx) => {
    await lockPageOrder(tx)
    const [current] = await tx.select({ blocks: pages.blocks, seo: pages.seo }).from(pages).where(eq(pages.id, id)).limit(1)
    if (!current) throw createError({ statusCode: 404, statusMessage: 'Page not found' })

    await validateImageSources(tx, getPageImages(input), getPageImages({ ...current, seo: current.seo ?? undefined }))

    const page = resolvePageImages(input, uploaded)
    if (uploaded.size) await tx.insert(media).values([...uploaded.values()])

    // Explicit nulls remove optional metadata; undefined would skip those updates.
    const [saved] = await tx.update(pages).set({
      slug: input.slug,
      navigationLabel: input.navigationLabel,
      header: page.header ?? null,
      seo: page.seo ?? null,
      blocks: page.blocks
    }).where(eq(pages.id, id)).returning({
      slug: pages.slug, navigationLabel: pages.navigationLabel, header: pages.header, seo: pages.seo, blocks: pages.blocks
    })
    if (!saved) throw createError({ statusCode: 404, statusMessage: 'Page not found' })
    return { ...saved, header: saved.header ?? undefined, seo: saved.seo ?? undefined }
  }))
}
