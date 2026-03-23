import { NextResponse } from 'next/server'
import { sql } from '@/lib/db'

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const orderId = searchParams.get('orderId')

  if (!orderId) {
    return NextResponse.json({ error: 'Missing orderId' }, { status: 400 })
  }

  try {
    const rows = await sql`
      SELECT
        p.id,
        p.order_id,
        p.status,
        p.pay_to_address,
        p.coin,
        p.network,
        p.amount_usd,
        p.payment_count,
        p.first_tx_hash,
        p.second_tx_hash,
        p.created_at,
        h.original_address,
        h.replaced_address
      FROM payments p
      LEFT JOIN payment_address_history h ON h.payment_id = p.id
      WHERE p.order_id = ${orderId}
      LIMIT 1
    `

    if (rows.length === 0) {
      return NextResponse.json({ error: 'Payment not found' }, { status: 404 })
    }

    const p = rows[0]

    return NextResponse.json({
      orderId: p.order_id,
      status: p.status,           // WAIT | PARTIAL | PAID | EXPIRED
      address: p.pay_to_address,
      coin: p.coin,
      network: p.network,
      amount: p.amount_usd,
      paymentCount: p.payment_count,
      firstTxHash: p.first_tx_hash,
      secondTxHash: p.second_tx_hash,
      originalAddress: p.original_address,
      replacedAddress: p.replaced_address,
      createdAt: p.created_at,
    })
  } catch (error) {
    console.error('[payment] status error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
