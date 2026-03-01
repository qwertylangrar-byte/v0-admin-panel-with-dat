import { NextResponse } from 'next/server'

export async function POST(request: Request) {
  try {
    const body = await request.json()
    
    console.log('[v0] Payment callback received:', body)

    // Here you can handle the payment callback
    // For example: update database, send notification, etc.
    
    // OxaPay sends these fields:
    // - trackId: unique payment identifier
    // - orderId: your order ID
    // - status: payment status (Paid, Waiting, Expired, etc.)
    // - amount: payment amount
    // - currency: payment currency
    // - payAmount: actual amount paid
    // - payCurrency: currency used for payment
    // - etc.

    const { status, orderId, trackId } = body

    if (status === 'Paid') {
      console.log('[v0] Payment confirmed for order:', orderId)
      // Activate the user's plan here
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('[v0] Callback error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
