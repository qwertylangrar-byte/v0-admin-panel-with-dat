import { NextRequest, NextResponse } from 'next/server'
import { adminLogin, ensureDefaultAdmin } from '@/lib/admin-auth'

export async function POST(req: NextRequest) {
  try {
    await ensureDefaultAdmin()
    const { username, password } = await req.json()
    if (!username || !password) {
      return NextResponse.json({ error: 'Username and password required' }, { status: 400 })
    }
    const result = await adminLogin(username, password)
    if (!result.success) {
      return NextResponse.json({ error: result.error }, { status: 401 })
    }
    return NextResponse.json({ success: true })
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
