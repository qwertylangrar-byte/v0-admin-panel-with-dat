import { NextRequest, NextResponse } from 'next/server'
import { getAdminSession } from '@/lib/admin-auth'
import { sql } from '@/lib/db'

// Only allow SELECT queries for safety
function isSafeQuery(query: string): boolean {
  const normalized = query.trim().toLowerCase()
  return normalized.startsWith('select') || normalized.startsWith('with')
}

export async function POST(req: NextRequest) {
  const admin = await getAdminSession()
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  try {
    const { query } = await req.json()
    if (!query?.trim()) {
      return NextResponse.json({ error: 'Query is required' }, { status: 400 })
    }
    if (!isSafeQuery(query)) {
      return NextResponse.json({ error: 'Only SELECT queries are allowed' }, { status: 400 })
    }

    // Use neon tagged template — for dynamic queries we use sql.unsafe if available
    // Using neon's query method with the raw query string
    const result = await sql.unsafe(query)

    await sql`
      INSERT INTO activity_log (actor_type, actor_id, action, details)
      VALUES ('admin', ${admin.id}, 'db_query', ${JSON.stringify({ query: query.substring(0, 200) })})
    `

    return NextResponse.json({ rows: result, count: result.length })
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Query failed'
    return NextResponse.json({ error: message }, { status: 400 })
  }
}

export async function GET() {
  const admin = await getAdminSession()
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  try {
    const tables = await sql`
      SELECT table_name
      FROM information_schema.tables
      WHERE table_schema = 'public'
      ORDER BY table_name
    `
    return NextResponse.json({ tables: tables.map((t: { table_name: string }) => t.table_name) })
  } catch {
    return NextResponse.json({ error: 'Failed to fetch tables' }, { status: 500 })
  }
}
