import { eq, sql } from 'drizzle-orm'
import type { SiteInput } from '../../shared/schemas/site-settings'
import type { SiteSettings } from '../../shared/types/content'
import { db } from '../db'
import { media, siteSettings } from '../db/schema'
import { resolveUploadedImage, withImageUploads } from './image-uploads'
import type { ImageUpload } from './image-uploads'
import { seoImageField } from '../../shared/schemas/seo'
import { validateImageSources } from './image-sources'

const settingsFields = { name: siteSettings.name, logo: siteSettings.logo, favicon: siteSettings.favicon, seo: siteSettings.seo }

export async function getSiteSettings(): Promise<SiteSettings | null> {
  const [settings] = await db.select(settingsFields).from(siteSettings).where(eq(siteSettings.id, 1)).limit(1)
  return settings
    ? { ...settings, logo: settings.logo ?? undefined, favicon: settings.favicon ?? undefined, seo: settings.seo ?? undefined }
    : null
}

export async function saveSiteSettings(input: SiteInput, images: ImageUpload[] = []): Promise<SiteSettings> {
  return withImageUploads(images, uploaded => db.transaction(async (tx) => {
    await tx.execute(sql`LOCK TABLE ${siteSettings} IN SHARE ROW EXCLUSIVE MODE`)
    const [current] = await tx.select(settingsFields).from(siteSettings).where(eq(siteSettings.id, 1)).limit(1)
    await validateImageSources(tx, [input.logo, input.favicon, input.seo?.image], [current?.logo ?? undefined, current?.favicon ?? undefined, current?.seo?.image])

    const logo = resolveUploadedImage(input.logo, 'logo', uploaded)
    const favicon = resolveUploadedImage(input.favicon, 'favicon', uploaded)
    const seo = input.seo ? { ...input.seo, image: resolveUploadedImage(input.seo.image, seoImageField, uploaded) } : undefined
    if (uploaded.size) await tx.insert(media).values([...uploaded.values()])

    const values = { name: input.name, logo: logo ?? null, favicon: favicon ?? null, seo: seo ?? null }
    const [saved] = await tx.insert(siteSettings)
      .values({ id: 1, ...values })
      .onConflictDoUpdate({ target: siteSettings.id, set: values })
      .returning(settingsFields)
    if (!saved) throw new Error('Site settings were not returned after saving')
    return { ...saved, logo: saved.logo ?? undefined, favicon: saved.favicon ?? undefined, seo: saved.seo ?? undefined }
  }))
}
