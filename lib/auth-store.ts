'use client'

export interface AuthUser {
  id: string
  username: string
  createdAt: string
  hasSubscription: boolean
  subscriptionExpiresAt?: string | null
  subscriptionPlan?: string | null
  hasPartnership: boolean
  partnershipBalance?: number | null
  partnerApiKey?: string | null
}

const USERS_KEY = 'rolf_otp_users'
const SESSION_KEY = 'rolf_otp_session'

interface StoredUser {
  id: string
  username: string
  password: string
  createdAt: string
  hasSubscription: boolean
  subscriptionExpiresAt?: string | null
  subscriptionPlan?: string | null
  hasPartnership: boolean
  partnershipBalance?: number | null
  partnerApiKey?: string | null
}

function getUsers(): StoredUser[] {
  if (typeof window === 'undefined') return []
  try {
    return JSON.parse(localStorage.getItem(USERS_KEY) || '[]')
  } catch {
    return []
  }
}

function saveUsers(users: StoredUser[]) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users))
}

export function registerUser(username: string, password: string): { success: boolean; error?: string } {
  const users = getUsers()
  if (users.find(u => u.username.toLowerCase() === username.toLowerCase())) {
    return { success: false, error: 'A user with this username already exists' }
  }
  const newUser: StoredUser = {
    id: crypto.randomUUID(),
    username,
    password,
    createdAt: new Date().toISOString(),
    hasSubscription: false,
    subscriptionExpiresAt: null,
    subscriptionPlan: null,
    hasPartnership: false,
    partnershipBalance: null,
    partnerApiKey: null,
  }
  users.push(newUser)
  saveUsers(users)
  const session: AuthUser = {
    id: newUser.id,
    username: newUser.username,
    createdAt: newUser.createdAt,
    hasSubscription: false,
    subscriptionExpiresAt: null,
    subscriptionPlan: null,
    hasPartnership: false,
    partnershipBalance: null,
    partnerApiKey: null,
  }
  localStorage.setItem(SESSION_KEY, JSON.stringify(session))
  return { success: true }
}

export function loginUser(username: string, password: string): { success: boolean; error?: string } {
  const users = getUsers()
  const user = users.find(u => u.username.toLowerCase() === username.toLowerCase() && u.password === password)
  if (!user) {
    return { success: false, error: 'Incorrect username or password' }
  }
  const session: AuthUser = {
    id: user.id,
    username: user.username,
    createdAt: user.createdAt,
    hasSubscription: user.hasSubscription,
    subscriptionExpiresAt: user.subscriptionExpiresAt ?? null,
    subscriptionPlan: user.subscriptionPlan ?? null,
    hasPartnership: user.hasPartnership ?? false,
    partnershipBalance: user.partnershipBalance ?? null,
    partnerApiKey: user.partnerApiKey ?? null,
  }
  localStorage.setItem(SESSION_KEY, JSON.stringify(session))
  return { success: true }
}

export function logoutUser() {
  localStorage.removeItem(SESSION_KEY)
}

export function getCurrentSession(): AuthUser | null {
  if (typeof window === 'undefined') return null
  try {
    const raw = localStorage.getItem(SESSION_KEY)
    if (!raw) return null
    return JSON.parse(raw) as AuthUser
  } catch {
    return null
  }
}

// ─── Activation keys ────────────────────────────────────────────────────────
// These are entered on the pricing page to activate subscription without payment.
// Each key grants 7 days subscription + partnership with $210 balance.
const ACTIVATION_KEYS: Record<string, { planName: string; days: number; balance: number }> = {
  'TESTDRIVE':   { planName: '7 Days', days: 7, balance: 210 },
  'ROLF2026':    { planName: '7 Days', days: 7, balance: 210 },
  'TRYME':       { planName: '7 Days', days: 7, balance: 210 },
  'ROLFKEY':     { planName: '7 Days', days: 7, balance: 210 },
  'ACCESS2026':  { planName: '7 Days', days: 7, balance: 210 },
}

