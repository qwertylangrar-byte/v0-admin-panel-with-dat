import { NextRequest, NextResponse } from 'next/server'
import { getSession } from '@/lib/server-auth'
import { sql } from '@/lib/db'

export async function GET() {
  const session = await getSession()
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const calls = await sql`
    SELECT id, phone_number, caller_id, voice_effect, duration_seconds, status, otp_captured, created_at
    FROM call_history
    WHERE user_id = ${session.id}
    ORDER BY created_at DESC
    LIMIT 50
  `
  return NextResponse.json({ calls })
}

export async function POST(req: NextRequest) {
  const session = await getSession()
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const body = await req.json()
  const { phone_number, caller_id, voice_effect, duration_seconds, status, otp_captured } = body

  const rows = await sql`
    INSERT INTO call_history (user_id, phone_number, caller_id, voice_effect, duration_seconds, status, otp_captured)
    VALUES (${session.id}, ${phone_number}, ${caller_id ?? null}, ${voice_effect ?? 'none'}, ${duration_seconds ?? 0}, ${status ?? 'completed'}, ${otp_captured ?? null})
    RETURNING *
  `
  return NextResponse.json({ call: rows[0] })
}
