import { NextRequest, NextResponse } from 'next/server'
import { getAdminSession } from '@/lib/admin-auth'
import { sql } from '@/lib/db'

export async function GET(req: NextRequest) {
  const admin = await getAdminSession()
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { searchParams } = new URL(req.url)
  const page = Math.max(1, parseInt(searchParams.get('page') ?? '1'))
  const limit = 20
  const offset = (page - 1) * limit
  const search = searchParams.get('search') ?? ''

  try {
    let users
    let total

    if (search) {
      const pattern = '%' + search.toLowerCase() + '%'
      users = await sql`
        SELECT id, username, email, balance, subscription_type, subscription_expires_at,
               partnership_type, partnership_expires_at, is_active, created_at
        FROM users
        WHERE lower(username) LIKE ${pattern} OR lower(email) LIKE ${pattern}
        ORDER BY created_at DESC
        LIMIT ${limit} OFFSET ${offset}
      `
      total = await sql`
        SELECT COUNT(*) AS count FROM users
        WHERE lower(username) LIKE ${pattern} OR lower(email) LIKE ${pattern}
      `
    } else {
      users = await sql`
        SELECT id, username, email, balance, subscription_type, subscription_expires_at,
               partnership_type, partnership_expires_at, is_active, created_at
        FROM users
        ORDER BY created_at DESC
        LIMIT ${limit} OFFSET ${offset}
      `
      total = await sql`SELECT COUNT(*) AS count FROM users`
    }

    return NextResponse.json({
      users,
      total: Number(total[0].count),
      page,
      pages: Math.ceil(Number(total[0].count) / limit),
    })
  } catch (err) {
    console.error('[v0] Failed to fetch users:', err)
    return NextResponse.json({ error: 'Failed to fetch users' }, { status: 500 })
  }
}