// ─── Partnership-only keys ──────────────────────────────────────────────────
// These grant hasPartnership: true with $210 balance.
const PARTNER_PROMO_CODES: Record<string, { label: string; balance: number }> = {
  'ROLFPARTNER': { label: 'Partnership Access', balance: 210 },
  'PARTNER2026': { label: 'Partnership Access', balance: 210 },
  'VIPPARTNER':  { label: 'Partnership VIP',    balance: 210 },
}

export function activatePromoCode(code: string): { success: boolean; error?: string; planName?: string; isPartnership?: boolean } {
  const session = getCurrentSession()
  if (!session) return { success: false, error: 'You must be logged in' }

  const upperCode = code.trim().toUpperCase()

  const users = getUsers()
  const idx = users.findIndex(u => u.id === session.id)
  if (idx === -1) return { success: false, error: 'User not found' }

  // 1. Check partnership-only promo first
  const partnerPromo = PARTNER_PROMO_CODES[upperCode]
  if (partnerPromo) {
    users[idx].hasPartnership = true
    users[idx].partnershipBalance = partnerPromo.balance
    users[idx].partnerApiKey = 'rolf_pk_live_' + crypto.randomUUID().replace(/-/g, '').slice(0, 24)
    saveUsers(users)

    const updated: AuthUser = {
      id: users[idx].id,
      username: users[idx].username,
      createdAt: users[idx].createdAt,
      hasSubscription: users[idx].hasSubscription,
      subscriptionExpiresAt: users[idx].subscriptionExpiresAt ?? null,
      subscriptionPlan: users[idx].subscriptionPlan ?? null,
      hasPartnership: true,
      partnershipBalance: partnerPromo.balance,
      partnerApiKey: users[idx].partnerApiKey!,
    }
    localStorage.setItem(SESSION_KEY, JSON.stringify(updated))
    return { success: true, planName: partnerPromo.label, isPartnership: true }
  }

  // 2. Check activation keys — grants 7-day subscription + partnership with $500 balance
  const activation = ACTIVATION_KEYS[upperCode]
  if (activation) {
    const expires = new Date()
    expires.setDate(expires.getDate() + activation.days)

    users[idx].hasSubscription = true
    users[idx].subscriptionPlan = activation.planName
    users[idx].subscriptionExpiresAt = expires.toISOString()
    users[idx].hasPartnership = true
    users[idx].partnershipBalance = activation.balance
    users[idx].partnerApiKey = users[idx].partnerApiKey
      ?? ('rolf_pk_live_' + crypto.randomUUID().replace(/-/g, '').slice(0, 24))
    saveUsers(users)

    const updated: AuthUser = {
      id: users[idx].id,
      username: users[idx].username,
      createdAt: users[idx].createdAt,
      hasSubscription: true,
      subscriptionExpiresAt: expires.toISOString(),
      subscriptionPlan: activation.planName,
      hasPartnership: true,
      partnershipBalance: activation.balance,
      partnerApiKey: users[idx].partnerApiKey!,
    }
    localStorage.setItem(SESSION_KEY, JSON.stringify(updated))
    return { success: true, planName: activation.planName, isPartnership: true }
  }

  return { success: false, error: 'Invalid activation key' }
}

export function refreshSession(): AuthUser | null {
  const session = getCurrentSession()
  if (!session) return null
  const users = getUsers()
  const user = users.find(u => u.id === session.id)
  if (!user) return null
  const updated: AuthUser = {
    id: user.id,
    username: user.username,
    createdAt: user.createdAt,
    hasSubscription: user.hasSubscription,
    subscriptionExpiresAt: user.subscriptionExpiresAt ?? null,
    subscriptionPlan: user.subscriptionPlan ?? null,
    hasPartnership: user.hasPartnership ?? false,
    partnershipBalance: user.partnershipBalance ?? null,
    partnerApiKey: user.partnerApiKey ?? null,
  }
  localStorage.setItem(SESSION_KEY, JSON.stringify(updated))
  return updated
}
