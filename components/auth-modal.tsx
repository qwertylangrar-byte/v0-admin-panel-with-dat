'use client'

import { useState, useEffect, useRef } from 'react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Eye, EyeOff, LogIn, UserPlus, Lock, X } from 'lucide-react'
import { loginUser, registerUser } from '@/lib/auth-store'

interface AuthModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  reason: string
  onSuccess: () => void
  initialMode?: 'login' | 'register'
}

export function AuthModal({ open, onOpenChange, reason, onSuccess, initialMode }: AuthModalProps) {
  const [mode, setMode] = useState<'login' | 'register'>(initialMode ?? 'login')
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [isMobile, setIsMobile] = useState(false)
  const [keyboardHeight, setKeyboardHeight] = useState(0)
  const usernameRef = useRef<HTMLInputElement>(null)
  const sheetRef = useRef<HTMLDivElement>(null)
  const scrollRef = useRef<HTMLDivElement>(null)

  // Detect mobile
  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768)
    check()
    window.addEventListener('resize', check)
    return () => window.removeEventListener('resize', check)
  }, [])

  // Track keyboard height via visualViewport
  useEffect(() => {
    if (!isMobile) return
    const vv = window.visualViewport
    if (!vv) return

    const onResize = () => {
      const kbHeight = window.innerHeight - vv.height - vv.offsetTop
      setKeyboardHeight(Math.max(0, kbHeight))
    }

    vv.addEventListener('resize', onResize)
    vv.addEventListener('scroll', onResize)
    return () => {
      vv.removeEventListener('resize', onResize)
      vv.removeEventListener('scroll', onResize)
    }
  }, [isMobile])

  // Sync mode + clear fields on each open
  useEffect(() => {
    if (open) {
      setMode(initialMode ?? 'login')
      setUsername('')
      setPassword('')
      setError('')
      setShowPassword(false)
      setKeyboardHeight(0)
    }
  }, [open, initialMode])

  // Focus first input — slightly delayed to let the sheet animate in
  useEffect(() => {
    if (open) {
      const t = setTimeout(() => usernameRef.current?.focus(), isMobile ? 400 : 120)
      return () => clearTimeout(t)
    }
  }, [open, isMobile])

  // Lock body scroll
  useEffect(() => {
    if (open) {
      document.body.style.overflow = 'hidden'
      document.body.style.position = 'fixed'
      document.body.style.width = '100%'
    } else {
      document.body.style.overflow = ''
      document.body.style.position = ''
      document.body.style.width = ''
    }
    return () => {
      document.body.style.overflow = ''
      document.body.style.position = ''
      document.body.style.width = ''
    }
  }, [open])

  const handleClose = () => onOpenChange(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!username.trim() || !password.trim()) { setError('Please fill in all fields'); return }
    if (password.length < 4) { setError('Password must be at least 4 characters'); return }
    setLoading(true); setError('')
    await new Promise(r => setTimeout(r, 300))
    const result = mode === 'login'
      ? loginUser(username.trim(), password)
      : registerUser(username.trim(), password)
    setLoading(false)
    if (!result.success) { setError(result.error || 'An error occurred'); return }
    onOpenChange(false)
    onSuccess()
  }

  if (!open) return null

  const formContent = (
    <form onSubmit={handleSubmit} className="space-y-4" autoComplete="on">
      <div className="space-y-1.5">
        <Label htmlFor="auth-username" className="text-sm font-semibold">Username</Label>
        <Input
          ref={usernameRef}
          id="auth-username"
          placeholder="Enter your username"
          value={username}
          onChange={e => setUsername(e.target.value)}
          autoComplete="username"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          className="bg-secondary border-border focus:border-primary h-14 text-base rounded-xl"
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="auth-password" className="text-sm font-semibold">Password</Label>
        <div className="relative">
          <Input
            id="auth-password"
            type={showPassword ? 'text' : 'password'}
            placeholder="Enter your password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
            className="bg-secondary border-border focus:border-primary pr-14 h-14 text-base rounded-xl"
          />
          <button
            type="button"
            onClick={() => setShowPassword(v => !v)}
            className="absolute right-0 top-0 h-14 w-14 flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors"
            tabIndex={-1}
            aria-label={showPassword ? 'Hide password' : 'Show password'}
          >
            {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {error && (
        <div className="p-3 bg-destructive/10 border border-destructive/30 rounded-xl text-sm text-destructive font-medium">
          {error}
        </div>
      )}

      <Button
        type="submit"
        className="w-full text-primary-foreground font-semibold border-0 h-14 text-base rounded-xl"
        disabled={loading}
        style={{ background: 'linear-gradient(135deg, oklch(0.72 0.17 158) 0%, oklch(0.68 0.16 192) 50%, oklch(0.65 0.18 248) 100%)', boxShadow: '0 0 20px oklch(0.72 0.17 158 / 0.30)' }}
      >
        {loading ? (
          <span className="flex items-center gap-2">
            <div className="h-4 w-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
            {mode === 'login' ? 'Signing in...' : 'Creating account...'}
          </span>
        ) : (
          <span className="flex items-center gap-2">
            {mode === 'login' ? <LogIn className="h-4 w-4" /> : <UserPlus className="h-4 w-4" />}
            {mode === 'login' ? 'Sign In' : 'Create Account'}
          </span>
        )}
      </Button>

      <div className="text-center pt-1 pb-1">
        {mode === 'login' ? (
          <p className="text-sm text-muted-foreground">
            {"Don't have an account? "}
            <button
              type="button"
              onClick={() => { setMode('register'); setError('') }}
              className="text-primary font-semibold underline underline-offset-2"
            >
              Register
            </button>
          </p>
        ) : (
          <p className="text-sm text-muted-foreground">
            {'Already have an account? '}
            <button
              type="button"
              onClick={() => { setMode('login'); setError('') }}
              className="text-primary font-semibold underline underline-offset-2"
            >
              Sign In
            </button>
          </p>
        )}
      </div>
    </form>
  )

  /* ── Mobile: bottom sheet with keyboard awareness ── */
  if (isMobile) {
    return (
      <div className="fixed inset-0 z-[100] flex flex-col justify-end">
        {/* Backdrop */}
        <div
          className="absolute inset-0 bg-black/75 backdrop-blur-sm"
          onClick={handleClose}
        />

        {/* Sheet — pushes up with keyboard via paddingBottom */}
        <div
          ref={sheetRef}
          className="relative w-full animate-slide-up flex flex-col"
          style={{
            background: 'linear-gradient(180deg, oklch(0.155 0.006 240) 0%, oklch(0.12 0.007 230) 100%)',
            borderTop: '1px solid oklch(0.28 0.007 240 / 0.70)',
            borderTopLeftRadius: '24px',
            borderTopRightRadius: '24px',
            /* Sheet shifts up when keyboard is open */
            paddingBottom: keyboardHeight > 0
              ? `${keyboardHeight}px`
              : `max(env(safe-area-inset-bottom), 24px)`,
            maxHeight: '92dvh',
            transition: 'padding-bottom 0.2s ease',
          }}
        >
          {/* Drag handle */}
          <div className="flex justify-center pt-3 pb-0 flex-shrink-0">
            <div className="w-10 h-1 rounded-full bg-border/60" />
          </div>

          {/* Close button */}
          <button
            onClick={handleClose}
            className="absolute top-3 right-4 w-9 h-9 flex items-center justify-center rounded-full bg-muted/70 text-muted-foreground hover:text-foreground transition-colors"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>

          {/* Scrollable inner content */}
          <div
            ref={scrollRef}
            className="overflow-y-auto form-scroll-container flex-1"
          >
            <div className="px-5 pt-3 pb-6">
              {/* Header */}
              <div className="flex items-center gap-3 mb-5">
                <div className="p-2.5 rounded-xl border flex-shrink-0" style={{ background: 'linear-gradient(135deg, oklch(0.72 0.17 158 / 0.15) 0%, oklch(0.65 0.18 248 / 0.10) 100%)', borderColor: 'oklch(0.72 0.17 158 / 0.30)' }}>
                  <Lock className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <h2 className="text-xl font-bold leading-tight">
                    {mode === 'login' ? 'Sign In' : 'Create Account'}
                  </h2>
                  <p className="text-xs text-muted-foreground leading-relaxed mt-0.5 max-w-[220px]">{reason}</p>
                </div>
              </div>

              {formContent}
            </div>
          </div>
        </div>
      </div>
    )
  }

  /* ── Desktop: centered dialog ── */
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={handleClose}
      />
      <div
        className="relative w-full max-w-md rounded-2xl overflow-hidden shadow-2xl"
        style={{
          background: 'linear-gradient(145deg, oklch(0.135 0.006 240) 0%, oklch(0.12 0.007 230) 100%)',
          border: '1px solid oklch(0.22 0.007 240 / 0.60)',
        }}
        onClick={e => e.stopPropagation()}
      >
        <button
          onClick={handleClose}
          className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center rounded-full bg-muted/60 text-muted-foreground hover:text-foreground transition-colors z-10"
          aria-label="Close"
        >
          <X className="h-4 w-4" />
        </button>
        <div className="p-6">
          <div className="flex items-center gap-3 mb-5">
            <div className="p-2 rounded-lg border" style={{ background: 'linear-gradient(135deg, oklch(0.72 0.17 158 / 0.15) 0%, oklch(0.65 0.18 248 / 0.10) 100%)', borderColor: 'oklch(0.72 0.17 158 / 0.30)' }}>
              <Lock className="h-5 w-5 text-primary" />
            </div>
            <div>
              <h2 className="text-xl font-bold">
                {mode === 'login' ? 'Sign In' : 'Create Account'}
              </h2>
              <p className="text-sm text-muted-foreground leading-relaxed mt-0.5">{reason}</p>
            </div>
          </div>
          {formContent}
        </div>
      </div>
    </div>
  )
}
