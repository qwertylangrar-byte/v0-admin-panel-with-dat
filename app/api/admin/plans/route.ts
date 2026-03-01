import { NextRequest, NextResponse } from 'next/server'
import { getAdminSession } from '@/lib/admin-auth'
import { sql } from '@/lib/db'

export async function GET() {
  const admin = await getAdminSession()
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  try {
    const plans = await sql`
      SELECT id, plan_id, name, description, price, duration_days, category, is_active, updated_at
      FROM plan_prices
      ORDER BY category, price ASC
    `
    return NextResponse.json({ plans })
  } catch {
    return NextResponse.json({ error: 'Failed to fetch plans' }, { status: 500 })
  }
}
