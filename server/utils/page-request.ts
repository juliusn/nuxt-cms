import { createError, readFormData } from 'h3'
import type { H3Event } from 'h3'
import z from 'zod'
import { sectionImageField } from '../../shared/schemas/page-input'
import type { PageContentInput } from '../../shared/schemas/page-input'
import { seoImageField } from '../../shared/schemas/seo'
import type { ImageInput } from '../../shared/schemas/image'
import { readImageUploads } from './image-request'

export const pageParams = z.object({
  id: z.coerce.number().int().positive().max(2147483647)
})

export async function readPageForm<T extends PageContentInput>(event: H3Event, schema: z.ZodType<T>) {
  const form = await readFormData(event)
  const value = form.get('page')
  if (typeof value !== 'string' || form.getAll('page').length !== 1) {
    throw createError({ statusCode: 400, statusMessage: 'Provide the page metadata once' })
  }

  let data: unknown
  try {
    data = JSON.parse(value)
  } catch {
    throw createError({ statusCode: 400, statusMessage: 'Page metadata must be valid JSON' })
  }

  const result = schema.safeParse(data)
  if (!result.success) {
    throw createError({ statusCode: 400, statusMessage: 'Invalid page data', data: result.error.issues })
  }

  const page = result.data
  const imageFields: Record<string, ImageInput | undefined> = { [seoImageField]: page.seo?.image }
  for (const block of page.blocks) {
    if (block.type === 'section') imageFields[sectionImageField(block.id)] = block.content.image
  }
  const images = readImageUploads(form, 'page', imageFields)
  return { page, images }
}

export function isPageSlugConflict(error: unknown) {
  const cause = error instanceof Error ? error.cause : undefined
  return typeof cause === 'object' && cause !== null
    && 'code' in cause && cause.code === '23505'
    && 'constraint' in cause && cause.constraint === 'pages_slug_key'
}
