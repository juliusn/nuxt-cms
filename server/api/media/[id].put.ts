import { eq } from 'drizzle-orm'
import { createError, defineEventHandler, getValidatedRouterParams, readValidatedBody } from 'h3'
import { mediaMetadataSchema, mediaParams } from '../../../shared/schemas/media'
import { db } from '../../db'
import { media } from '../../db/schema'
import { mediaFields, toGalleryImage } from '../../utils/media'

export default defineEventHandler(async (event) => {
  const { id } = await getValidatedRouterParams(event, mediaParams.parse)
  const metadata = await readValidatedBody(event, mediaMetadataSchema.parse)
  const [saved] = await db.update(media).set(metadata).where(eq(media.id, id)).returning(mediaFields)
  if (!saved) throw createError({ statusCode: 404, statusMessage: 'Image not found' })
  return toGalleryImage(saved)
})
