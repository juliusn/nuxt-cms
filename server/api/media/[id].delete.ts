import { defineEventHandler, getValidatedRouterParams, sendNoContent } from 'h3'
import { mediaParams } from '../../../shared/schemas/media'
import { deleteGalleryImage } from '../../utils/media'

export default defineEventHandler(async (event) => {
  const { id } = await getValidatedRouterParams(event, mediaParams.parse)
  await deleteGalleryImage(id)
  return sendNoContent(event)
})
