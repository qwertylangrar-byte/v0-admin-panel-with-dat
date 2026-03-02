import { NextRequest, NextResponse } from 'next/server'
import { getAdminSession } from '@/lib/admin-auth'
import { sql } from '@/lib/db'
import bcrypt from 'bcryptjs'

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const admin = await getAdminSession()
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { id } = await params
  try {
    const rows = await sql`
      SELECT id, username, email, balance, subscription_type, subscription_expires_at,
             partnership_type, partnership_expires_at, is_active, created_at
      FROM users WHERE id = ${parseInt(id)}
    `
    if (rows.length === 0) return NextResponse.json({ error: 'User not found' }, { status: 404 })
    return NextResponse.json({ user: rows[0] })
  } catch {
    return NextResponse.json({ error: 'Failed to fetch user' }, { status: 500 })
  }
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const admin = await getAdminSession()
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { id } = await params
  const userId = parseInt(id)
  const body = await req.json()

  try {
    const { action, value, plan, days, amount } = body

    if (action === 'add_balance') {
      await sql`UPDATE users SET balance = balance + ${Number(amount)}, updated_at = NOW() WHERE id = ${userId}`
    } else if (action === 'set_balance') {
      await sql`UPDATE users SET balance = ${Number(amount)}, updated_at = NOW() WHERE id = ${userId}`
    } else if (action === 'grant_subscription') {
      const expires = new Date(Date.now() + (Number(days) || 30) * 86400_000)
      await sql`
        UPDATE users
        SET subscription_type = ${plan ?? 'basic'},
            subscription_expires_at = ${expires.toISOString()},
            updated_at = NOW()
        WHERE id = ${userId}
      `
    } else if (action === 'revoke_subscription') {
      await sql`UPDATE users SET subscription_type = NULL, subscription_expires_at = NULL, updated_at = NOW() WHERE id = ${userId}`
    } else if (action === 'grant_partnership') {
      const expires = new Date(Date.now() + (Number(days) || 30) * 86400_000)
      await sql`
        UPDATE users
        SET partnership_type = ${plan ?? 'partner'},
            partnership_expires_at = ${expires.toISOString()},
            updated_at = NOW()
        WHERE id = ${userId}
      `
    } else if (action === 'revoke_partnership') {
      await sql`UPDATE users SET partnership_type = NULL, partnership_expires_at = NULL, updated_at = NOW() WHERE id = ${userId}`
    } else if (action === 'toggle_active') {
      await sql`UPDATE users SET is_active = ${Boolean(value)}, updated_at = NOW() WHERE id = ${userId}`
    } else if (action === 'reset_password') {
      const { newPassword } = body
      if (!newPassword || newPassword.length < 6) return NextResponse.json({ error: 'Password must be at least 6 characters' }, { status: 400 })
      const hashed = await bcrypt.hash(newPassword, 12)
      await sql`UPDATE users SET password = ${hashed}, updated_at = NOW() WHERE id = ${userId}`
    } else if (action === 'delete_user') {
      await sql`DELETE FROM sessions WHERE user_id = ${userId}`
      await sql`DELETE FROM users WHERE id = ${userId}`
      await sql`INSERT INTO activity_log (actor_type, actor_id, action, details) VALUES ('admin', ${admin.id}, 'delete_user', ${JSON.stringify({ userId })})`
      return NextResponse.json({ deleted: true })
    } else {
      return NextResponse.json({ error: 'Unknown action' }, { status: 400 })
    }

    // Log activity
    await sql`
      INSERT INTO activity_log (actor_type, actor_id, action, details)
      VALUES ('admin', ${admin.id}, ${action}, ${JSON.stringify({ userId, plan, days, amount })})
    `

    const rows = await sql`
      SELECT id, username, email, balance, subscription_type, subscription_expires_at,
             partnership_type, partnership_expires_at, is_active, created_at
      FROM users WHERE id = ${userId}
    `
    return NextResponse.json({ user: rows[0] })
  } catch {
    return NextResponse.json({ error: 'Failed to update user' }, { status: 500 })
  }
}
