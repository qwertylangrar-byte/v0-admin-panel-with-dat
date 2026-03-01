import { NextRequest, NextResponse } from 'next/server'
import { loginUser } from '@/lib/server-auth'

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
    return NextResponse.json({ success: true, user: result.user })
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
