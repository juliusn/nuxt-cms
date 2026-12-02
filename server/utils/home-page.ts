import { eq, sql } from 'drizzle-orm'
import type { PageContentInput } from '../../shared/schemas/page-input'
import type { PageContent } from '../../shared/types/content'
import { db } from '../db'
import { homePage, media } from '../db/schema'
import { getPageImages, resolvePageImages } from './page-images'
import { validateImageSources } from './image-sources'
import { withImageUploads } from './image-uploads'
import type { ImageUpload } from './image-uploads'

const contentFields = { header: homePage.header, seo: homePage.seo, blocks: homePage.blocks }

export async function getHomePage(): Promise<PageContent> {
  const [page] = await db.select(contentFields).from(homePage).where(eq(homePage.id, 1)).limit(1)
  return page ? { ...page, header: page.header ?? undefined, seo: page.seo ?? undefined } : { blocks: [] }
}

export async function saveHomePage(input: PageContentInput, images: ImageUpload[]): Promise<PageContent> {
  return withImageUploads(images, uploaded => db.transaction(async (tx) => {
    await tx.execute(sql`LOCK TABLE ${homePage} IN SHARE ROW EXCLUSIVE MODE`)
    const [current] = await tx.select(contentFields).from(homePage).where(eq(homePage.id, 1)).limit(1)
    const existing = current ? getPageImages({ ...current, seo: current.seo ?? undefined }) : []
    await validateImageSources(tx, getPageImages(input), existing)

    const content = resolvePageImages(input, uploaded)
    if (uploaded.size) await tx.insert(media).values([...uploaded.values()])

    const values = { header: content.header ?? null, seo: content.seo ?? null, blocks: content.blocks }
    const [saved] = await tx.insert(homePage).values({ id: 1, ...values })
      .onConflictDoUpdate({ target: homePage.id, set: values })
      .returning(contentFields)
    if (!saved) throw new Error('Home page was not returned after saving')
    return { ...saved, header: saved.header ?? undefined, seo: saved.seo ?? undefined }
  }))
}
