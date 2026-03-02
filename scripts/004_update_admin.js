import bcrypt from 'bcryptjs'
import { neon } from '@neondatabase/serverless'

const sql = neon(process.env.DATABASE_URL)

const username = 'admin'
const password = 'Generatiom-AMG-E63-Bmw-M5-@AudiRS7^-!$%!'

const hash = bcrypt.hashSync(password, 12)

await sql`UPDATE admins SET password_hash = ${hash} WHERE username = ${username}`

const rows = await sql`SELECT id, username FROM admins WHERE username = ${username}`
if (rows.length > 0) {
  console.log('Admin password updated successfully for:', rows[0].username)
} else {
  console.log('Admin not found, creating...')
  await sql`INSERT INTO admins (username, password_hash) VALUES (${username}, ${hash})`
  console.log('Admin created:', username)
}
