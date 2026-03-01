import { NextRequest, NextResponse } from 'next/server'
import { sql } from '@/lib/db'
import { getSession } from '@/lib/server-auth'

export async function POST(req: NextRequest) {
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json({ error: 'You must be logged in' }, { status: 401 })
    }

    const { code } = await req.json()
    const upperCode = (code ?? '').trim().toUpperCase()
    if (!upperCode) {
      return NextResponse.json({ error: 'Activation key is required' }, { status: 400 })
    }

    // Fetch the key
    const keys = await sql`
      SELECT id, type, plan, duration_days, balance_amount, is_used
      FROM activation_keys
      WHERE upper(key) = ${upperCode}
    `
    if (keys.length === 0) {
      return NextResponse.json({ error: 'Invalid activation key' }, { status: 400 })
    }
    const keyRow = keys[0]
    if (keyRow.is_used) {
      return NextResponse.json({ error: 'This key has already been used' }, { status: 400 })
    }

    const now = new Date()

    // Apply based on key type
    if (keyRow.type === 'subscription') {
      const days = keyRow.duration_days ?? 7
      const expires = new Date(now.getTime() + days * 86400_000)
      await sql`
        UPDATE users
        SET subscription_type = ${keyRow.plan ?? 'basic'},
            subscription_expires_at = ${expires.toISOString()},
            updated_at = NOW()
        WHERE id = ${session.id}
      `
    } else if (keyRow.type === 'partnership') {
      const days = keyRow.duration_days ?? 30
      const expires = new Date(now.getTime() + days * 86400_000)
      await sql`
        UPDATE users
        SET partnership_type = ${keyRow.plan ?? 'partner'},
            partnership_expires_at = ${expires.toISOString()},
            updated_at = NOW()
        WHERE id = ${session.id}
      `
    } else if (keyRow.type === 'balance') {
      const amount = keyRow.balance_amount ?? 0
      await sql`
        UPDATE users
        SET balance = balance + ${amount},
            updated_at = NOW()
        WHERE id = ${session.id}
      `
    }

    // Mark key as used
    await sql`
      UPDATE activation_keys
      SET is_used = TRUE, used_by = ${session.id}, used_at = NOW()
      WHERE id = ${keyRow.id}
    `

    // Log activity
    await sql`
      INSERT INTO activity_log (actor_type, actor_id, action, details)
      VALUES ('user', ${session.id}, 'activate_key', ${JSON.stringify({ key: upperCode, type: keyRow.type, plan: keyRow.plan })})
    `

    return NextResponse.json({ success: true, type: keyRow.type, plan: keyRow.plan })
  } catch {
    return NextResponse.json({ error: 'Failed to activate key' }, { status: 500 })
  }
}
