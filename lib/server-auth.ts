import { sql } from '@/lib/db'
import bcrypt from 'bcryptjs'
import { cookies } from 'next/headers'
import { nanoid } from './nanoid'

export interface DbUser {
  id: number
  username: string
  email: string
  balance: number
  subscription_type: string | null
  subscription_expires_at: string | null
  partnership_type: string | null
  partnership_expires_at: string | null
  is_active: boolean
  created_at: string
}

export interface SessionUser {
  id: number
  username: string
  email: string
  balance: number
  hasSubscription: boolean
  subscriptionPlan: string | null
  subscriptionExpiresAt: string | null
  hasPartnership: boolean
  partnershipType: string | null
  partnershipExpiresAt: string | null
  createdAt: string
}

export const SESSION_COOKIE = 'rolf_session'
export const SESSION_MAX_AGE = 60 * 60 * 24 * 30 // 30 days

function toSessionUser(user: DbUser): SessionUser {
  const now = new Date()
  const subExpires = user.subscription_expires_at ? new Date(user.subscription_expires_at) : null
  const partExpires = user.partnership_expires_at ? new Date(user.partnership_expires_at) : null

  return {
    id: user.id,
    username: user.username,
    email: user.email,
    balance: user.balance,
    hasSubscription: !!user.subscription_type && (!subExpires || subExpires > now),
    subscriptionPlan: user.subscription_type,
    subscriptionExpiresAt: user.subscription_expires_at,
    hasPartnership: !!user.partnership_type && (!partExpires || partExpires > now),
    partnershipType: user.partnership_type,
    partnershipExpiresAt: user.partnership_expires_at,
    createdAt: user.created_at,
  }
}

// Creates session row in DB and returns cookie value + options to be set by the caller
export async function createSessionToken(userId: number): Promise<{ sessionId: string }> {
  const sessionId = nanoid(32)
  const expiresAt = new Date(Date.now() + SESSION_MAX_AGE * 1000)

  await sql`
    INSERT INTO sessions (id, user_id, expires_at)
    VALUES (${sessionId}, ${userId}, ${expiresAt.toISOString()})
  `

  return { sessionId }
}

export async function registerUser(
  username: string,
  password: string,
  email?: string,
): Promise<{ success: boolean; error?: string; user?: SessionUser; sessionId?: string }> {
  try {
    const existing = await sql`
      SELECT id FROM users
      WHERE lower(username) = lower(${username})
    `
    if (existing.length > 0) {
      return { success: false, error: 'A user with this username already exists' }
    }

    const passwordHash = await bcrypt.hash(password, 10)
    const userEmail = email || `${username.toLowerCase()}@placeholder.local`

    const rows = await sql`
      INSERT INTO users (username, email, password_hash)
      VALUES (${username}, ${userEmail}, ${passwordHash})
      RETURNING id, username, email, balance, subscription_type,
                subscription_expires_at, partnership_type, partnership_expires_at,
                is_active, created_at
    `
    const user = rows[0] as DbUser
    const sessionUser = toSessionUser(user)
    const { sessionId } = await createSessionToken(user.id)
    return { success: true, user: sessionUser, sessionId }
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err)
    if (message.includes('unique') || message.includes('duplicate')) {
      return { success: false, error: 'A user with this username already exists' }
    }
    return { success: false, error: 'Registration failed. Please try again.' }
  }
}

export async function loginUser(
  username: string,
  password: string,
): Promise<{ success: boolean; error?: string; user?: SessionUser; sessionId?: string }> {
  try {
    const rows = await sql`
      SELECT id, username, email, balance, password_hash, subscription_type,
             subscription_expires_at, partnership_type, partnership_expires_at,
             is_active, created_at
      FROM users
      WHERE lower(username) = lower(${username})
    `
    if (rows.length === 0) {
      return { success: false, error: 'Incorrect username or password' }
    }
    const user = rows[0] as DbUser & { password_hash: string }
    if (!user.is_active) {
      return { success: false, error: 'Account is disabled' }
    }
    const valid = await bcrypt.compare(password, user.password_hash)
    if (!valid) {
      return { success: false, error: 'Incorrect username or password' }
    }
    const sessionUser = toSessionUser(user)
    const { sessionId } = await createSessionToken(user.id)
    return { success: true, user: sessionUser, sessionId }
  } catch {
    return { success: false, error: 'Login failed. Please try again.' }
  }
}

export async function getSession(): Promise<SessionUser | null> {
  try {
    const cookieStore = await cookies()
    const sessionId = cookieStore.get(SESSION_COOKIE)?.value
    console.log('[v0] getSession cookie:', sessionId ? sessionId.substring(0, 8) + '...' : 'NONE')
    if (!sessionId) return null

    const rows = await sql`
      SELECT u.id, u.username, u.email, u.balance, u.subscription_type,
             u.subscription_expires_at, u.partnership_type, u.partnership_expires_at,
             u.is_active, u.created_at
      FROM sessions s
      JOIN users u ON u.id = s.user_id
      WHERE s.id = ${sessionId}
        AND s.expires_at > NOW()
        AND u.is_active = TRUE
    `
    if (rows.length === 0) return null
    return toSessionUser(rows[0] as DbUser)
  } catch {
    return null
  }
}

export async function logoutUser() {
  try {
    const cookieStore = await cookies()
    const sessionId = cookieStore.get(SESSION_COOKIE)?.value
    if (sessionId) {
      await sql`DELETE FROM sessions WHERE id = ${sessionId}`
      cookieStore.delete(SESSION_COOKIE)
    }
  } catch { /* silent */ }
}
