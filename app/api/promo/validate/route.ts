import { NextRequest, NextResponse } from 'next/server'
import { sql } from '@/lib/db'

export async function POST(req: NextRequest) {
  try {
    const { code } = await req.json()
    if (!code) return NextResponse.json({ valid: false, error: 'No code provided' })

    const rows = await sql`
      SELECT id, code, discount_percent, max_uses, times_used
      FROM promo_codes
      WHERE UPPER(code) = ${code.toUpperCase()}
        AND is_active = TRUE
        AND (expires_at IS NULL OR expires_at > NOW())
    `
    if (rows.length === 0) {
      return NextResponse.json({ valid: false, error: 'Invalid or expired promo code' })
    }
    const promo = rows[0]
    if (promo.max_uses && promo.times_used >= promo.max_uses) {
      return NextResponse.json({ valid: false, error: 'Promo code usage limit reached' })
    }
    return NextResponse.json({ valid: true, discount: promo.discount_percent, code: promo.code })
  } catch {
    return NextResponse.json({ valid: false, error: 'Server error' }, { status: 500 })
  }
}
