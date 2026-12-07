import { eq } from 'drizzle-orm'
import { createError, defineEventHandler, getValidatedRouterParams, setHeader } from 'h3'
import { mediaParams } from '../../../shared/schemas/media'
import { db } from '../../db'
import { media } from '../../db/schema'
import { getBlobStorage } from '../../utils/blob-storage'

export default defineEventHandler(async (event) => {
  const { id } = await getValidatedRouterParams(event, mediaParams.parse)
  const [record] = await db.select({ storageKey: media.storageKey }).from(media).where(eq(media.id, id)).limit(1)
  if (!record) throw createError({ statusCode: 404, statusMessage: 'Image not found' })

  setHeader(event, 'Content-Security-Policy', 'sandbox')
  setHeader(event, 'X-Content-Type-Options', 'nosniff')
  return getBlobStorage().serve(event, record.storageKey)
})
