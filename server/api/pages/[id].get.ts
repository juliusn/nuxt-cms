import { eq } from 'drizzle-orm'
import { createError, defineEventHandler, getValidatedRouterParams, setHeader } from 'h3'
import type { Page } from '../../../shared/types/content'
import { db } from '../../db'
import { pages } from '../../db/schema'
import { pageParams } from '../../utils/page-request'

export default defineEventHandler(async (event): Promise<Page> => {
  setHeader(event, 'Cache-Control', 'no-store')
  const { id } = await getValidatedRouterParams(event, pageParams.parse)
  const [page] = await db
    .select({ slug: pages.slug, navigationLabel: pages.navigationLabel, header: pages.header, seo: pages.seo, blocks: pages.blocks })
    .from(pages)
    .where(eq(pages.id, id))
    .limit(1)

  if (!page) throw createError({ statusCode: 404, statusMessage: 'Page not found' })
  return { ...page, header: page.header ?? undefined, seo: page.seo ?? undefined }
})
