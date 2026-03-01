import { NextResponse } from 'next/server'

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { amount, planId, planName } = body

    console.log('[v0] Creating payment for plan:', planName, 'Amount:', amount)

    const merchantKey = process.env.OXAPAY_MERCHANT_KEY

    if (!merchantKey) {
      console.error('[v0] OXAPAY_MERCHANT_KEY is not set')
      return NextResponse.json(
        { error: 'Payment configuration error' },
        { status: 500 }
      )
    }

    // Create payment with OxaPay API
    const oxapayResponse = await fetch('https://api.oxapay.com/merchants/request', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        merchant: merchantKey,
        amount: amount,
        currency: 'USD',
        lifeTime: 30, // Payment link expires in 30 minutes
        feePaidByPayer: 0,
        underPaidCover: 2,
        callbackUrl: `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/api/payment-callback`,
        returnUrl: `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/payment-success?plan=${planId}`,
        description: `ROLF OTP - ${planName} Plan`,
        orderId: `rolf-${planId}-${Date.now()}`,
      }),
    })

    const oxapayData = await oxapayResponse.json()

    console.log('[v0] OxaPay response:', oxapayData)

    if (oxapayData.result === 100 && oxapayData.payLink) {
      return NextResponse.json({
        success: true,
        paymentUrl: oxapayData.payLink,
        trackId: oxapayData.trackId,
      })
    } else {
      console.error('[v0] OxaPay error:', oxapayData.message)
      return NextResponse.json(
        { error: oxapayData.message || 'Payment creation failed' },
        { status: 400 }
      )
    }
  } catch (error) {
    console.error('[v0] Payment creation error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
