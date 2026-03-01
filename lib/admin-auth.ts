import { sql } from '@/lib/db'
import bcrypt from 'bcryptjs'
import { cookies } from 'next/headers'
import { nanoid } from './nanoid'

export interface AdminSession {
  id: number
  username: string
}

export const ADMIN_SESSION_COOKIE = 'rolf_admin_session'
export const ADMIN_SESSION_MAX_AGE = 60 * 60 * 8 // 8 hours

export async function adminLogin(
  username: string,
  password: string,
): Promise<{ success: boolean; error?: string; sessionId?: string }> {
  try {
    const rows = await sql`
      SELECT id, username, password_hash
      FROM admins
      WHERE lower(username) = lower(${username})
    `
    if (rows.length === 0) {
      return { success: false, error: 'Invalid credentials' }
    }
    const admin = rows[0] as { id: number; username: string; password_hash: string }
    const valid = await bcrypt.compare(password, admin.password_hash)
    if (!valid) return { success: false, error: 'Invalid credentials' }

    const sessionId = nanoid(32)
    const expiresAt = new Date(Date.now() + ADMIN_SESSION_MAX_AGE * 1000)

    await sql`
      INSERT INTO admin_sessions (id, admin_id, expires_at)
      VALUES (${sessionId}, ${admin.id}, ${expiresAt.toISOString()})
    `

    return { success: true, sessionId }
  } catch {
    return { success: false, error: 'Login failed' }
  }
}

export async function getAdminSession(): Promise<AdminSession | null> {
  try {
    const cookieStore = await cookies()
    const sessionId = cookieStore.get(ADMIN_SESSION_COOKIE)?.value
    if (!sessionId) return null

    const rows = await sql`
      SELECT a.id, a.username
      FROM admin_sessions s
      JOIN admins a ON a.id = s.admin_id
      WHERE s.id = ${sessionId}
        AND s.expires_at > NOW()
    `
    if (rows.length === 0) return null
    return rows[0] as AdminSession
  } catch {
    return null
  }
}

export async function adminLogout() {
  try {
    const cookieStore = await cookies()
    const sessionId = cookieStore.get(ADMIN_SESSION_COOKIE)?.value
    if (sessionId) {
      await sql`DELETE FROM admin_sessions WHERE id = ${sessionId}`
      cookieStore.delete(ADMIN_SESSION_COOKIE)
    }
  } catch { /* silent */ }
}
