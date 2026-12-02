import { eq, max, sql } from 'drizzle-orm'
import type { db } from '../db'
import { pages } from '../db/schema'

export async function lockPageOrder(tx: Pick<typeof db, 'execute'>) {
  await tx.execute(sql`LOCK TABLE ${pages} IN SHARE ROW EXCLUSIVE MODE`)
}

export async function writePageOrder(tx: Pick<typeof db, 'select' | 'update'>, ids: number[]) {
  if (!ids.length) return

  const [result] = await tx.select({ lastPosition: max(pages.position) }).from(pages)
  const offset = result?.lastPosition ?? 0

  // Vacate the final positions first, so a normal UNIQUE constraint permits swaps.
  await tx.update(pages).set({ position: sql`${pages.position} + ${offset}` })
  for (const [index, id] of ids.entries()) {
    await tx.update(pages).set({ position: index + 1 }).where(eq(pages.id, id))
  }
}
