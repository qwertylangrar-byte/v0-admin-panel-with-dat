import { NextRequest, NextResponse } from 'next/server'
import { loginUser, SESSION_COOKIE, SESSION_MAX_AGE } from '@/lib/server-auth'

export async function POST(req: NextRequest) {
  try {
    const { username, password } = await req.json()
    if (!username?.trim() || !password?.trim()) {
      return NextResponse.json({ error: 'Username and password are required' }, { status: 400 })
    }
    const result = await loginUser(username.trim(), password)
    if (!result.success) {
      return NextResponse.json({ error: result.error }, { status: 401 })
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
