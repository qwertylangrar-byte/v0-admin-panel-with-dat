import { NextRequest, NextResponse } from 'next/server'
import { adminLogin, ADMIN_SESSION_COOKIE, ADMIN_SESSION_MAX_AGE } from '@/lib/admin-auth'

export async function POST(req: NextRequest) {
  try {
    const { username, password } = await req.json()
    if (!username?.trim() || !password?.trim()) {
      return NextResponse.json({ error: 'Credentials required' }, { status: 400 })
    }
    const result = await adminLogin(username.trim(), password)
    if (!result.success) {
      return NextResponse.json({ error: result.error }, { status: 401 })
    }

    const response = NextResponse.json({ success: true })
    response.cookies.set(ADMIN_SESSION_COOKIE, result.sessionId!, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: ADMIN_SESSION_MAX_AGE,
      path: '/',
    })
    return response
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
