import { createError, defineEventHandler, setResponseStatus } from 'h3'
import { pageInputSchema } from '../../shared/schemas/page-input'
import { createPage } from '../utils/create-page'
import { isPageSlugConflict, readPageForm } from '../utils/page-request'

export default defineEventHandler(async (event) => {
  const { page, images } = await readPageForm(event, pageInputSchema)
  try {
    const created = await createPage(page, images)
    setResponseStatus(event, 201)
    return created
  } catch (error) {
    if (isPageSlugConflict(error)) {
      throw createError({ statusCode: 409, statusMessage: 'A page with this route already exists' })
    }
    throw error
  }
})
