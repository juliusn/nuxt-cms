import { and, eq, sql } from 'drizzle-orm'
import { createError } from 'nuxt/server'
import type { User } from '#auth-utils'
import { db } from '../db'
import { admins } from '../db/schema'

const adminFields = { id: admins.id, githubId: admins.githubId, login: admins.login }

export async function isAdminSetupComplete() {
  const [admin] = await db.select({ id: admins.id }).from(admins).limit(1)
  return !!admin
}

export async function getSessionAdmin(user?: User) {
  if (!user || !Number.isSafeInteger(user.id) || typeof user.githubId !== 'string') return
  const [admin] = await db.select(adminFields).from(admins)
    .where(and(eq(admins.id, user.id), eq(admins.githubId, user.githubId))).limit(1)
  return admin
}

export async function findGitHubAdmin(githubId: string) {
  const [admin] = await db.select(adminFields).from(admins).where(eq(admins.githubId, githubId)).limit(1)
  return admin
}

export async function createInitialAdmin(githubId: string, login: string) {
  return db.transaction(async (tx) => {
    await tx.execute(sql`LOCK TABLE ${admins} IN SHARE ROW EXCLUSIVE MODE`)
    const [existing] = await tx.select({ id: admins.id }).from(admins).limit(1)
    if (existing) throw createError({ status: 403, message: 'Admin setup is already complete' })

    const [admin] = await tx.insert(admins).values({ githubId, login }).returning(adminFields)
    if (!admin) throw new Error('Admin creation did not return a record')
    return admin
  })
}

export async function requireSiteAdmin(event: Parameters<typeof requireUserSession>[0]) {
  const session = await requireUserSession(event)
  const admin = await getSessionAdmin(session.user)
  if (!admin) throw createError({ status: 403, message: 'Admin access required' })
  return admin
}
