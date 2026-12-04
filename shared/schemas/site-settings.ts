import z from 'zod'
import { appendImageToFormData, imageDraftSchema, imageInputSchema, imageSchema, imageToDraft } from './image'
import { appendSeoToFormData, seoDraftSchema, seoInputSchema, seoSchema, seoToDraft } from './seo'
import type { SiteSettings } from '../types/content'

const siteSettingsSchema = z.object({
  name: z.string().trim().min(1, 'Enter a site name').max(120, 'Use at most 120 characters'),
  logo: imageSchema.optional(),
  favicon: imageSchema.optional(),
  seo: seoSchema.optional()
}) satisfies z.ZodType<SiteSettings>

export const siteInputSchema = siteSettingsSchema.extend({
  logo: imageInputSchema.optional(),
  favicon: imageInputSchema.optional(),
  seo: seoInputSchema.optional()
})

export const siteDraftSchema = siteSettingsSchema.extend({
  logo: imageDraftSchema.optional(),
  favicon: imageDraftSchema.optional(),
  seo: seoDraftSchema.optional()
})
type SiteDraft = z.input<typeof siteDraftSchema>
export type ValidatedSiteDraft = z.output<typeof siteDraftSchema>
export type SiteInput = z.output<typeof siteInputSchema>

export function siteToDraft(settings?: SiteSettings | null): SiteDraft {
  if (!settings) return { name: '' }
  const saved = siteSettingsSchema.parse(settings)
  return { ...saved, logo: imageToDraft(saved.logo), favicon: imageToDraft(saved.favicon), seo: seoToDraft(saved.seo) }
}

export function createSiteFormData(draft: ValidatedSiteDraft) {
  const body = new FormData()
  const logo = appendImageToFormData(body, 'logo', draft.logo)
  const favicon = appendImageToFormData(body, 'favicon', draft.favicon)
  const seo = appendSeoToFormData(body, draft.seo)
  body.append('site', JSON.stringify({ name: draft.name, seo, logo, favicon }))
  return body
}
