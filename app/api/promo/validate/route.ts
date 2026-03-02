import { NextRequest, NextResponse } from 'next/server'
import { sql } from '@/lib/db'

export async function POST(req: NextRequest) {
  try {
    const { code } = await req.json()
    if (!code) return NextResponse.json({ error: 'No code provided' }, { status: 400 })

    const rows = await sql`
      SELECT id, code, discount_percent, discount_type, discount_amount, max_uses, times_used
      FROM promo_codes
      WHERE UPPER(code) = ${code.toUpperCase()}
        AND is_active = TRUE
        AND (expires_at IS NULL OR expires_at > NOW())
    `
    if (rows.length === 0) {
      return NextResponse.json({ error: 'Invalid or expired promo code' }, { status: 404 })
    }
    const promo = rows[0]
    if (promo.max_uses && promo.times_used >= promo.max_uses) {
      return NextResponse.json({ error: 'Promo code usage limit reached' }, { status: 410 })
    }

    // Determine discount type and amount
    const discountType = promo.discount_type ?? 'percent'
    const discountAmount = discountType === 'flat'
      ? Number(promo.discount_amount ?? 0)
      : Number(promo.discount_percent ?? 0)

    // Increment usage counter
    await sql`UPDATE promo_codes SET times_used = times_used + 1 WHERE id = ${promo.id}`

    return NextResponse.json({
      valid: true,
      code: promo.code,
      discount_type: discountType,
      discount_amount: discountAmount,
    })
  } catch {
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}
