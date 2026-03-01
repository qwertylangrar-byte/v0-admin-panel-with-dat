import { NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { sql } from '@/lib/db'
import { ADMIN_SESSION_COOKIE } from '@/lib/admin-auth'

export async function POST() {
  try {
    const cookieStore = await cookies()
    const sessionId = cookieStore.get(ADMIN_SESSION_COOKIE)?.value
    if (sessionId) {
      await sql`DELETE FROM admin_sessions WHERE id = ${sessionId}`
    }
    const response = NextResponse.json({ success: true })
    response.cookies.set(ADMIN_SESSION_COOKIE, '', { maxAge: 0, path: '/' })
    return response
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
