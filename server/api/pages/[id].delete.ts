import { asc, eq } from 'drizzle-orm'
import { createError, defineEventHandler, getValidatedRouterParams, sendNoContent } from 'h3'
import { db } from '../../db'
import { pages } from '../../db/schema'
import { lockPageOrder, writePageOrder } from '../../utils/page-order'
import { pageParams } from '../../utils/page-request'

export default defineEventHandler(async (event) => {
  const { id } = await getValidatedRouterParams(event, pageParams.parse)

  await db.transaction(async (tx) => {
    await lockPageOrder(tx)

    const [deleted] = await tx
      .delete(pages)
      .where(eq(pages.id, id))
      .returning({ id: pages.id })

    if (!deleted) {
      throw createError({ statusCode: 404, statusMessage: 'Page not found' })
    }

    const remaining = await tx.select({ id: pages.id }).from(pages).orderBy(asc(pages.position))
    await writePageOrder(tx, remaining.map(page => page.id))
  })

  return sendNoContent(event)
})
