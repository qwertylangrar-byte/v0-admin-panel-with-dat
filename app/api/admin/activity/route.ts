import { NextRequest, NextResponse } from 'next/server'
import { getAdminSession } from '@/lib/admin-auth'
import { sql } from '@/lib/db'

export async function GET(req: NextRequest) {
  const admin = await getAdminSession()
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { searchParams } = new URL(req.url)
  const page = Math.max(1, parseInt(searchParams.get('page') ?? '1'))
  const limit = 30
  const offset = (page - 1) * limit

  try {
    const logs = await sql`
      SELECT l.id, l.actor_type, l.actor_id, l.action, l.details, l.created_at,
             CASE WHEN l.actor_type = 'user' THEN u.username
                  WHEN l.actor_type = 'admin' THEN a.username
             END AS actor_name
      FROM activity_log l
      LEFT JOIN users u ON l.actor_type = 'user' AND l.actor_id = u.id
      LEFT JOIN admins a ON l.actor_type = 'admin' AND l.actor_id = a.id
      ORDER BY l.created_at DESC
      LIMIT ${limit} OFFSET ${offset}
    `
    const total = await sql`SELECT COUNT(*) AS count FROM activity_log`
    return NextResponse.json({
      logs,
      total: Number(total[0].count),
      page,
      pages: Math.ceil(Number(total[0].count) / limit),
    })
  } catch {
    return NextResponse.json({ error: 'Failed to fetch activity' }, { status: 500 })
  }
}
