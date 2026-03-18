'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { SidebarLayout } from '@/components/app-sidebar'
import { refreshSession } from '@/lib/auth-store'
import { type AuthUser } from '@/lib/auth-store'
import { cn } from '@/lib/utils'
import {
  Phone, PhoneOff, PhoneCall, PhoneMissed, Mic, MicOff, Volume2, VolumeX,
  ArrowLeft, Delete, Wand2, Loader2, Radio, User, ChevronDown, Check,
  Zap, Lock, Clock, Search, ChevronRight, Shield, X,
} from 'lucide-react'

const COUNTRIES = [
  { code: 'US', name: 'United States',  dial: '+1',    flag: '🇺🇸' },
  { code: 'GB', name: 'United Kingdom', dial: '+44',   flag: '🇬🇧' },
  { code: 'RU', name: 'Russia',         dial: '+7',    flag: '🇷🇺' },
  { code: 'DE', name: 'Germany',        dial: '+49',   flag: '🇩🇪' },
  { code: 'FR', name: 'France',         dial: '+33',   flag: '🇫🇷' },
  { code: 'IT', name: 'Italy',          dial: '+39',   flag: '🇮🇹' },
  { code: 'ES', name: 'Spain',          dial: '+34',   flag: '🇪🇸' },
  { code: 'UA', name: 'Ukraine',        dial: '+380',  flag: '🇺🇦' },
  { code: 'PL', name: 'Poland',         dial: '+48',   flag: '🇵🇱' },
  { code: 'TR', name: 'Turkey',         dial: '+90',   flag: '🇹🇷' },
  { code: 'CN', name: 'China',          dial: '+86',   flag: '🇨🇳' },
  { code: 'JP', name: 'Japan',          dial: '+81',   flag: '🇯🇵' },
  { code: 'KR', name: 'South Korea',    dial: '+82',   flag: '🇰🇷' },
  { code: 'IN', name: 'India',          dial: '+91',   flag: '🇮🇳' },
  { code: 'BR', name: 'Brazil',         dial: '+55',   flag: '🇧🇷' },
  { code: 'MX', name: 'Mexico',         dial: '+52',   flag: '🇲🇽' },
  { code: 'CA', name: 'Canada',         dial: '+1',    flag: '🇨🇦' },
  { code: 'AU', name: 'Australia',      dial: '+61',   flag: '🇦🇺' },
  { code: 'NL', name: 'Netherlands',    dial: '+31',   flag: '🇳🇱' },
  { code: 'SE', name: 'Sweden',         dial: '+46',   flag: '🇸🇪' },
  { code: 'NO', name: 'Norway',         dial: '+47',   flag: '🇳🇴' },
  { code: 'CH', name: 'Switzerland',    dial: '+41',   flag: '🇨🇭' },
  { code: 'AE', name: 'UAE',            dial: '+971',  flag: '🇦🇪' },
  { code: 'SA', name: 'Saudi Arabia',   dial: '+966',  flag: '🇸🇦' },
  { code: 'IL', name: 'Israel',         dial: '+972',  flag: '🇮🇱' },
  { code: 'NG', name: 'Nigeria',        dial: '+234',  flag: '🇳🇬' },
  { code: 'ZA', name: 'South Africa',   dial: '+27',   flag: '🇿🇦' },
  { code: 'AR', name: 'Argentina',      dial: '+54',   flag: '🇦🇷' },
  { code: 'CL', name: 'Chile',          dial: '+56',   flag: '🇨🇱' },
  { code: 'PH', name: 'Philippines',    dial: '+63',   flag: '🇵🇭' },
]

const VOICE_EFFECTS = [
  { id: 'none',    label: 'Original',   icon: User,    color: '#a3a3a3', desc: 'Your real voice' },
  { id: 'deep',    label: 'Deep',       icon: Volume2, color: '#818cf8', desc: 'Lower, deeper' },
  { id: 'high',    label: 'High Pitch', icon: Zap,     color: '#f59e0b', desc: 'Higher, lighter' },
  { id: 'robot',   label: 'Robot',      icon: Radio,   color: '#22d3ee', desc: 'Robotic' },
  { id: 'echo',    label: 'Echo',       icon: Wand2,   color: '#a78bfa', desc: 'Echo reverb' },
  { id: 'whisper', label: 'Whisper',    icon: MicOff,  color: '#34d399', desc: 'Soft whisper' },
]

const DIAL_KEYS = [
  [{ key: '1', sub: '' },    { key: '2', sub: 'ABC' }, { key: '3', sub: 'DEF'  }],
  [{ key: '4', sub: 'GHI' }, { key: '5', sub: 'JKL' }, { key: '6', sub: 'MNO'  }],
  [{ key: '7', sub: 'PQRS'},  { key: '8', sub: 'TUV' }, { key: '9', sub: 'WXYZ' }],
  [{ key: '*', sub: '' },    { key: '0', sub: '+' },   { key: '#', sub: ''     }],
]

type CallStatus = 'idle' | 'routing' | 'dialing' | 'active' | 'ended'

interface CallRecord {
  id: number
  phone_number: string
  caller_id: string | null
  voice_effect: string
  duration_seconds: number
  status: string
  otp_captured: string | null
  created_at: string
}

function formatDuration(sec: number) {
  const m = Math.floor(sec / 60).toString().padStart(2, '0')
  const s = (sec % 60).toString().padStart(2, '0')
  return `${m}:${s}`
}

