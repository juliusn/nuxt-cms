import { eq } from 'drizzle-orm'
import { createError, defineEventHandler, getValidatedRouterParams, readValidatedBody } from 'h3'
import z from 'zod'
import { db } from '../../../db'
import { pages } from '../../../db/schema'
import { pageParams } from '../../../utils/page-request'

const publicationSchema = z.object({ published: z.boolean() }).strict()

export default defineEventHandler(async (event) => {
  const { id } = await getValidatedRouterParams(event, pageParams.parse)
  const { published } = await readValidatedBody(event, publicationSchema.parse)
  const [updated] = await db
    .update(pages)
    .set({ published })
    .where(eq(pages.id, id))
    .returning({ id: pages.id, published: pages.published })

  if (!updated) {
    throw createError({ statusCode: 404, statusMessage: 'Page not found' })
  }

  return updated
})
