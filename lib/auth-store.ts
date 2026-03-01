'use client'

// ---------------------------------------------------------------------------
// Client-side auth store — calls the server API routes; no localStorage.
// The actual session is maintained via an HttpOnly cookie set by the server.
// ---------------------------------------------------------------------------

export interface AuthUser {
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

export async function registerUser(
  username: string,
  password: string,
): Promise<{ success: boolean; error?: string }> {
  try {
    const res = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password }),
      credentials: 'same-origin',
    })
    const data = await res.json()
    if (!res.ok) return { success: false, error: data.error ?? 'Registration failed' }
    return { success: true }
  } catch {
    return { success: false, error: 'Network error. Please try again.' }
  }
}

export async function loginUser(
  username: string,
  password: string,
): Promise<{ success: boolean; error?: string }> {
  try {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password }),
      credentials: 'same-origin',
    })
    const data = await res.json()
    if (!res.ok) return { success: false, error: data.error ?? 'Login failed' }
    return { success: true }
  } catch {
    return { success: false, error: 'Network error. Please try again.' }
  }
}

export async function logoutUser(): Promise<void> {
  try {
    await fetch('/api/auth/logout', { method: 'POST', credentials: 'same-origin' })
  } catch { /* silent */ }
}

export async function getCurrentSession(): Promise<AuthUser | null> {
  try {
    const res = await fetch('/api/auth/me', {
      cache: 'no-store',
      credentials: 'same-origin',
    })
    console.log('[v0] getCurrentSession /api/auth/me status:', res.status)
    if (!res.ok) return null
    const data = await res.json()
    console.log('[v0] getCurrentSession user:', data.user?.username ?? 'null')
    return data.user ?? null
  } catch (err) {
    console.error('[v0] getCurrentSession error:', err)
    return null
  }
}

// Kept for activation-key flow
export async function activatePromoCode(
  code: string,
): Promise<{ success: boolean; error?: string; type?: string; isPartnership?: boolean }> {
  try {
    const res = await fetch('/api/activate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code }),
      credentials: 'same-origin',
    })
    const data = await res.json()
    if (!res.ok) return { success: false, error: data.error ?? 'Invalid key' }
    return {
      success: true,
      type: data.type,
      isPartnership: data.type === 'partnership',
    }
  } catch {
    return { success: false, error: 'Network error. Please try again.' }
  }
}

export async function refreshSession(): Promise<AuthUser | null> {
  return getCurrentSession()
}
