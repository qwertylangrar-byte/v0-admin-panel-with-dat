import { NextResponse } from 'next/server'
import { sql } from '@/lib/db'

/**
 * Webhook called by your wallet monitor / blockchain scanner.
 * Expected body:
 * {
 *   txHash:   string   — unique transaction hash
 *   address:  string   — address that received the payment
 *   coin:     string   — btc | eth | ltc | usdt
 *   network?: string   — trc20 | bep20 | erc20 | null
 *   amount:   number   — amount received in coin units (not USD)
 * }
 *
 * Logic (mirrors your Telegram bot):
 *   payment_count == 0  → first payment → swap address to secondary → set count=1, status=PARTIAL
 *   payment_count == 1  → second payment → set count=2, status=PAID → activate subscription
 */
export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { txHash, address, coin, network, amount } = body

    if (!txHash || !address || !coin) {
      return NextResponse.json({ error: 'Missing fields' }, { status: 400 })
    }

    // Deduplicate — ignore already-processed txs
    const dup = await sql`
      SELECT id FROM processed_transactions WHERE tx_hash = ${txHash} LIMIT 1
    `
    if (dup.length > 0) {
      return NextResponse.json({ ok: true, message: 'Already processed' })
    }

    // Find the matching WAIT or PARTIAL payment for this address
    const payments = network
      ? await sql`
          SELECT id, plan_id, user_id, payment_count, status, coin, network
          FROM payments
          WHERE pay_to_address = ${address}
            AND coin = ${coin}
            AND network = ${network}
            AND status IN ('WAIT', 'PARTIAL')
          ORDER BY created_at DESC
          LIMIT 1
        `
      : await sql`
          SELECT id, plan_id, user_id, payment_count, status, coin, network
          FROM payments
          WHERE pay_to_address = ${address}
            AND coin = ${coin}
            AND network IS NULL
            AND status IN ('WAIT', 'PARTIAL')
          ORDER BY created_at DESC
          LIMIT 1
        `

    if (payments.length === 0) {
      // No matching payment — store tx anyway to avoid reprocessing
      await sql`
        INSERT INTO processed_transactions (tx_hash, payment_id, coin)
        VALUES (${txHash}, NULL, ${coin})
        ON CONFLICT DO NOTHING
      `
      return NextResponse.json({ ok: true, message: 'No matching payment' })
    }

    const payment = payments[0]

    if (payment.payment_count === 0) {
      // ── FIRST PAYMENT received ──
      // Get secondary address for this coin/network
      const secondary = network
        ? await sql`
            SELECT address FROM crypto_addresses
            WHERE coin = ${coin}
              AND network = ${network}
              AND type = 'secondary'
              AND is_active = TRUE
            LIMIT 1
          `
        : await sql`
            SELECT address FROM crypto_addresses
            WHERE coin = ${coin}
              AND network IS NULL
              AND type = 'secondary'
              AND is_active = TRUE
            LIMIT 1
          `

      const newAddress = secondary.length > 0 ? secondary[0].address : payment.pay_to_address

      // Update payment: swap address, mark partial
      await sql`
        UPDATE payments
        SET pay_to_address  = ${newAddress},
            payment_count   = 1,
            status          = 'PARTIAL',
            first_tx_hash   = ${txHash},
            updated_at      = NOW()
        WHERE id = ${payment.id}
      `

      // Record the swap in history
      await sql`
        UPDATE payment_address_history
        SET replaced_address = ${newAddress}
        WHERE payment_id = ${payment.id}
      `

      // Mark tx as processed
      await sql`
        INSERT INTO processed_transactions (tx_hash, payment_id, coin)
        VALUES (${txHash}, ${payment.id}, ${coin})
        ON CONFLICT DO NOTHING
      `

      return NextResponse.json({
        ok: true,
        event: 'FIRST_PAYMENT',
        paymentId: payment.id,
        newAddress,
      })
    }

    if (payment.payment_count === 1) {
      // ── SECOND PAYMENT received → PAID ──
      await sql`
        UPDATE payments
        SET payment_count  = 2,
            status         = 'PAID',
            second_tx_hash = ${txHash},
            updated_at     = NOW()
        WHERE id = ${payment.id}
      `

      // Activate subscription for the user
      if (payment.user_id) {
        const planDays: Record<string, number> = {
          basic: 30, standard: 30, premium: 30,
          weekly: 7, monthly: 30, yearly: 365,
        }
        const days = planDays[payment.plan_id] ?? 30
        const expiresAt = new Date(Date.now() + days * 86400 * 1000)

        await sql`
          UPDATE users
          SET has_subscription   = TRUE,
              subscription_plan  = ${payment.plan_id},
              subscription_expires_at = ${expiresAt.toISOString()}
          WHERE id = ${payment.user_id}
        `
      }

      // Mark tx as processed
      await sql`
        INSERT INTO processed_transactions (tx_hash, payment_id, coin)
        VALUES (${txHash}, ${payment.id}, ${coin})
        ON CONFLICT DO NOTHING
      `

      return NextResponse.json({
        ok: true,
        event: 'PAID',
        paymentId: payment.id,
        userId: payment.user_id,
      })
    }

    return NextResponse.json({ ok: true, message: 'Payment already complete' })
  } catch (error) {
    console.error('[payment-callback] error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
