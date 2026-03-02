import { NextResponse } from 'next/server'
import { sql } from '@/lib/db'

export async function GET() {
  try {
    const rows = await sql`
      SELECT id, title, message, type, created_at
      FROM announcements
      WHERE is_active = TRUE
      ORDER BY created_at DESC
      LIMIT 5
    `
    return NextResponse.json(rows)
  } catch {
    return NextResponse.json([])
  }
}