function formatRelative(iso: string) {
  const d = new Date(iso)
  const now = new Date()
  const diff = now.getTime() - d.getTime()
  if (diff < 60000) return 'Just now'
  if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`
  if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`
  return d.toLocaleString('en-GB', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })
}

/* ── Animated audio waveform ── */
function AudioWave({ active, muted }: { active: boolean; muted: boolean }) {
  const bars = 28
  return (
    <div className="flex items-center justify-center gap-[2.5px] h-12 w-full max-w-[220px]">
      {Array.from({ length: bars }).map((_, i) => {
        const h = active && !muted ? 6 + Math.abs(Math.sin(i * 0.65)) * 28 : 3
        return (
          <div key={i} className="rounded-full flex-shrink-0" style={{
            width: 2.5,
            background: muted ? '#333' : active ? 'oklch(0.72 0.17 158)' : 'oklch(0.22 0.007 240)',
            height: `${h}px`,
            animation: active && !muted ? `wave ${0.5 + (i % 7) * 0.08}s ease-in-out infinite alternate` : 'none',
            animationDelay: `${i * 0.03}s`,
            opacity: active ? 1 : 0.4,
            transition: 'height 0.3s ease, background 0.3s ease',
          }} />
        )
      })}
      <style>{`@keyframes wave{from{transform:scaleY(0.35)}to{transform:scaleY(1.6)}}`}</style>
    </div>
  )
}

/* ── iOS-style signal bars ── */
function SignalBars({ strength = 4, color = '#2dd4a0' }: { strength?: number; color?: string }) {
  return (
    <div className="flex items-end gap-[2px]">
      {[1,2,3,4].map(b => (
        <div key={b} className="rounded-sm" style={{ width: 3, height: 4 + b * 2.5, background: b <= strength ? color : 'rgba(255,255,255,0.12)' }} />
      ))}
    </div>
  )
}

