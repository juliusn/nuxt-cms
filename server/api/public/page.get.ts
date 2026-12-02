import { and, eq } from 'drizzle-orm'
import { createError, defineEventHandler, getValidatedQuery, setHeader } from 'h3'
import z from 'zod'
import { pageSlugMaxLength, pageSlugPattern } from '../../../shared/schemas/page'
import type { Page } from '../../../shared/types/content'
import { db } from '../../db'
import { pages } from '../../db/schema'

const pageQuery = z.object({ slug: z.string().max(pageSlugMaxLength).regex(pageSlugPattern) })

export default defineEventHandler(async (event): Promise<Page> => {
  setHeader(event, 'Cache-Control', 'no-store')
  const { slug } = await getValidatedQuery(event, pageQuery.parse)
  const [page] = await db
    .select({ slug: pages.slug, navigationLabel: pages.navigationLabel, header: pages.header, seo: pages.seo, blocks: pages.blocks })
    .from(pages)
    .where(and(eq(pages.slug, slug), eq(pages.published, true)))
    .limit(1)

  if (!page) throw createError({ statusCode: 404, statusMessage: 'Page not found' })
  return { ...page, header: page.header ?? undefined, seo: page.seo ?? undefined }
})
