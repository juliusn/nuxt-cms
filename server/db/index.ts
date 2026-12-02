import { drizzle } from 'drizzle-orm/node-postgres'
import { Pool } from 'pg'
import { attachDatabasePool } from '@vercel/functions'

const pool = new Pool({
  connectionString: process.env.DATABASE_URL!,
  idleTimeoutMillis: 5000
})

attachDatabasePool(pool)

export const db = drizzle({ client: pool })
