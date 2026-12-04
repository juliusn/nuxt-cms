import { createError, defineEventHandler, readFormData } from 'h3'
import { siteInputSchema } from '../../shared/schemas/site-settings'
import { seoImageField } from '../../shared/schemas/seo'
import { readImageUploads } from '../utils/image-request'
import { saveSiteSettings } from '../utils/site-settings'

export default defineEventHandler(async (event) => {
  const form = await readFormData(event)
  const value = form.get('site')

  if (typeof value !== 'string' || form.getAll('site').length !== 1) {
    throw createError({ statusCode: 400, statusMessage: 'Provide site settings once' })
  }

  let data: unknown

  try {
    data = JSON.parse(value)
  } catch {
    throw createError({ statusCode: 400, statusMessage: 'Site settings must be valid JSON' })
  }

  const result = siteInputSchema.safeParse(data)

  if (!result.success) {
    throw createError({ statusCode: 400, statusMessage: 'Invalid site settings', data: result.error.issues })
  }

  const settings = result.data
  const images = readImageUploads(form, 'site', {
    logo: settings.logo,
    favicon: settings.favicon,
    [seoImageField]: settings.seo?.image
  })
  return saveSiteSettings(settings, images)
})
