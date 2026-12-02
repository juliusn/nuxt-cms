import { createError, defineEventHandler, readFormData, setResponseStatus } from 'h3'
import { mediaMetadataSchema } from '../../shared/schemas/media'
import { db } from '../db'
import { media } from '../db/schema'
import { readImageUploads } from '../utils/image-request'
import { withImageUploads } from '../utils/image-uploads'
import { mediaFields, toGalleryImage } from '../utils/media'

export default defineEventHandler(async (event) => {
  const form = await readFormData(event)
  const metadata = mediaMetadataSchema.safeParse({ alt: form.get('alt') })
  if (form.getAll('alt').length !== 1 || !metadata.success) {
    throw createError({ statusCode: 400, statusMessage: 'Provide alternative text once; it may be empty.' })
  }
  const images = readImageUploads(form, 'alt', { image: metadata.data })
  const image = await withImageUploads(images, uploaded => db.transaction(async (tx) => {
    const record = uploaded.get('image')
    if (!record) throw new Error('Missing image upload')
    const [created] = await tx.insert(media).values({ ...record, ...metadata.data }).returning(mediaFields)
    if (!created) throw new Error('Image creation did not return a record')
    return toGalleryImage(created)
  }))
  setResponseStatus(event, 201)
  return image
})
