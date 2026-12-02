import { desc } from 'drizzle-orm'
import { defineEventHandler, setHeader } from 'h3'
import { db } from '../db'
import { media } from '../db/schema'
import { mediaFields, toGalleryImage } from '../utils/media'

export default defineEventHandler(async (event) => {
  setHeader(event, 'Cache-Control', 'no-store')
  const images = await db.select(mediaFields).from(media).orderBy(desc(media.createdAt), desc(media.id))
  return images.map(toGalleryImage)
})
