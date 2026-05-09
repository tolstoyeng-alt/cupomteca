import 'dotenv/config'
import { Client } from 'pg'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

async function main() {
  const client = new Client({ connectionString: process.env['DATABASE_URL'] })
  await client.connect()

  console.log('Rodando seed de desenvolvimento...')
  const sql = readFileSync(join(__dirname, '../seeds/dev.sql'), 'utf8')
  await client.query(sql)

  await client.end()
  console.log('Seed concluído.')
}

main().catch(err => { console.error(err); process.exit(1) })
