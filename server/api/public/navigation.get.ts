import { asc, eq } from 'drizzle-orm'
import { defineEventHandler, setHeader } from 'h3'
import { db } from '../../db'
import { pages } from '../../db/schema'

export default defineEventHandler(async (event) => {
  setHeader(event, 'Cache-Control', 'no-store')
  const published = await db
    .select({ slug: pages.slug, navigationLabel: pages.navigationLabel })
    .from(pages)
    .where(eq(pages.published, true))
    .orderBy(asc(pages.position))

  return published.map(page => ({
    label: page.navigationLabel,
    to: `/${page.slug}`
  }))
})
