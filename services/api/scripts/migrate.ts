import 'dotenv/config'
import { Client } from 'pg'
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'

async function main() {
  const client = new Client({ connectionString: process.env['DATABASE_URL'] })
  await client.connect()

  await client.query(`
    create table if not exists _migrations (
      name    text primary key,
      run_at  timestamptz not null default now()
    )
  `)

  const migrationsDir = join(__dirname, '../migrations')
  const files = readdirSync(migrationsDir)
    .filter(f => f.endsWith('.sql'))
    .sort()

  for (const file of files) {
    const { rows } = await client.query('select 1 from _migrations where name = $1', [file])
    if (rows.length > 0) {
      console.log(`skip  ${file}`)
      continue
    }
    console.log(`run   ${file} ...`)
    const sql = readFileSync(join(migrationsDir, file), 'utf8')
    await client.query(sql)
    await client.query('insert into _migrations (name) values ($1)', [file])
    console.log(`done  ${file}`)
  }

  await client.end()
  console.log('\nMigrations concluídas.')
}

main().catch(err => { console.error(err); process.exit(1) })
