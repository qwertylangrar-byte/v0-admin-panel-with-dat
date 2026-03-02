import { NextRequest, NextResponse } from 'next/server'
import { revalidatePath } from 'next/cache'
import { getAdminSession } from '@/lib/admin-auth'
import { sql } from '@/lib/db'

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const admin = await getAdminSession()
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { id } = await params
  try {
    const { price, name, description, duration_days, is_active } = await req.json()

    if (price !== undefined && (isNaN(Number(price)) || Number(price) < 0)) {
      return NextResponse.json({ error: 'Invalid price' }, { status: 400 })
    }

    await sql`
      UPDATE plan_prices
      SET
        price = COALESCE(${price !== undefined ? Number(price) : null}, price),
        name = COALESCE(${name ?? null}, name),
        description = COALESCE(${description ?? null}, description),
        duration_days = COALESCE(${duration_days !== undefined ? Number(duration_days) : null}, duration_days),
        is_active = COALESCE(${is_active !== undefined ? Boolean(is_active) : null}, is_active),
        updated_at = NOW()
      WHERE id = ${parseInt(id)}
    `

    await sql`
      INSERT INTO activity_log (actor_type, actor_id, action, details)
      VALUES ('admin', ${admin.id}, 'update_plan', ${JSON.stringify({ planId: id, price, name })})
    `

    const rows = await sql`SELECT * FROM plan_prices WHERE id = ${parseInt(id)}`

    // Invalidate cached payment & checkout pages immediately
    revalidatePath('/payment')
    revalidatePath('/checkout/[planId]', 'page')

    return NextResponse.json({ plan: rows[0] })
  } catch {
    return NextResponse.json({ error: 'Failed to update plan' }, { status: 500 })
  }
}