/* ── Country picker sheet ── */
function CountrySheet({
  open, onClose, selected, onSelect, title,
}: { open: boolean; onClose: () => void; selected: typeof COUNTRIES[0]; onSelect: (c: typeof COUNTRIES[0]) => void; title: string }) {
  const [q, setQ] = useState('')
  const filtered = COUNTRIES.filter(c =>
    c.name.toLowerCase().includes(q.toLowerCase()) || c.dial.includes(q) || c.code.toLowerCase().includes(q.toLowerCase())
  )
  if (!open) return null
  return (
    <div className="fixed inset-0 z-[80] flex flex-col" style={{ background: 'rgba(0,0,0,0.72)' }} onClick={onClose}>
      <div className="mt-auto rounded-t-3xl overflow-hidden animate-slide-up flex flex-col"
        style={{ background: 'oklch(0.12 0.005 240)', maxHeight: '70dvh', paddingBottom: 'max(env(safe-area-inset-bottom),16px)' }}
        onClick={e => e.stopPropagation()}>
        {/* Handle */}
        <div className="flex justify-center pt-3 pb-1 flex-shrink-0">
          <div className="w-10 h-1 rounded-full bg-white/20" />
        </div>
        <div className="px-4 pb-3 flex items-center justify-between flex-shrink-0">
          <p className="font-bold text-sm text-foreground">{title}</p>
          <button onClick={onClose} className="w-7 h-7 rounded-full flex items-center justify-center" style={{ background: 'oklch(0.20 0.007 240)' }}>
            <X className="h-3.5 w-3.5 text-muted-foreground" />
          </button>
        </div>
        {/* Search */}
        <div className="px-4 pb-3 flex-shrink-0">
          <div className="flex items-center gap-2 rounded-xl px-3 h-10" style={{ background: 'oklch(0.18 0.006 240)', border: '1px solid oklch(0.25 0.007 240 / 0.60)' }}>
            <Search className="h-4 w-4 text-muted-foreground flex-shrink-0" />
            <input autoFocus value={q} onChange={e => setQ(e.target.value)} placeholder="Search country..." className="flex-1 bg-transparent outline-none text-sm text-foreground placeholder:text-muted-foreground/40" style={{ fontSize: 16 }} />
          </div>
        </div>
        {/* List */}
        <div className="overflow-y-auto flex-1">
          {filtered.map(c => (
            <button key={c.code} onClick={() => { onSelect(c); onClose() }}
              className="w-full flex items-center gap-3 px-5 py-3.5 text-left transition-colors active:bg-white/5"
              style={{ borderBottom: '1px solid oklch(0.18 0.006 240 / 0.50)' }}>
              <span className="text-2xl leading-none">{c.flag}</span>
              <span className="flex-1 text-sm font-medium text-foreground">{c.name}</span>
              <span className="text-sm font-mono text-muted-foreground">{c.dial}</span>
              {c.code === selected.code && <Check className="h-4 w-4 text-primary flex-shrink-0" />}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

/* ── Routing steps display ── */
const ROUTING_STEPS = [
  'Connecting to VPN node...',
  'Routing through secure tunnel...',
  'Spoofing caller identity...',
  'Applying voice modulation...',
  'Establishing encrypted call...',
]

export default function CallPage() {
  const router = useRouter()
  const [user, setUser]                         = useState<AuthUser | null>(null)
  const [localNumber, setLocalNumber]           = useState('')
  const [country, setCountry]                   = useState(COUNTRIES[2]) // Russia default
  const [countrySheetOpen, setCountrySheetOpen] = useState(false)
  const [callerIdCountry, setCallerIdCountry]   = useState(COUNTRIES[0])
  const [callerIdSheetOpen, setCallerIdSheetOpen] = useState(false)
  const [callerIdLocal, setCallerIdLocal]       = useState('')
  const [voiceEffect, setVoiceEffect]           = useState('none')
  const [callStatus, setCallStatus]             = useState<CallStatus>('idle')
  const [duration, setDuration]                 = useState(0)
  const [muted, setMuted]                       = useState(false)
  const [speakerOn, setSpeakerOn]               = useState(true)
  const [history, setHistory]                   = useState<CallRecord[]>([])
  const [histLoading, setHistLoading]           = useState(true)
  const [activeTab, setActiveTab]               = useState<'dialer' | 'voice' | 'history'>('dialer')
  const [activeField, setActiveField]           = useState<'number' | 'callerid'>('number')
  const [routingStep, setRoutingStep]           = useState(0)
  const [mounted, setMounted]                   = useState(false)

  const timerRef       = useRef<ReturnType<typeof setInterval> | null>(null)
  const routingRef     = useRef<ReturnType<typeof setInterval> | null>(null)
  const startRef       = useRef(0)
  const numberInputRef = useRef<HTMLInputElement>(null)
  const callerIdRef    = useRef<HTMLInputElement>(null)

  const fullPhone    = `${country.dial}${localNumber}`
  const fullCallerId = callerIdLocal ? `${callerIdCountry.dial}${callerIdLocal}` : ''

  useEffect(() => {
    refreshSession().then(s => {
      if (!s || !s.hasSubscription) { router.push('/dashboard'); return }
      setUser(s)
    })
    setTimeout(() => setMounted(true), 60)
  }, [router])

  const loadHistory = useCallback(async () => {
    setHistLoading(true)
    try {
      const res = await fetch('/api/calls', { credentials: 'include' })
      if (res.ok) setHistory((await res.json()).calls ?? [])
    } finally { setHistLoading(false) }
  }, [])

  useEffect(() => { loadHistory() }, [loadHistory])

  useEffect(() => {
    if (callStatus === 'active') {
      startRef.current = Date.now()
      timerRef.current = setInterval(() => setDuration(Math.floor((Date.now() - startRef.current) / 1000)), 500)
    } else {
      if (timerRef.current) { clearInterval(timerRef.current); timerRef.current = null }
    }
    return () => { if (timerRef.current) clearInterval(timerRef.current) }
  }, [callStatus])

  const pressKey = (k: string) => {
    if (activeField === 'callerid') { setCallerIdLocal(p => p.length < 15 ? p + k : p); callerIdRef.current?.focus() }
    else { setLocalNumber(p => p.length < 15 ? p + k : p); numberInputRef.current?.focus() }
  }

  const deleteLast = () => {
    if (activeField === 'callerid') setCallerIdLocal(p => p.slice(0, -1))
    else setLocalNumber(p => p.slice(0, -1))
  }

  const handleCall = async () => {
    if (!localNumber.trim()) { numberInputRef.current?.focus(); return }
    setCallStatus('routing'); setDuration(0); setRoutingStep(0)
    let step = 0
    routingRef.current = setInterval(() => {
      step++; setRoutingStep(step)
      if (step >= ROUTING_STEPS.length - 1) { clearInterval(routingRef.current!); setTimeout(() => setCallStatus('dialing'), 500) }
    }, 700)
    await new Promise(r => setTimeout(r, ROUTING_STEPS.length * 700 + 500 + 1000 + Math.random() * 800))
    setCallStatus('active')
  }

  const handleHangup = async () => {
    const dur = duration
    if (routingRef.current) clearInterval(routingRef.current)
    setCallStatus('ended')
    setTimeout(() => { setCallStatus('idle'); setDuration(0) }, 2500)
    try {
      await fetch('/api/calls', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, credentials: 'include',
        body: JSON.stringify({ phone_number: fullPhone, caller_id: fullCallerId || null, voice_effect: voiceEffect, duration_seconds: dur, status: 'completed' }),
      })
      await loadHistory()
    } catch {}
  }

  const selectedVoice = VOICE_EFFECTS.find(v => v.id === voiceEffect)!
  const isInCall = callStatus === 'active' || callStatus === 'dialing' || callStatus === 'routing'

  if (!user) return (
    <div className="min-h-dvh bg-background flex items-center justify-center">
      <Loader2 className="h-5 w-5 animate-spin text-primary" />
    </div>
  )

  return (
    <div className="min-h-dvh bg-background font-sans">
      {/* Subtle grid bg */}
      <div className="fixed inset-0 pointer-events-none opacity-[0.025]"
        style={{ backgroundImage: 'linear-gradient(oklch(1 0 0) 1px, transparent 1px), linear-gradient(90deg, oklch(1 0 0) 1px, transparent 1px)', backgroundSize: '40px 40px' }} />
      <div className="fixed top-0 right-0 w-[500px] h-[500px] pointer-events-none" style={{ background: 'radial-gradient(circle at top right, oklch(0.72 0.17 158 / 0.04) 0%, transparent 60%)' }} />

      {/* Country sheets */}
      <CountrySheet open={countrySheetOpen}   onClose={() => setCountrySheetOpen(false)}   selected={country}        onSelect={setCountry}        title="Select Country" />
      <CountrySheet open={callerIdSheetOpen}  onClose={() => setCallerIdSheetOpen(false)}  selected={callerIdCountry} onSelect={setCallerIdCountry} title="Caller ID Country" />

      <SidebarLayout user={user}>
        <main className={cn(
          'relative z-10 max-w-2xl mx-auto w-full px-3 sm:px-5 pt-4 sm:pt-8 pb-safe transition-all duration-500',
          mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
        )}>

          {/* ── Header / iOS status bar feel ── */}
          <div className="flex items-center gap-3 mb-5">
            <button onClick={() => router.push('/dashboard')} className="tap-target w-9 h-9 rounded-2xl flex items-center justify-center text-muted-foreground flex-shrink-0"
              style={{ background: 'oklch(0.15 0.005 240)', border: '1px solid oklch(0.22 0.007 240 / 0.60)' }}>
              <ArrowLeft className="h-4 w-4" />
            </button>
            <div className="flex-1 min-w-0">
              <h1 className="text-lg font-black tracking-tight leading-none">Phone Spoofer</h1>
              <p className="text-[10px] text-muted-foreground mt-0.5">Encrypted · Spoofed · Private</p>
            </div>
            {/* Mini status */}
            <div className="flex items-center gap-2 flex-shrink-0">
              <SignalBars strength={4} />
              <div className="flex items-center gap-1 px-2 py-1 rounded-lg" style={{ background: 'oklch(0.72 0.17 158 / 0.10)', border: '1px solid oklch(0.72 0.17 158 / 0.20)' }}>
                <Lock className="h-2.5 w-2.5 text-primary" />
                <span className="text-[9px] font-black text-primary tracking-wider">VPN</span>
              </div>
            </div>
          </div>

          {/* Single column — phone-first, desktop gets max-width constraint */}
          <div className="flex flex-col gap-3">

              {/* ── ACTIVE CALL SCREEN ── */}
              {isInCall && (
                <div className="rounded-3xl overflow-hidden" style={{ background: 'linear-gradient(160deg, oklch(0.10 0.008 158) 0%, oklch(0.08 0.004 240) 100%)', border: '1px solid oklch(0.72 0.17 158 / 0.18)', boxShadow: '0 0 80px oklch(0.72 0.17 158 / 0.08)' }}>

                  {/* Progress bar */}
                  <div className="h-[2px] relative overflow-hidden">
                    <div className="absolute inset-0" style={{ background: 'oklch(0.18 0.006 240)' }} />
                    <div className="absolute inset-y-0 left-0 transition-all duration-700"
                      style={{
                        width: callStatus === 'routing' ? `${((routingStep + 1) / ROUTING_STEPS.length) * 75}%` : callStatus === 'dialing' ? '88%' : '100%',
                        background: 'linear-gradient(90deg, oklch(0.72 0.17 158), oklch(0.68 0.18 248))',
                      }} />
                  </div>

                  <div className="px-6 py-8 sm:px-10 sm:py-12 flex flex-col items-center gap-7">

                    {/* Avatar with pulse rings */}
                    <div className="relative flex items-center justify-center">
                      {callStatus === 'active' && <>
                        <span className="absolute w-40 h-40 rounded-full animate-ping" style={{ background: 'oklch(0.72 0.17 158 / 0.06)', animationDuration: '2s' }} />
                        <span className="absolute w-52 h-52 rounded-full animate-ping" style={{ background: 'oklch(0.72 0.17 158 / 0.03)', animationDuration: '2.6s', animationDelay: '0.5s' }} />
                      </>}
                      <div className="relative w-28 h-28 rounded-full flex items-center justify-center text-5xl"
                        style={{ background: 'oklch(0.72 0.17 158 / 0.08)', border: '1.5px solid oklch(0.72 0.17 158 / 0.22)', boxShadow: '0 0 40px oklch(0.72 0.17 158 / 0.15)' }}>
                        {country.flag}
                      </div>
                      <span className={cn(
                        'absolute -bottom-1 -right-1 w-8 h-8 rounded-full border-2 flex items-center justify-center',
                        callStatus === 'active' ? 'bg-emerald-500 border-emerald-900' : 'bg-amber-500 border-amber-900'
                      )}>
                        <Phone className="h-4 w-4 text-white" />
                      </span>
                    </div>

                    {/* Number + status */}
                    <div className="text-center space-y-2.5 w-full">
                      <p className="text-3xl sm:text-4xl font-black tracking-widest font-mono">{fullPhone}</p>
                      {fullCallerId && (
                        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full" style={{ background: 'oklch(0.65 0.18 248 / 0.10)', border: '1px solid oklch(0.65 0.18 248 / 0.20)' }}>
                          <Shield className="h-2.5 w-2.5 text-blue-400" />
                          <span className="text-[10px] text-blue-400 font-bold tracking-wider">SPOOFED</span>
                          <span className="text-xs font-mono font-bold text-foreground">{fullCallerId}</span>
                        </div>
                      )}

                      {/* Status line */}
                      <div className="flex items-center justify-center gap-2 min-h-[28px]">
                        {callStatus === 'routing' && (
                          <div className="flex flex-col items-center gap-1.5">
                            <div className="flex items-center gap-2">
                              <div className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
                              <span className="text-sm font-semibold text-amber-400">{ROUTING_STEPS[routingStep]}</span>
                            </div>
                            <div className="flex gap-1">
                              {ROUTING_STEPS.map((_, i) => (
                                <div key={i} className="h-0.5 w-6 rounded-full transition-all duration-300"
                                  style={{ background: i <= routingStep ? 'oklch(0.72 0.17 60)' : 'oklch(0.25 0.007 240)' }} />
                              ))}
                            </div>
                          </div>
                        )}
                        {callStatus === 'dialing' && (
                          <div className="flex items-center gap-2">
                            <Loader2 className="h-4 w-4 animate-spin text-amber-400" />
                            <span className="text-sm font-semibold text-amber-400">Ringing...</span>
                          </div>
                        )}
                        {callStatus === 'active' && (
                          <div className="flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                            <span className="text-2xl font-black font-mono tabular-nums text-emerald-400">{formatDuration(duration)}</span>
                          </div>
                        )}
                      </div>

                      {/* Voice effect badge */}
                      {voiceEffect !== 'none' && (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold"
                          style={{ background: `${selectedVoice.color}15`, color: selectedVoice.color, border: `1px solid ${selectedVoice.color}28` }}>
                          <Wand2 className="h-2.5 w-2.5" />
                          {selectedVoice.label} voice active
                        </span>
                      )}
                    </div>

                    {/* Waveform */}
                    <AudioWave active={callStatus === 'active'} muted={muted} />

                    {/* Controls */}
                    <div className="flex items-center gap-6">
                      <button onClick={() => setMuted(m => !m)}
                        className={cn('flex flex-col items-center gap-1.5 group')}
                      >
                        <div className={cn('w-14 h-14 rounded-2xl flex items-center justify-center border transition-all', muted ? 'border-amber-500/40 text-amber-400' : 'border-border text-muted-foreground group-hover:text-foreground group-hover:border-border/60')}
                          style={{ background: muted ? 'oklch(0.65 0.22 60 / 0.10)' : 'oklch(0.12 0.005 240)' }}>
                          {muted ? <MicOff className="h-5 w-5" /> : <Mic className="h-5 w-5" />}
                        </div>
                        <span className="text-[10px] font-bold text-muted-foreground">{muted ? 'Unmute' : 'Mute'}</span>
                      </button>

                      {/* Hangup */}
                      <button onClick={handleHangup}
                        className="flex flex-col items-center gap-1.5 group">
                        <div className="w-20 h-20 rounded-full flex items-center justify-center transition-all hover:scale-105 active:scale-95"
                          style={{ background: 'oklch(0.50 0.22 25)', boxShadow: '0 0 48px oklch(0.50 0.22 25 / 0.60), 0 0 16px oklch(0.50 0.22 25 / 0.30)' }}>
                          <PhoneOff className="h-7 w-7 text-white" />
                        </div>
                        <span className="text-[10px] font-bold text-muted-foreground">End Call</span>
                      </button>

                      <button onClick={() => setSpeakerOn(s => !s)}
                        className={cn('flex flex-col items-center gap-1.5 group')}>
                        <div className={cn('w-14 h-14 rounded-2xl flex items-center justify-center border transition-all', speakerOn ? 'border-primary/35 text-primary' : 'border-border text-muted-foreground group-hover:text-foreground')}
                          style={{ background: speakerOn ? 'oklch(0.72 0.17 158 / 0.08)' : 'oklch(0.12 0.005 240)' }}>
                          {speakerOn ? <Volume2 className="h-5 w-5" /> : <VolumeX className="h-5 w-5" />}
                        </div>
                        <span className="text-[10px] font-bold text-muted-foreground">Speaker</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* ── CALL ENDED ── */}
              {callStatus === 'ended' && (
                <div className="rounded-2xl border p-10 text-center space-y-3" style={{ background: 'oklch(0.09 0.005 240)', borderColor: 'oklch(0.22 0.007 240 / 0.60)' }}>
                  <div className="w-16 h-16 rounded-full bg-muted/15 border border-border flex items-center justify-center mx-auto">
                    <PhoneMissed className="h-6 w-6 text-muted-foreground" />
                  </div>
                  <p className="font-black text-xl">Call Ended</p>
                  <p className="text-sm text-muted-foreground font-mono">{formatDuration(duration)}</p>
                </div>
              )}

              {/* ── DIALER + HISTORY TABS ── */}
              {!isInCall && callStatus !== 'ended' && (
                <>
                  {/* Tab switcher */}
                  <div className="flex gap-1 p-1 rounded-2xl" style={{ background: 'oklch(0.12 0.005 240)', border: '1px solid oklch(0.20 0.007 240 / 0.50)' }}>
                    {([
                      { id: 'dialer',  label: 'Dialer',  Icon: PhoneCall },
                      { id: 'voice',   label: 'Voice',   Icon: Wand2 },
                      { id: 'history', label: 'History', Icon: Clock },
                    ] as const).map(tab => (
                      <button key={tab.id} onClick={() => setActiveTab(tab.id)}
                        className={cn('flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-xs font-bold transition-all', activeTab === tab.id ? 'text-foreground' : 'text-muted-foreground')}
                        style={activeTab === tab.id ? { background: 'oklch(0.19 0.007 240)', boxShadow: '0 1px 6px oklch(0 0 0 / 0.35)' } : {}}>
                        <tab.Icon className="h-3.5 w-3.5" />
                        {tab.label}
                        {tab.id === 'history' && history.length > 0 && (
                          <span className="px-1.5 py-0.5 rounded-full text-[9px] font-black bg-primary/15 text-primary">{history.length}</span>
                        )}
                      </button>
                    ))}
                  </div>

                  {/* ── DIALER TAB ── */}
                  {activeTab === 'dialer' && (
                    <div className="rounded-2xl overflow-hidden" style={{ background: 'oklch(0.10 0.005 240)', border: '1px solid oklch(0.22 0.007 240 / 0.60)' }}>
                      <div className="p-4 sm:p-5 flex flex-col gap-4">

                        {/* Field selector pills */}
                        <div className="flex gap-1.5 p-1 rounded-xl" style={{ background: 'oklch(0.13 0.005 240)' }}>
                          <button onClick={() => { setActiveField('number'); numberInputRef.current?.focus() }}
                            className="flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all"
                            style={activeField === 'number' ? { background: 'oklch(0.72 0.17 158)', color: '#000' } : { color: '#737373' }}>
                            <Phone className="h-3 w-3" /> Target
                          </button>
                          <button onClick={() => { setActiveField('callerid'); callerIdRef.current?.focus() }}
                            className="flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all"
                            style={activeField === 'callerid' ? { background: 'oklch(0.55 0.20 265)', color: '#fff' } : { color: '#737373' }}>
                            <Shield className="h-3 w-3" /> Caller ID Spoof
                          </button>
                        </div>

                        {/* ── Number display ── */}
                        <div className="relative flex items-center gap-2 min-h-[68px] px-4 rounded-xl transition-all duration-200"
                          style={{ background: 'oklch(0.08 0.004 240)', border: `1px solid ${activeField === 'number' ? 'oklch(0.72 0.17 158 / 0.50)' : 'oklch(0.18 0.006 240)'}`, transition: 'border-color 0.15s' }}>
                          {/* Country bottom-sheet trigger */}
                          <button onClick={() => { setActiveField('number'); setCountrySheetOpen(true) }}
                            className="tap-target flex items-center gap-2 px-3 py-2 rounded-xl flex-shrink-0 transition-colors"
                            style={{ background: 'oklch(0.14 0.005 240)', border: '1px solid oklch(0.22 0.007 240 / 0.50)' }}>
                            <span className="text-2xl leading-none">{country.flag}</span>
                            <span className="font-mono text-muted-foreground text-xs font-bold">{country.dial}</span>
                            <ChevronDown className="h-3 w-3 text-muted-foreground" />
                          </button>
                          <input ref={numberInputRef} type="tel" inputMode="numeric" placeholder="— — —"
                            value={localNumber}
                            onChange={e => setLocalNumber(e.target.value.replace(/[^\d*#+]/g, '').slice(0, 15))}
                            onFocus={() => setActiveField('number')}
                            className="flex-1 text-2xl sm:text-3xl font-black tracking-widest font-mono text-center bg-transparent outline-none placeholder:text-muted-foreground/20 min-w-0"
                            style={{ fontSize: 'clamp(18px, 5vw, 28px)' }} />
                          {localNumber && activeField === 'number' && (
                            <button onClick={deleteLast} className="tap-target flex-shrink-0 w-10 h-10 rounded-xl flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors">
                              <Delete className="h-4 w-4" />
                            </button>
                          )}
                        </div>

                        {/* ── Caller ID row ── */}
                        <div className={cn('flex items-center gap-2 px-3 py-3 rounded-xl transition-all duration-200')}
                          style={{ background: 'oklch(0.08 0.004 240)', border: `1px solid ${activeField === 'callerid' ? 'oklch(0.55 0.20 265 / 0.50)' : 'oklch(0.18 0.006 240)'}`, transition: 'border-color 0.15s' }}>
                          <button onClick={() => { setActiveField('callerid'); setCallerIdSheetOpen(true) }}
                            className="tap-target flex items-center gap-2 px-2.5 py-2 rounded-xl flex-shrink-0"
                            style={{ background: 'oklch(0.14 0.005 240)', border: '1px solid oklch(0.22 0.007 240 / 0.50)' }}>
                            <span className="text-xl leading-none">{callerIdCountry.flag}</span>
                            <span className="font-mono text-muted-foreground text-xs font-bold">{callerIdCountry.dial}</span>
                            <ChevronDown className="h-3 w-3 text-muted-foreground" />
                          </button>
                          <div className="flex-1 flex items-center gap-2 min-w-0">
                            <input ref={callerIdRef} type="tel" inputMode="numeric" placeholder="Spoof caller ID (optional)"
                              value={callerIdLocal}
                              onChange={e => setCallerIdLocal(e.target.value.replace(/[^\d*#+]/g, '').slice(0, 15))}
                              onFocus={() => setActiveField('callerid')}
                              className="flex-1 text-base font-bold font-mono bg-transparent outline-none placeholder:text-muted-foreground/30 min-w-0"
                              style={{ fontSize: 16 }} />
                          </div>
                          {callerIdLocal && activeField === 'callerid' && (
                            <button onClick={deleteLast} className="tap-target flex-shrink-0 w-9 h-9 rounded-xl flex items-center justify-center text-muted-foreground hover:text-foreground">
                              <Delete className="h-4 w-4" />
                            </button>
                          )}
                        </div>

                        {/* ── Dial pad — iOS style ── */}
                        <div className="grid grid-cols-3 gap-2.5 mt-1">
                          {DIAL_KEYS.flat().map(({ key, sub }) => (
                            <button key={key}
                              onClick={() => pressKey(key)}
                              className="tap-target-lg rounded-2xl flex flex-col items-center justify-center gap-0.5 select-none transition-transform active:scale-[0.93]"
                              style={{
                                height: 68,
                                background: 'oklch(0.155 0.006 240)',
                                border: '1px solid oklch(0.22 0.007 240 / 0.35)',
                              }}
                            >
                              <span className="text-2xl font-black text-foreground leading-none">{key}</span>
                              {sub && <span className="text-[8px] font-bold text-muted-foreground/50 tracking-[0.18em] mt-0.5">{sub}</span>}
                            </button>
                          ))}
                        </div>

                        {/* ── Call button ── */}
                        <button onClick={handleCall} disabled={!localNumber.trim()}
                          className="tap-target-lg w-full rounded-2xl flex items-center justify-center gap-3 text-base font-black transition-all disabled:opacity-25 disabled:cursor-not-allowed"
                          style={{
                            height: 64,
                            background: localNumber.trim() ? 'oklch(0.72 0.17 158)' : 'oklch(0.16 0.006 240)',
                            color: localNumber.trim() ? '#051a0f' : '#555',
                            boxShadow: localNumber.trim() ? '0 0 48px oklch(0.72 0.17 158 / 0.28), 0 4px 20px oklch(0.72 0.17 158 / 0.20)' : 'none',
                            transition: 'all 0.2s ease',
                          }}>
                          <Phone className="h-5 w-5" />
                          {localNumber ? `Call ${country.flag} ${country.dial}${localNumber}` : 'Enter a number to call'}
                        </button>

                      </div>
                    </div>
                  )}

                  {/* ── VOICE TAB ── */}
                  {activeTab === 'voice' && (
                    <div className="rounded-2xl overflow-hidden" style={{ background: 'oklch(0.10 0.005 240)', border: '1px solid oklch(0.22 0.007 240 / 0.60)' }}>
                      <div className="px-5 py-4 border-b flex items-center gap-2.5" style={{ borderColor: 'oklch(0.20 0.006 240)' }}>
                        <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: 'oklch(0.72 0.17 158 / 0.10)', border: '1px solid oklch(0.72 0.17 158 / 0.20)' }}>
                          <Wand2 className="h-3.5 w-3.5 text-primary" />
                        </div>
                        <p className="text-sm font-black">Voice Changer</p>
                        {voiceEffect !== 'none' && (
                          <span className="ml-auto flex items-center gap-1.5 text-[10px] font-black px-2.5 py-1 rounded-full"
                            style={{ background: `${selectedVoice.color}14`, color: selectedVoice.color, border: `1px solid ${selectedVoice.color}28` }}>
                            <span className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: selectedVoice.color }} />
                            {selectedVoice.label} active
                          </span>
                        )}
                      </div>
                      <div className="p-4 grid grid-cols-2 gap-2.5">
                        {VOICE_EFFECTS.map(v => {
                          const Icon = v.icon
                          const active = voiceEffect === v.id
                          return (
                            <button key={v.id} onClick={() => setVoiceEffect(v.id)}
                              className="tap-target-lg flex flex-col items-start gap-2.5 p-4 rounded-2xl border text-left transition-all"
                              style={active
                                ? { background: `${v.color}10`, borderColor: `${v.color}35`, boxShadow: `0 0 20px ${v.color}15` }
                                : { background: 'oklch(0.13 0.005 240)', borderColor: 'oklch(0.22 0.007 240 / 0.40)' }}>
                              <div className="flex items-center gap-2.5 w-full">
                                <div className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0"
                                  style={{ background: active ? `${v.color}18` : 'oklch(0.16 0.006 240)', border: `1px solid ${active ? `${v.color}30` : 'oklch(0.22 0.007 240 / 0.40)'}` }}>
                                  <Icon className="h-4 w-4" style={{ color: active ? v.color : '#555' }} />
                                </div>
                                <span className="text-sm font-black" style={{ color: active ? v.color : '#ccc' }}>{v.label}</span>
                                {active && <span className="ml-auto w-2 h-2 rounded-full animate-pulse flex-shrink-0" style={{ background: v.color }} />}
                              </div>
                              <p className="text-xs pl-0.5" style={{ color: active ? `${v.color}99` : '#555' }}>{v.desc}</p>
                            </button>
                          )
                        })}
                      </div>
                      {/* Security row */}
                      <div className="px-5 pb-5 pt-1">
                        <div className="rounded-xl p-4 space-y-2.5" style={{ background: 'oklch(0.08 0.004 240)', border: '1px solid oklch(0.18 0.006 240)' }}>
                          <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest flex items-center gap-1.5">
                            <Shield className="h-3 w-3 text-primary" /> Protection Status
                          </p>
                          {[
                            { label: 'End-to-End Encrypted', ok: true },
                            { label: 'VPN Tunnel Active', ok: true },
                            { label: 'Caller ID Masked', ok: !!fullCallerId },
                            { label: `Voice Modulation: ${selectedVoice.label}`, ok: voiceEffect !== 'none' },
                          ].map(item => (
                            <div key={item.label} className="flex items-center gap-2.5">
                              <div className={cn('w-1.5 h-1.5 rounded-full flex-shrink-0 transition-colors', item.ok ? 'bg-emerald-400' : 'bg-white/10')} />
                              <span className={cn('text-xs font-medium transition-colors', item.ok ? 'text-foreground' : 'text-muted-foreground/40')}>{item.label}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* ── HISTORY TAB ── */}
                  {activeTab === 'history' && (
                    <div className="rounded-2xl overflow-hidden" style={{ background: 'oklch(0.10 0.005 240)', border: '1px solid oklch(0.22 0.007 240 / 0.60)' }}>
                      <div className="flex items-center justify-between px-5 py-4 border-b" style={{ borderColor: 'oklch(0.20 0.006 240)' }}>
                        <p className="text-sm font-black">Call History</p>
                        <button onClick={loadHistory} className="tap-target flex items-center gap-1.5 text-xs text-primary font-bold px-3 py-1 rounded-lg transition-colors"
                          style={{ background: 'oklch(0.72 0.17 158 / 0.08)', border: '1px solid oklch(0.72 0.17 158 / 0.15)' }}>
                          Refresh
                        </button>
                      </div>
                      {histLoading ? (
                        <div className="flex items-center justify-center py-16"><Loader2 className="h-5 w-5 animate-spin text-primary" /></div>
                      ) : history.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-16 gap-4">
                          <div className="w-16 h-16 rounded-2xl flex items-center justify-center" style={{ background: 'oklch(0.72 0.17 158 / 0.06)', border: '1px solid oklch(0.72 0.17 158 / 0.12)' }}>
                            <PhoneCall className="h-7 w-7 text-primary opacity-40" />
                          </div>
                          <div className="text-center">
                            <p className="text-sm font-bold">No calls yet</p>
                            <p className="text-xs text-muted-foreground mt-1">Your call history will appear here</p>
                          </div>
                        </div>
                      ) : (
                        <div className="divide-y" style={{ borderColor: 'oklch(0.18 0.006 240)' }}>
                          {history.map(call => (
                            <button key={call.id} onClick={() => {
                              const parts = call.phone_number.match(/^(\+\d{1,4})(\d+)$/)
                              if (parts) {
                                const found = COUNTRIES.find(c => c.dial === parts[1])
                                if (found) { setCountry(found); setLocalNumber(parts[2]) }
                              } else { setLocalNumber(call.phone_number) }
                              setActiveField('number'); setActiveTab('dialer')
                            }} className="w-full flex items-center gap-4 px-5 py-4 hover:bg-white/[0.02] active:bg-white/[0.04] transition-colors text-left">
                              <div className={cn('w-10 h-10 rounded-2xl flex items-center justify-center flex-shrink-0', call.status === 'completed' ? 'bg-emerald-500/10' : 'bg-red-500/10')}>
                                {call.status === 'completed'
                                  ? <Phone className="h-4 w-4 text-emerald-400" />
                                  : <PhoneMissed className="h-4 w-4 text-red-400" />}
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="text-sm font-bold font-mono truncate">{call.phone_number}</p>
                                <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                                  <span className="text-xs text-muted-foreground">{formatRelative(call.created_at)}</span>
                                  {call.caller_id && <span className="text-[10px] text-blue-400/70 font-mono font-bold">→ {call.caller_id}</span>}
                                  {call.voice_effect !== 'none' && (
                                    <span className="text-[10px] font-bold flex items-center gap-0.5"
                                      style={{ color: VOICE_EFFECTS.find(v => v.id === call.voice_effect)?.color }}>
                                      <Wand2 className="h-2.5 w-2.5" />
                                      {VOICE_EFFECTS.find(v => v.id === call.voice_effect)?.label}
                                    </span>
                                  )}
                                </div>
                              </div>
                              <div className="text-right flex-shrink-0 space-y-0.5">
                                <p className="text-xs font-mono font-bold text-muted-foreground">{formatDuration(call.duration_seconds)}</p>
                                {call.otp_captured && <p className="text-[10px] font-black text-primary">{call.otp_captured}</p>}
                                <ChevronRight className="h-3 w-3 text-muted-foreground/30 ml-auto" />
                              </div>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </>
              )}
          </div>
                      {histLoading ? (
                        <div className="flex items-center justify-center py-16"><Loader2 className="h-5 w-5 animate-spin text-primary" /></div>
                      ) : history.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-16 gap-4">
                          <div className="w-16 h-16 rounded-2xl flex items-center justify-center" style={{ background: 'oklch(0.72 0.17 158 / 0.06)', border: '1px solid oklch(0.72 0.17 158 / 0.12)' }}>
                            <PhoneCall className="h-7 w-7 text-primary opacity-40" />
                          </div>
                          <div className="text-center">
                            <p className="text-sm font-bold">No calls yet</p>
                            <p className="text-xs text-muted-foreground mt-1">Your history will appear here</p>
                          </div>
                        </div>
                      ) : (
                        <div className="divide-y" style={{ borderColor: 'oklch(0.18 0.006 240)' }}>
                          {history.map(call => (
                            <div key={call.id} className="flex items-center gap-4 px-5 py-4 hover:bg-white/[0.015] transition-colors group">
                              <div className={cn('w-10 h-10 rounded-2xl flex items-center justify-center flex-shrink-0', call.status === 'completed' ? 'bg-emerald-500/10' : 'bg-red-500/10')}>
                                {call.status === 'completed'
                                  ? <Phone className="h-4 w-4 text-emerald-400" />
                                  : <PhoneMissed className="h-4 w-4 text-red-400" />}
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="text-sm font-bold font-mono truncate">{call.phone_number}</p>
                                <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                                  <span className="text-xs text-muted-foreground">{formatRelative(call.created_at)}</span>
                                  {call.caller_id && <span className="text-[10px] text-muted-foreground/60 font-mono">→ {call.caller_id}</span>}
                                  {call.voice_effect !== 'none' && (
                                    <span className="text-[10px] font-bold flex items-center gap-0.5"
                                      style={{ color: VOICE_EFFECTS.find(v => v.id === call.voice_effect)?.color }}>
                                      <Wand2 className="h-2.5 w-2.5" />
                                      {VOICE_EFFECTS.find(v => v.id === call.voice_effect)?.label}
                                    </span>
                                  )}
                                </div>
                              </div>
                              <div className="text-right flex-shrink-0">
                                <p className="text-xs font-mono font-bold text-muted-foreground">{formatDuration(call.duration_seconds)}</p>
                                {call.otp_captured && <p className="text-[10px] font-black text-primary mt-0.5">{call.otp_captured}</p>}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </>
              )}
          </div>
        </main>
      </SidebarLayout>
    </div>
  )
}
