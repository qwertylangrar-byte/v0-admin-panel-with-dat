'use client'

import { useState } from 'react'
import { Eye, EyeOff, Lock } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'

export default function AdminLoginPage() {
  const [username,     setUsername]     = useState('')
  const [password,     setPassword]     = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error,        setError]        = useState('')
  const [loading,      setLoading]      = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!username.trim() || !password.trim()) { setError('Please fill in all fields'); return }
    setLoading(true)
    setError('')
    try {
      const res  = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: username.trim(), password }),
        credentials: 'include',
      })
      const data = await res.json()
      if (!res.ok) { setError(data.error ?? 'Invalid credentials'); return }
      window.location.href = '/admin/dashboard'
    } catch {
      setError('Network error. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#050505] px-4">
      {/* Subtle grid background */}
      <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.015)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.015)_1px,transparent_1px)] bg-[size:64px_64px] pointer-events-none" />
      {/* Glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] rounded-full bg-[#2dd4a0]/[0.03] blur-[120px] pointer-events-none" />

      <div className="relative w-full max-w-[360px]">
        {/* Logo area */}
        <div className="flex flex-col items-center mb-8">
          <div className="relative mb-5">
            <div className="absolute inset-0 rounded-2xl bg-[#2dd4a0]/20 blur-xl" />
            <img
              src="/images/logo.jpeg"
              alt="ROLF OTP"
              width={60}
              height={60}
              className="relative rounded-2xl ring-1 ring-white/10"
            />
          </div>
          <h1 className="text-[17px] font-bold text-white tracking-tight">ROLF OTP</h1>
          <p className="text-[12px] text-white/30 mt-1 tracking-wide uppercase font-medium">Admin Panel</p>
        </div>

        {/* Card */}
        <div className="rounded-2xl bg-[#0d0d0d] border border-white/[0.07] p-6 shadow-[0_0_0_1px_rgba(0,0,0,0.5),0_24px_48px_-12px_rgba(0,0,0,0.9)]">
          <h2 className="text-[15px] font-semibold text-white mb-0.5">Sign in</h2>
          <p className="text-[12px] text-white/30 mb-6">Enter your credentials to access the panel</p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label className="block text-[11px] font-medium text-white/40 uppercase tracking-wide">Username</label>
              <Input
                value={username}
                onChange={e => setUsername(e.target.value)}
                placeholder="admin"
                autoComplete="username"
                className="bg-[#111] border-white/[0.08] text-white placeholder:text-white/15 focus-visible:border-[#2dd4a0]/50 focus-visible:ring-0 h-10 text-[13px]"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-[11px] font-medium text-white/40 uppercase tracking-wide">Password</label>
              <div className="relative">
                <Input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="••••••••"
                  autoComplete="current-password"
                  className="bg-[#111] border-white/[0.08] text-white placeholder:text-white/15 focus-visible:border-[#2dd4a0]/50 focus-visible:ring-0 h-10 text-[13px] pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(v => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-white/20 hover:text-white/50 transition-colors"
                >
                  {showPassword ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                </button>
              </div>
            </div>

            {error && (
              <div className="flex items-center gap-2 p-3 rounded-lg bg-red-500/[0.07] border border-red-500/20 text-red-400 text-[12px]">
                <div className="w-1 h-1 rounded-full bg-red-400 flex-shrink-0" />
                {error}
              </div>
            )}

            <Button
              type="submit"
              disabled={loading}
              className="w-full h-10 text-[13px] font-semibold text-black bg-[#2dd4a0] hover:bg-[#25c090] border-0 mt-1 transition-colors"
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  <div className="h-3.5 w-3.5 border-2 border-black/20 border-t-black rounded-full animate-spin" />
                  Signing in...
                </span>
              ) : (
                <span className="flex items-center gap-2">
                  <Lock className="h-3.5 w-3.5" />
                  Sign In
                </span>
              )}
            </Button>
          </form>
        </div>

        <p className="text-center text-[10px] text-white/15 mt-5">
          Secured admin access — ROLF OTP v1
        </p>
      </div>
    </div>
  )
}
