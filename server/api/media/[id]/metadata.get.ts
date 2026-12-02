import { defineEventHandler, getValidatedRouterParams, setHeader } from 'h3'
import { mediaParams } from '../../../../shared/schemas/media'
import { getGalleryImage } from '../../../utils/media'

export default defineEventHandler(async (event) => {
  setHeader(event, 'Cache-Control', 'no-store')
  const { id } = await getValidatedRouterParams(event, mediaParams.parse)
  return getGalleryImage(id)
})
