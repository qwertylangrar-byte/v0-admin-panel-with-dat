import { NextResponse } from 'next/server'
import { sql } from '@/lib/db'
import { getSession } from '@/lib/server-auth'

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { planId, planName, amount, coin, network, email, promoCode, discountAmount, deviceFingerprint } = body

    if (!planId || !amount || !coin) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    // Get user id from session if logged in
    let userId: number | null = null
    try {
      const session = await getSession()
      if (session) userId = session.id
    } catch {}

    // Get the primary address for this coin/network
    const addrRows = network
      ? await sql`
          SELECT id, address FROM crypto_addresses
          WHERE coin = ${coin}
            AND network = ${network}
            AND type = 'primary'
            AND is_active = TRUE
          LIMIT 1
        `
      : await sql`
          SELECT id, address FROM crypto_addresses
          WHERE coin = ${coin}
            AND network IS NULL
            AND type = 'primary'
            AND is_active = TRUE
          LIMIT 1
        `

    if (addrRows.length === 0) {
      return NextResponse.json({ error: 'No address configured for this coin' }, { status: 400 })
    }

    const primaryAddr = addrRows[0]
    const orderId = `pay-${planId}-${Date.now()}`

    // Create payment record
    const inserted = await sql`
      INSERT INTO payments (
        user_id, plan_id, amount_usd, coin, network,
        pay_to_address, status, email, promo_code,
        discount_amount, device_fingerprint, order_id
      ) VALUES (
        ${userId}, ${planId}, ${amount}, ${coin}, ${network ?? null},
        ${primaryAddr.address}, 'WAIT', ${email ?? null}, ${promoCode ?? null},
        ${discountAmount ?? 0}, ${deviceFingerprint ?? null}, ${orderId}
      )
      RETURNING id, order_id, pay_to_address, coin, network, amount_usd, status
    `
    const payment = inserted[0]

    // Log address history
    await sql`
      INSERT INTO payment_address_history (payment_id, original_address)
      VALUES (${payment.id}, ${primaryAddr.address})
    `

    return NextResponse.json({
      success: true,
      orderId: payment.order_id,
      paymentId: payment.id,
      address: payment.pay_to_address,
      coin: payment.coin,
      network: payment.network,
      amount: payment.amount_usd,
      status: payment.status,
    })
  } catch (error) {
    console.error('[payment] create error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
