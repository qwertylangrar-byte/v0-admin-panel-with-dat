import { NextRequest, NextResponse } from 'next/server'
import { getAdminSession } from '@/lib/admin-auth'
import { sql } from '@/lib/db'

export async function GET() {
  const admin = await getAdminSession()
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  try {
    const promos = await sql`SELECT * FROM promo_codes ORDER BY created_at DESC`
    return NextResponse.json({ promos })
  } catch (e: unknown) {
    return NextResponse.json({ error: (e as Error).message }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  const admin = await getAdminSession()
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  try {
    const { code, discount_percent, discount_type, discount_amount, max_uses, expires_at } = await req.json()
    const type = discount_type ?? 'percent'
    const amount = type === 'flat' ? Number(discount_amount ?? 0) : Number(discount_percent ?? 0)
    if (!code || amount <= 0) {
      return NextResponse.json({ error: 'Code and discount value are required' }, { status: 400 })
    }
    const existing = await sql`SELECT id FROM promo_codes WHERE UPPER(code) = ${code.toUpperCase()}`
    if (existing.length > 0) {
      return NextResponse.json({ error: 'Promo code already exists' }, { status: 400 })
    }
    await sql`
      INSERT INTO promo_codes (code, discount_percent, discount_type, discount_amount, max_uses, expires_at)
      VALUES (${code.toUpperCase()}, ${type === 'percent' ? amount : 0}, ${type}, ${type === 'flat' ? amount : 0}, ${max_uses || null}, ${expires_at || null})
    `
    await sql`INSERT INTO activity_log (actor_type, actor_id, action, details) VALUES ('admin', ${admin.id}, 'promo_created', ${JSON.stringify({ code: code.toUpperCase(), discount_type: type, discount_amount: amount, admin: admin.username })})`
    return NextResponse.json({ success: true })
  } catch (e: unknown) {
    return NextResponse.json({ error: (e as Error).message }, { status: 500 })
  }
}

export async function PATCH(req: NextRequest) {
  const admin = await getAdminSession()
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  try {
    const { id, is_active } = await req.json()
    await sql`UPDATE promo_codes SET is_active = ${is_active} WHERE id = ${id}`
    return NextResponse.json({ success: true })
  } catch (e: unknown) {
    return NextResponse.json({ error: (e as Error).message }, { status: 500 })
  }
}

export async function DELETE(req: NextRequest) {
  const admin = await getAdminSession()
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  try {
    const { id } = await req.json()
    await sql`DELETE FROM promo_codes WHERE id = ${id}`
    return NextResponse.json({ success: true })
  } catch (e: unknown) {
    return NextResponse.json({ error: (e as Error).message }, { status: 500 })
  }
}
