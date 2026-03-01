import { NextResponse } from 'next/server'
import { sql } from '@/lib/db'

export async function GET() {
  try {
    const plans = await sql`
      SELECT id, plan_id, name, description, price, duration_days, category, is_active
      FROM plan_prices
      WHERE is_active = TRUE
      ORDER BY category, price ASC
    `
    return NextResponse.json(plans)
  } catch {
    return NextResponse.json({ error: 'Failed to fetch plans' }, { status: 500 })
  }
}
