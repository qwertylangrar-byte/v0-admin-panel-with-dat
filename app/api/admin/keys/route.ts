import { NextRequest, NextResponse } from 'next/server'
import { getAdminSession } from '@/lib/admin-auth'
import { sql } from '@/lib/db'
import { nanoid } from '@/lib/nanoid'

export async function GET(req: NextRequest) {
  const admin = await getAdminSession()
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { searchParams } = new URL(req.url)
  const page = Math.max(1, parseInt(searchParams.get('page') ?? '1'))
  const limit = 25
  const offset = (page - 1) * limit

  try {
    const keys = await sql`
      SELECT k.id, k.key, k.type, k.plan, k.duration_days, k.balance_amount,
             k.is_used, k.used_at, k.created_at,
             u.username AS used_by_username
      FROM activation_keys k
      LEFT JOIN users u ON u.id = k.used_by
      ORDER BY k.created_at DESC
      LIMIT ${limit} OFFSET ${offset}
    `
    const total = await sql`SELECT COUNT(*) AS count FROM activation_keys`
    return NextResponse.json({
      keys,
      total: Number(total[0].count),
      page,
      pages: Math.ceil(Number(total[0].count) / limit),
    })
  } catch {
    return NextResponse.json({ error: 'Failed to fetch keys' }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  const admin = await getAdminSession()
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  try {
    const { type, plan, duration_days, balance_amount, quantity = 1 } = await req.json()

    if (!type || !['subscription', 'partnership', 'balance'].includes(type)) {
      return NextResponse.json({ error: 'Invalid key type' }, { status: 400 })
    }

    const count = Math.min(Math.max(1, parseInt(quantity)), 50)
    const generated: string[] = []

    for (let i = 0; i < count; i++) {
      const key = `ROLF-${nanoid(4)}-${nanoid(4)}-${nanoid(4)}`.toUpperCase()
      await sql`
        INSERT INTO activation_keys (key, type, plan, duration_days, balance_amount, created_by)
        VALUES (${key}, ${type}, ${plan ?? null}, ${duration_days ?? null}, ${balance_amount ?? null}, ${admin.id})
      `
      generated.push(key)
    }

    await sql`
      INSERT INTO activity_log (actor_type, actor_id, action, details)
      VALUES ('admin', ${admin.id}, 'generate_keys', ${JSON.stringify({ type, plan, duration_days, balance_amount, quantity: count })})
    `

    return NextResponse.json({ success: true, keys: generated })
  } catch {
    return NextResponse.json({ error: 'Failed to generate keys' }, { status: 500 })
  }
}
