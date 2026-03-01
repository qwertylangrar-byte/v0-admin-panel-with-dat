import bcrypt from 'bcryptjs'
import { neon } from '@neondatabase/serverless'

const sql = neon(process.env.DATABASE_URL)

const username = 'admin'
const password = 'admin123'

const hash = await bcrypt.hash(password, 12)

await sql`
  INSERT INTO admins (username, password_hash)
  VALUES (${username}, ${hash})
  ON CONFLICT (username) DO UPDATE SET password_hash = EXCLUDED.password_hash
`

console.log('Admin seeded successfully.')
console.log('Username:', username)
console.log('Password:', password)
console.log('IMPORTANT: Change your admin password after first login!')
