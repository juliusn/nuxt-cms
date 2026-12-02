import { defineEventHandler } from 'h3'
import { pageContentInputSchema } from '../../shared/schemas/page-input'
import { saveHomePage } from '../utils/home-page'
import { readPageForm } from '../utils/page-request'

export default defineEventHandler(async (event) => {
  const { page, images } = await readPageForm(event, pageContentInputSchema)
  return saveHomePage(page, images)
})
