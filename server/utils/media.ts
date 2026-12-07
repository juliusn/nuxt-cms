import { eq, or, sql } from 'drizzle-orm'
import { createError } from 'h3'
import type { GalleryImage } from '../../shared/types/content'
import { db } from '../db'
import { homePage, media, pages, siteSettings } from '../db/schema'
import { getBlobStorage } from './blob-storage'

export const mediaFields = { id: media.id, alt: media.alt }

export function toGalleryImage(record: { id: string, alt: string }): GalleryImage {
  return { ...record, src: `/api/media/${record.id}` }
}

export async function getGalleryImage(id: string): Promise<GalleryImage> {
  const [record] = await db.select(mediaFields).from(media).where(eq(media.id, id)).limit(1)
  if (!record) throw createError({ statusCode: 404, statusMessage: 'Image not found' })
  return toGalleryImage(record)
}

export async function deleteGalleryImage(id: string) {
  await db.transaction(async (tx) => {
    await tx.execute(sql`LOCK TABLE ${pages}, ${homePage}, ${siteSettings} IN SHARE ROW EXCLUSIVE MODE`)
    const [record] = await tx.select().from(media).where(eq(media.id, id)).limit(1).for('update')
    if (!record) throw createError({ statusCode: 404, statusMessage: 'Image not found' })

    const src = `/api/media/${id}`
    const [pageUsage] = await tx.select({ id: pages.id }).from(pages).where(or(
      sql`${pages.seo}->'image'->>'src' = ${src}`,
      sql`${pages.blocks} @> ${JSON.stringify([{ type: 'section', content: { image: { src } } }])}::jsonb`
    )).limit(1)
    const [homeUsage] = await tx.select({ id: homePage.id }).from(homePage).where(or(
      sql`${homePage.seo}->'image'->>'src' = ${src}`,
      sql`${homePage.blocks} @> ${JSON.stringify([{ type: 'section', content: { image: { src } } }])}::jsonb`
    )).limit(1)
    const [siteUsage] = await tx.select({ id: siteSettings.id }).from(siteSettings).where(or(
      sql`${siteSettings.logo}->>'src' = ${src}`,
      sql`${siteSettings.favicon}->>'src' = ${src}`,
      sql`${siteSettings.seo}->'image'->>'src' = ${src}`
    )).limit(1)
    if (pageUsage || homeUsage || siteUsage) {
      throw createError({ statusCode: 409, statusMessage: 'This image is used by a page, the home page, or site settings. Remove those references before deleting it.' })
    }

    // Keep the storage key available for retry until the file has been deleted.
    try {
      await getBlobStorage().delete(record.storageKey)
    } catch (error) {
      if (!(error instanceof Error && 'statusCode' in error && error.statusCode === 404)) throw error
    }
    await tx.delete(media).where(eq(media.id, id))
  })
}
