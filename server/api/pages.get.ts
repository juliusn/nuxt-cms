import { asc } from 'drizzle-orm'
import { defineEventHandler } from 'h3'
import type { PageSummary } from '../../shared/types/content'
import { db } from '../db'
import { pages } from '../db/schema'

export default defineEventHandler(async (): Promise<PageSummary[]> => {
  return db
    .select({ id: pages.id, slug: pages.slug, navigationLabel: pages.navigationLabel, published: pages.published })
    .from(pages)
    .orderBy(asc(pages.position))
})
