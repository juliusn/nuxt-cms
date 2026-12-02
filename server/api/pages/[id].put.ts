import { createError, defineEventHandler, getValidatedRouterParams } from 'h3'
import { pageInputSchema } from '../../../shared/schemas/page-input'
import { isPageSlugConflict, pageParams, readPageForm } from '../../utils/page-request'
import { updatePage } from '../../utils/update-page'

export default defineEventHandler(async (event) => {
  const { id } = await getValidatedRouterParams(event, pageParams.parse)
  const { page, images } = await readPageForm(event, pageInputSchema)
  try {
    return await updatePage(id, page, images)
  } catch (error) {
    if (isPageSlugConflict(error)) {
      throw createError({ statusCode: 409, statusMessage: 'A page with this route already exists' })
    }
    throw error
  }
})
