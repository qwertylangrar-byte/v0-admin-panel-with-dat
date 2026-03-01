'use client'

import { useState, useEffect } from 'react'
import { refreshSession, type AuthUser } from '@/lib/auth-store'

export function useUser() {
  const [user, setUser] = useState<AuthUser | null>(null)

  useEffect(() => {
    refreshSession().then(s => {
      console.log('[v0] useUser refreshSession result:', s)
      setUser(s)
    })
  }, [])

  return user
}
