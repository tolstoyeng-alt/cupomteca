import 'dotenv/config'
import { Client } from 'pg'

// Recria o schema do zero. NUNCA execute em produção.
async function main() {
  const client = new Client({ connectionString: process.env['DATABASE_URL'] })
  await client.connect()

  console.log('Descartando schema public...')
  await client.query('drop schema public cascade')
  await client.query('create schema public')
  await client.query('grant all on schema public to postgres')
  await client.query('grant all on schema public to public')

  await client.end()
  console.log('Reset concluído. Rode db:migrate e db:seed em seguida.')
}

main().catch(err => { console.error(err); process.exit(1) })
