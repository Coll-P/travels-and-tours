/**
 * Apply a single SQL migration file to the remote Supabase database.
 *
 * Requires DATABASE_URL in backend/.env (Supabase Dashboard → Settings → Database → URI).
 * Example:
 *   DATABASE_URL=postgresql://postgres.[ref]:[YOUR-PASSWORD]@aws-0-[region].pooler.supabase.com:6543/postgres
 *
 * Usage:
 *   node scripts/apply-migration.mjs 018_host_accounts.sql
 */
import 'dotenv/config'
import { readFileSync } from 'node:fs'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import pg from 'pg'

const __dirname = dirname(fileURLToPath(import.meta.url))
const file = process.argv[2]

if (!file) {
  console.error('Usage: node scripts/apply-migration.mjs <migration-file.sql>')
  process.exit(1)
}

const databaseUrl = process.env.DATABASE_URL?.trim()
if (!databaseUrl) {
  console.error(
    'Missing DATABASE_URL in backend/.env\n\n' +
      'Add your Supabase Postgres connection string:\n' +
      '  Supabase Dashboard → Project Settings → Database → Connection string → URI\n',
  )
  process.exit(1)
}

const sqlPath = resolve(__dirname, '../supabase/migrations', file)
const sql = readFileSync(sqlPath, 'utf8')

const client = new pg.Client({ connectionString: databaseUrl, ssl: { rejectUnauthorized: false } })

try {
  await client.connect()
  await client.query(sql)
  console.log(`Applied migration: ${file}`)
} catch (error) {
  console.error('Migration failed:', error instanceof Error ? error.message : error)
  process.exit(1)
} finally {
  await client.end()
}
