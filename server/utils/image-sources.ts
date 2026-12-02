import { inArray } from 'drizzle-orm'
import { createError } from 'h3'
import type { ImageInput } from '../../shared/schemas/image'
import { mediaParams } from '../../shared/schemas/media'
import type { db } from '../db'
import { media } from '../db/schema'

export async function validateImageSources(
  tx: Pick<typeof db, 'select'>,
  images: (ImageInput | undefined)[],
  existingImages: (ImageInput | undefined)[] = []
) {
  const existingSources = new Set(existingImages.flatMap(image => image?.src ? [image.src] : []))
  const sources = new Set(images.flatMap(image => image?.src && !existingSources.has(image.src) ? [image.src] : []))
  if (!sources.size) return

  const unavailable = () => createError({
    statusCode: 400,
    statusMessage: 'A selected image is unavailable. Choose an image from the gallery or upload a new file.'
  })
  const ids = new Set([...sources].map((src) => {
    const result = mediaParams.safeParse({ id: src.startsWith('/api/media/') ? src.slice('/api/media/'.length) : '' })
    if (!result.success || src !== `/api/media/${result.data.id.toLowerCase()}`) throw unavailable()
    return result.data.id
  }))
  const records = await tx.select({ id: media.id }).from(media).where(inArray(media.id, [...ids]))
  if (records.length !== ids.size) throw unavailable()
}
