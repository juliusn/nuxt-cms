import { createError, defineEventHandler, readValidatedBody, sendNoContent } from 'h3'
import z from 'zod'
import { db } from '../../db'
import { pages } from '../../db/schema'
import { lockPageOrder, writePageOrder } from '../../utils/page-order'

const pageOrderSchema = z.object({
  ids: z.array(z.number().int().positive().max(2147483647))
    .refine(ids => new Set(ids).size === ids.length, 'Page IDs must be unique')
})

export default defineEventHandler(async (event) => {
  const { ids } = await readValidatedBody(event, pageOrderSchema.parse)

  await db.transaction(async (tx) => {
    await lockPageOrder(tx)
    const currentPages = await tx.select({ id: pages.id }).from(pages)
    const currentIds = new Set(currentPages.map(page => page.id))

    if (ids.length !== currentIds.size || ids.some(id => !currentIds.has(id))) {
      throw createError({ statusCode: 409, statusMessage: 'The page list changed. Reload it before reordering.' })
    }

    await writePageOrder(tx, ids)
  })

  return sendNoContent(event)
})
