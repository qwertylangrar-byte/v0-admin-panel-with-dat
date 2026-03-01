import { NextRequest, NextResponse } from 'next/server'
import { registerUser, SESSION_COOKIE, SESSION_MAX_AGE } from '@/lib/server-auth'

export async function POST(req: NextRequest) {
  try {
    const { username, password, email } = await req.json()
    if (!username?.trim() || !password?.trim()) {
      return NextResponse.json({ error: 'Username and password are required' }, { status: 400 })
    }
    if (password.length < 4) {
      return NextResponse.json({ error: 'Password must be at least 4 characters' }, { status: 400 })
    }
    const result = await registerUser(username.trim(), password, email?.trim())
    if (!result.success) {
      return NextResponse.json({ error: result.error }, { status: 400 })
    }

    const response = NextResponse.json({ success: true, user: result.user })
    response.cookies.set(SESSION_COOKIE, result.sessionId!, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: SESSION_MAX_AGE,
      path: '/',
    })
    return response
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
