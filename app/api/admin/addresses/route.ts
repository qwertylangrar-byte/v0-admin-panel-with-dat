import { NextRequest, NextResponse } from 'next/server'
import { getAdminSession } from '@/lib/admin-auth'
import { sql } from '@/lib/db'

export async function GET() {
  const admin = await getAdminSession()
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  try {
    const addresses = await sql`
      SELECT id, coin, network, address, type, is_active, updated_at
      FROM crypto_addresses
      ORDER BY coin ASC, type ASC
    `
    console.log('[v0] addresses API returned rows:', addresses.length)
    return NextResponse.json({ addresses })
  } catch (e: unknown) {
    console.log('[v0] addresses API error:', (e as Error).message)
    return NextResponse.json({ error: (e as Error).message }, { status: 500 })
  }
}

export async function PATCH(req: NextRequest) {
  const admin = await getAdminSession()
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  try {
    const { id, address, is_active } = await req.json()
    if (!id) return NextResponse.json({ error: 'ID required' }, { status: 400 })

    if (address !== undefined) {
      if (!address.trim()) return NextResponse.json({ error: 'Address cannot be empty' }, { status: 400 })
      await sql`UPDATE crypto_addresses SET address = ${address.trim()}, updated_at = NOW() WHERE id = ${id}`
      await sql`
        INSERT INTO activity_log (actor_type, actor_id, action, details)
        VALUES ('admin', ${admin.id}, 'address_updated', ${JSON.stringify({ id, address: address.trim(), admin: admin.username })})
      `
    }

    if (is_active !== undefined) {
      await sql`UPDATE crypto_addresses SET is_active = ${is_active}, updated_at = NOW() WHERE id = ${id}`
    }

    return NextResponse.json({ success: true })
  } catch (e: unknown) {
    return NextResponse.json({ error: (e as Error).message }, { status: 500 })
  }
}
