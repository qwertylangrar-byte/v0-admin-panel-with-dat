'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { SidebarLayout } from '@/components/app-sidebar'
import { refreshSession } from '@/lib/auth-store'
import { AuthUser } from '@/lib/server-auth'
import { cn } from '@/lib/utils'
import {
  Phone, PhoneOff, PhoneCall, PhoneMissed, Mic, MicOff, Volume2, VolumeX,
  ArrowLeft, Delete, Wand2, History, Loader2, Shield,
  Radio, User, ChevronDown, Check, Zap, Signal, Wifi, Lock,
  RotateCcw, Clock,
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
function AudioWave({ active }: { active: boolean }) {
  const bars = 20
  return (
    <div className="flex items-center justify-center gap-[3px] h-10">
      {Array.from({ length: bars }).map((_, i) => (
        <div
          key={i}
          className="rounded-full transition-all"
          style={{
            width: 3,
            background: active ? '#2dd4a0' : '#333',
            height: active ? `${8 + Math.sin(i * 0.8) * 10 + Math.random() * 12}px` : '4px',
            animation: active ? `wave ${0.6 + (i % 5) * 0.1}s ease-in-out infinite alternate` : 'none',
            animationDelay: `${i * 0.05}s`,
          }}
        />
      ))}
      <style>{`
        @keyframes wave {
          from { transform: scaleY(0.4); }
          to   { transform: scaleY(1.8); }
        }
      `}</style>
    </div>
  )
}

/* ── Signal bars like iOS ── */
function SignalBars({ strength = 4 }: { strength?: number }) {
  return (
    <div className="flex items-end gap-[2px]">
      {[1,2,3,4].map(b => (
        <div key={b} className="rounded-sm" style={{
          width: 3,
          height: 4 + b * 2,
          background: b <= strength ? '#2dd4a0' : '#ffffff20',
        }} />
      ))}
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
  const [user, setUser]                       = useState<AuthUser | null>(null)
  const [localNumber, setLocalNumber]         = useState('')
  const [country, setCountry]                 = useState(COUNTRIES[0])
  const [countryOpen, setCountryOpen]         = useState(false)
  const [countrySearch, setCountrySearch]     = useState('')
  const [callerId, setCallerId]               = useState('')
  const [callerIdCountry, setCallerIdCountry] = useState(COUNTRIES[0])
  const [callerIdOpen, setCallerIdOpen]       = useState(false)
  const [callerIdLocal, setCallerIdLocal]     = useState('')
  const [voiceEffect, setVoiceEffect]         = useState('none')
  const [callStatus, setCallStatus]           = useState<CallStatus>('idle')
  const [duration, setDuration]               = useState(0)
  const [muted, setMuted]                     = useState(false)
  const [speakerOn, setSpeakerOn]             = useState(true)
  const [history, setHistory]                 = useState<CallRecord[]>([])
  const [histLoading, setHistLoading]         = useState(true)
  const [activeTab, setActiveTab]             = useState<'dialer' | 'history'>('dialer')
  const [activeField, setActiveField]         = useState<'number' | 'callerid'>('number')
  const [routingStep, setRoutingStep]         = useState(0)
  const [mounted, setMounted]                 = useState(false)
  const [waveKey, setWaveKey]                 = useState(0)

  const timerRef      = useRef<ReturnType<typeof setInterval> | null>(null)
  const routingRef    = useRef<ReturnType<typeof setInterval> | null>(null)
  const startRef      = useRef(0)
  const dropdownRef   = useRef<HTMLDivElement>(null)
  const numberInputRef  = useRef<HTMLInputElement>(null)
  const callerIdInputRef = useRef<HTMLInputElement>(null)

  const fullPhone    = `${country.dial}${localNumber}`
  const fullCallerId = callerIdLocal ? `${callerIdCountry.dial}${callerIdLocal}` : ''

  useEffect(() => {
    refreshSession().then(s => {
      if (!s || !s.hasSubscription) { router.push('/dashboard'); return }
      setUser(s)
    })
    setTimeout(() => setMounted(true), 80)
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
    const handler = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setCountryOpen(false); setCallerIdOpen(false)
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  useEffect(() => {
    if (callStatus === 'active') {
      startRef.current = Date.now()
      timerRef.current = setInterval(() => {
        setDuration(Math.floor((Date.now() - startRef.current) / 1000))
        setWaveKey(k => k + 1)
      }, 1000)
    } else {
      if (timerRef.current) { clearInterval(timerRef.current); timerRef.current = null }
    }
    return () => { if (timerRef.current) clearInterval(timerRef.current) }
  }, [callStatus])

  const pressKey = (k: string) => {
    if (activeField === 'callerid') setCallerIdLocal(p => p.length < 14 ? p + k : p)
    else setLocalNumber(p => p.length < 14 ? p + k : p)
  }

  const deleteLast = () => {
    if (activeField === 'callerid') setCallerIdLocal(p => p.slice(0, -1))
    else setLocalNumber(p => p.slice(0, -1))
  }

  const handleCall = async () => {
    if (!localNumber.trim()) return
    setCallStatus('routing'); setDuration(0); setRoutingStep(0)
    let step = 0
    routingRef.current = setInterval(() => {
      step++
      setRoutingStep(step)
      if (step >= ROUTING_STEPS.length - 1) {
        clearInterval(routingRef.current!)
        setTimeout(() => setCallStatus('dialing'), 400)
      }
    }, 600)
    await new Promise(r => setTimeout(r, ROUTING_STEPS.length * 600 + 400 + 800 + Math.random() * 600))
    setCallStatus('active')
  }

  const handleHangup = async () => {
    const dur = duration
    if (routingRef.current) clearInterval(routingRef.current)
    setCallStatus('ended')
    setTimeout(() => { setCallStatus('idle'); setDuration(0) }, 2000)
    try {
      await fetch('/api/calls', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ phone_number: fullPhone, caller_id: fullCallerId || null, voice_effect: voiceEffect, duration_seconds: dur, status: 'completed' }),
      })
      await loadHistory()
    } catch {}
  }

  const filteredCountries = COUNTRIES.filter(c =>
    c.name.toLowerCase().includes(countrySearch.toLowerCase()) ||
    c.dial.includes(countrySearch) || c.code.toLowerCase().includes(countrySearch.toLowerCase())
  )

  const selectedVoice = VOICE_EFFECTS.find(v => v.id === voiceEffect)!
  const isInCall = callStatus === 'active' || callStatus === 'dialing' || callStatus === 'routing'

  if (!user) return (
    <div className="min-h-screen bg-background flex items-center justify-center">
      <Loader2 className="h-5 w-5 animate-spin text-primary" />
    </div>
  )

  return (
    <div className="min-h-screen bg-background font-sans">
      {/* Subtle grid bg */}
      <div className="fixed inset-0 pointer-events-none opacity-[0.025]"
        style={{ backgroundImage: 'linear-gradient(oklch(1 0 0) 1px, transparent 1px), linear-gradient(90deg, oklch(1 0 0) 1px, transparent 1px)', backgroundSize: '40px 40px' }} />
      <div className="fixed top-0 right-0 w-[500px] h-[500px] pointer-events-none" style={{ background: 'radial-gradient(circle at top right, oklch(0.72 0.17 158 / 0.04) 0%, transparent 60%)' }} />

      <SidebarLayout user={user}>
        <main className={cn(
          'relative z-10 max-w-5xl mx-auto px-4 sm:px-6 py-6 lg:py-10 pb-28 lg:pb-12 transition-all duration-700',
          mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-5'
        )}>

          {/* ── Header ── */}
          <div className="flex items-center gap-4 mb-8">
            <button onClick={() => router.push('/dashboard')}
              className="w-9 h-9 rounded-xl flex items-center justify-center text-muted-foreground hover:text-foreground transition-all hover:bg-white/5"
              style={{ border: '1px solid oklch(0.22 0.007 240 / 0.50)' }}>
              <ArrowLeft className="h-4 w-4" />
            </button>
            <div className="flex-1">
              <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Voice Call</p>
              <h1 className="text-2xl font-black tracking-tight leading-none">Phone Spoofer</h1>
            </div>
            {/* Status bar */}
            <div className="hidden sm:flex items-center gap-3 px-4 py-2 rounded-xl" style={{ background: 'oklch(0.10 0.005 240)', border: '1px solid oklch(0.20 0.007 240 / 0.50)' }}>
              <SignalBars strength={4} />
              <div className="flex items-center gap-1">
                <Wifi className="h-3 w-3 text-primary" />
                <span className="text-[10px] font-bold text-primary">VPN</span>
              </div>
              <Lock className="h-3 w-3 text-muted-foreground" />
              <span className="text-[10px] font-mono text-muted-foreground">E2EE</span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-5">

            {/* ── LEFT: Main dialer / call screen ── */}
            <div className="flex flex-col gap-4">

              {/* ── ACTIVE CALL SCREEN ── */}
              {isInCall && (
                <div className="rounded-2xl overflow-hidden" style={{ background: 'oklch(0.07 0.004 240)', border: '1px solid oklch(0.22 0.007 240 / 0.60)' }}>

                  {/* Progress bar */}
                  <div className="h-0.5 relative overflow-hidden">
                    <div className="absolute inset-0" style={{ background: 'oklch(0.18 0.006 240)' }} />
                    <div className="absolute inset-y-0 left-0 transition-all duration-500"
                      style={{
                        width: callStatus === 'routing' ? `${((routingStep + 1) / ROUTING_STEPS.length) * 80}%` : callStatus === 'dialing' ? '90%' : '100%',
                        background: callStatus === 'active' ? 'linear-gradient(90deg, oklch(0.72 0.17 158), oklch(0.68 0.18 248))' : 'oklch(0.72 0.17 60)',
                      }} />
                  </div>

                  <div className="p-8 flex flex-col items-center gap-6">

                    {/* Avatar */}
                    <div className="relative">
                      <div className="w-28 h-28 rounded-full flex items-center justify-center text-4xl font-black"
                        style={{ background: 'oklch(0.72 0.17 158 / 0.06)', border: '2px solid oklch(0.72 0.17 158 / 0.20)' }}>
                        {country.flag}
                      </div>
                      {callStatus === 'active' && (
                        <>
                          <span className="absolute inset-[-4px] rounded-full animate-ping opacity-10" style={{ background: 'oklch(0.72 0.17 158)' }} />
                          <span className="absolute inset-[-12px] rounded-full animate-ping opacity-5" style={{ background: 'oklch(0.72 0.17 158)', animationDelay: '0.5s' }} />
                        </>
                      )}
                      <span className={cn(
                        'absolute -bottom-1 -right-1 w-7 h-7 rounded-full border-2 border-background flex items-center justify-center',
                        callStatus === 'active' ? 'bg-emerald-500' : 'bg-amber-500'
                      )}>
                        <Phone className="h-3.5 w-3.5 text-white" />
                      </span>
                    </div>

                    {/* Number + status */}
                    <div className="text-center space-y-2 w-full">
                      <p className="text-3xl font-black tracking-widest font-mono">{fullPhone}</p>
                      {fullCallerId && (
                        <div className="flex items-center justify-center gap-1.5">
                          <span className="text-[10px] text-muted-foreground uppercase tracking-widest">Spoofed as</span>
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
                    <AudioWave active={callStatus === 'active' && !muted} />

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
                  <div className="flex gap-1 p-1 rounded-xl" style={{ background: 'oklch(0.115 0.005 240)', border: '1px solid oklch(0.20 0.007 240 / 0.50)' }}>
                    {[
                      { id: 'dialer',  label: 'Dialer',  Icon: PhoneCall },
                      { id: 'history', label: 'History', Icon: Clock },
                    ].map(tab => (
                      <button key={tab.id} onClick={() => setActiveTab(tab.id as 'dialer' | 'history')}
                        className={cn('flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-semibold transition-all', activeTab === tab.id ? 'text-foreground' : 'text-muted-foreground hover:text-foreground/70')}
                        style={activeTab === tab.id ? { background: 'oklch(0.18 0.006 240)', boxShadow: '0 1px 4px oklch(0 0 0 / 0.30)' } : {}}>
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
                    <div className="rounded-2xl overflow-hidden" style={{ background: 'oklch(0.09 0.005 240)', border: '1px solid oklch(0.22 0.007 240 / 0.60)' }}>
                      <div className="p-5 flex flex-col gap-4" ref={dropdownRef}>

                        {/* Field selector */}
                        <div className="flex gap-1 p-0.5 rounded-lg" style={{ background: 'oklch(0.12 0.005 240)', border: '1px solid oklch(0.22 0.007 240 / 0.35)' }}>
                          <button onClick={() => { setActiveField('number'); numberInputRef.current?.focus() }}
                            className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-md text-[10px] font-black uppercase tracking-widest transition-all"
                            style={activeField === 'number' ? { background: 'oklch(0.72 0.17 158)', color: '#000' } : { color: '#666' }}>
                            <Phone className="h-3 w-3" /> Target Number
                          </button>
                          <button onClick={() => { setActiveField('callerid'); callerIdInputRef.current?.focus() }}
                            className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-md text-[10px] font-black uppercase tracking-widest transition-all"
                            style={activeField === 'callerid' ? { background: 'oklch(0.55 0.20 265)', color: '#fff' } : { color: '#666' }}>
                            <Shield className="h-3 w-3" /> Caller ID Spoof
                          </button>
                        </div>

                        {/* ── Number display ── */}
                        <div className="relative flex items-center gap-2 min-h-[68px] px-4 rounded-xl transition-all duration-200"
                          style={{ background: 'oklch(0.07 0.004 240)', border: `1px solid ${activeField === 'number' ? 'oklch(0.72 0.17 158 / 0.45)' : 'oklch(0.18 0.006 240)'}` }}>
                          {/* Country picker for number */}
                          <div className="relative flex-shrink-0">
                            <button onClick={() => { setCountryOpen(o => !o); setCountrySearch(''); setCallerIdOpen(false) }}
                              onFocus={() => setActiveField('number')}
                              className="flex items-center gap-1.5 h-10 px-3 rounded-lg font-bold transition-all hover:bg-white/5"
                              style={{ border: '1px solid oklch(0.22 0.007 240 / 0.50)' }}>
                              <span className="text-xl leading-none">{country.flag}</span>
                              <span className="font-mono text-muted-foreground text-xs">{country.dial}</span>
                              <ChevronDown className={cn('h-3 w-3 text-muted-foreground transition-transform', countryOpen && 'rotate-180')} />
                            </button>
                            {countryOpen && (
                              <div className="absolute top-full left-0 mt-1.5 w-72 rounded-xl overflow-hidden z-50 shadow-2xl" style={{ background: 'oklch(0.11 0.005 240)', border: '1px solid oklch(0.25 0.007 240 / 0.60)' }}>
                                <div className="p-2 border-b" style={{ borderColor: 'oklch(0.20 0.006 240)' }}>
                                  <input autoFocus type="text" placeholder="Search country or code..."
                                    value={countrySearch} onChange={e => setCountrySearch(e.target.value)}
                                    className="w-full px-3 py-2 rounded-lg text-xs text-foreground placeholder:text-muted-foreground/40 outline-none"
                                    style={{ background: 'oklch(0.08 0.004 240)', border: '1px solid oklch(0.20 0.006 240)' }} />
                                </div>
                                <div className="max-h-52 overflow-y-auto">
                                  {filteredCountries.map(c => (
                                    <button key={c.code} onClick={() => { setCountry(c); setCountryOpen(false) }}
                                      className="w-full flex items-center gap-3 px-3 py-2.5 text-left hover:bg-white/5 transition-colors">
                                      <span className="text-lg leading-none">{c.flag}</span>
                                      <span className="flex-1 text-xs font-medium truncate">{c.name}</span>
                                      <span className="text-xs font-mono text-muted-foreground">{c.dial}</span>
                                      {c.code === country.code && <Check className="h-3 w-3 text-primary" />}
                                    </button>
                                  ))}
                                  {filteredCountries.length === 0 && <p className="text-xs text-muted-foreground text-center py-4">No results</p>}
                                </div>
                              </div>
                            )}
                          </div>
                          <input ref={numberInputRef} type="tel" inputMode="numeric" placeholder="— — —"
                            value={localNumber}
                            onChange={e => setLocalNumber(e.target.value.replace(/[^\d*#+]/g, '').slice(0, 14))}
                            onFocus={() => setActiveField('number')}
                            className="flex-1 text-2xl font-black tracking-widest font-mono text-center bg-transparent outline-none placeholder:text-muted-foreground/20 min-w-0" />
                          {(activeField === 'number' ? localNumber : callerIdLocal) && (
                            <button onClick={deleteLast}
                              className="flex-shrink-0 w-9 h-9 rounded-lg flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-white/5 transition-all">
                              <Delete className="h-4 w-4" />
                            </button>
                          )}
                        </div>

                        {/* ── Caller ID display (when callerid active) ── */}
                        <div className={cn('flex items-center gap-2 px-4 py-3 rounded-xl transition-all duration-200', activeField === 'callerid' ? 'opacity-100' : 'opacity-50')}
                          style={{ background: 'oklch(0.07 0.004 240)', border: `1px solid ${activeField === 'callerid' ? 'oklch(0.55 0.20 265 / 0.45)' : 'oklch(0.18 0.006 240)'}` }}>
                          {/* Country for caller ID */}
                          <div className="relative flex-shrink-0">
                            <button onClick={() => { setCallerIdOpen(o => !o); setCountryOpen(false) }}
                              onFocus={() => setActiveField('callerid')}
                              className="flex items-center gap-1.5 h-9 px-2.5 rounded-lg font-bold transition-all hover:bg-white/5"
                              style={{ border: '1px solid oklch(0.22 0.007 240 / 0.50)' }}>
                              <span className="text-base leading-none">{callerIdCountry.flag}</span>
                              <span className="font-mono text-muted-foreground text-xs">{callerIdCountry.dial}</span>
                              <ChevronDown className={cn('h-3 w-3 text-muted-foreground transition-transform', callerIdOpen && 'rotate-180')} />
                            </button>
                            {callerIdOpen && (
                              <div className="absolute top-full left-0 mt-1.5 w-64 rounded-xl overflow-hidden z-50 shadow-2xl" style={{ background: 'oklch(0.11 0.005 240)', border: '1px solid oklch(0.25 0.007 240 / 0.60)' }}>
                                <div className="max-h-44 overflow-y-auto">
                                  {COUNTRIES.map(c => (
                                    <button key={c.code} onClick={() => { setCallerIdCountry(c); setCallerIdOpen(false) }}
                                      className="w-full flex items-center gap-2.5 px-3 py-2.5 text-left hover:bg-white/5 transition-colors">
                                      <span className="text-base leading-none">{c.flag}</span>
                                      <span className="flex-1 text-xs font-medium truncate">{c.name}</span>
                                      <span className="text-xs font-mono text-muted-foreground">{c.dial}</span>
                                      {c.code === callerIdCountry.code && <Check className="h-3 w-3 text-primary" />}
                                    </button>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>
                          <input ref={callerIdInputRef} type="tel" inputMode="numeric" placeholder="Spoof number (optional)"
                            value={callerIdLocal}
                            onChange={e => setCallerIdLocal(e.target.value.replace(/[^\d*#+]/g, '').slice(0, 14))}
                            onFocus={() => setActiveField('callerid')}
                            className="flex-1 text-base font-bold font-mono bg-transparent outline-none placeholder:text-muted-foreground/30 min-w-0" />
                        </div>

                        {/* ── Dial pad ── */}
                        <div className="grid grid-cols-3 gap-2">
                          {DIAL_KEYS.flat().map(({ key, sub }) => (
                            <button key={key} onClick={() => pressKey(key)}
                              className="h-16 rounded-2xl flex flex-col items-center justify-center gap-0.5 transition-all active:scale-95 select-none"
                              style={{
                                background: 'oklch(0.13 0.005 240)',
                                border: '1px solid oklch(0.22 0.007 240 / 0.40)',
                              }}
                              onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.background = 'oklch(0.17 0.006 240)' }}
                              onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.background = 'oklch(0.13 0.005 240)' }}
                              onMouseDown={e => { (e.currentTarget as HTMLButtonElement).style.background = activeField === 'number' ? 'oklch(0.72 0.17 158 / 0.12)' : 'oklch(0.55 0.20 265 / 0.12)' }}
                              onMouseUp={e => { (e.currentTarget as HTMLButtonElement).style.background = 'oklch(0.17 0.006 240)' }}
                            >
                              <span className="text-xl font-black text-foreground leading-none">{key}</span>
                              {sub && <span className="text-[8px] font-bold text-muted-foreground/40 tracking-[0.15em]">{sub}</span>}
                            </button>
                          ))}
                        </div>

                        {/* ── Call button ── */}
                        <button onClick={handleCall} disabled={!localNumber.trim()}
                          className="w-full h-16 rounded-2xl flex items-center justify-center gap-3 text-base font-black transition-all disabled:opacity-30 disabled:cursor-not-allowed active:scale-[0.98]"
                          style={{
                            background: localNumber.trim() ? 'oklch(0.72 0.17 158)' : 'oklch(0.16 0.006 240)',
                            color: localNumber.trim() ? '#000' : '#555',
                            boxShadow: localNumber.trim() ? '0 0 40px oklch(0.72 0.17 158 / 0.25), 0 4px 16px oklch(0.72 0.17 158 / 0.20)' : 'none',
                          }}>
                          <Phone className="h-5 w-5" />
                          {localNumber ? `Call ${country.flag} ${country.dial}${localNumber}` : 'Enter a number'}
                        </button>

                      </div>
                    </div>
                  )}

                  {/* ── HISTORY TAB ── */}
                  {activeTab === 'history' && (
                    <div className="rounded-2xl overflow-hidden" style={{ background: 'oklch(0.09 0.005 240)', border: '1px solid oklch(0.22 0.007 240 / 0.60)' }}>
                      <div className="flex items-center justify-between px-5 py-4 border-b" style={{ borderColor: 'oklch(0.20 0.006 240)' }}>
                        <p className="text-sm font-black">Call History</p>
                        <button onClick={loadHistory} className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors font-semibold">
                          <RotateCcw className="h-3 w-3" /> Refresh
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

            {/* ── RIGHT COLUMN ── */}
            <div className="flex flex-col gap-4">

              {/* Voice Changer */}
              <div className="rounded-2xl overflow-hidden" style={{ background: 'oklch(0.09 0.005 240)', border: '1px solid oklch(0.22 0.007 240 / 0.60)' }}>
                <div className="px-5 py-4 border-b flex items-center gap-2.5" style={{ borderColor: 'oklch(0.20 0.006 240)' }}>
                  <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: 'oklch(0.72 0.17 158 / 0.10)', border: '1px solid oklch(0.72 0.17 158 / 0.20)' }}>
                    <Wand2 className="h-3.5 w-3.5 text-primary" />
                  </div>
                  <p className="text-sm font-black">Voice Changer</p>
                  {voiceEffect !== 'none' && (
                    <span className="ml-auto flex items-center gap-1 text-[10px] font-black px-2 py-0.5 rounded-full"
                      style={{ background: `${selectedVoice.color}14`, color: selectedVoice.color, border: `1px solid ${selectedVoice.color}28` }}>
                      <span className="w-1 h-1 rounded-full animate-pulse" style={{ background: selectedVoice.color }} />
                      Active
                    </span>
                  )}
                </div>
                <div className="p-3 grid grid-cols-2 gap-2">
                  {VOICE_EFFECTS.map(v => {
                    const Icon = v.icon
                    const active = voiceEffect === v.id
                    return (
                      <button key={v.id} onClick={() => setVoiceEffect(v.id)}
                        className="flex flex-col items-start gap-2 p-3.5 rounded-xl border text-left transition-all active:scale-95 hover:opacity-90"
                        style={active
                          ? { background: `${v.color}0e`, borderColor: `${v.color}30`, color: v.color }
                          : { background: 'oklch(0.12 0.005 240)', borderColor: 'oklch(0.22 0.007 240 / 0.40)', color: '#555' }}>
                        <div className="flex items-center gap-2 w-full">
                          <Icon className="h-3.5 w-3.5 flex-shrink-0" />
                          <span className="text-xs font-black flex-1">{v.label}</span>
                          {active && <span className="w-1.5 h-1.5 rounded-full animate-pulse flex-shrink-0" style={{ background: v.color }} />}
                        </div>
                        <p className="text-[10px] leading-none" style={{ color: active ? `${v.color}aa` : '#444' }}>{v.desc}</p>
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* Security info */}
              <div className="rounded-2xl p-4 space-y-3" style={{ background: 'oklch(0.09 0.005 240)', border: '1px solid oklch(0.22 0.007 240 / 0.60)' }}>
                <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest flex items-center gap-1.5">
                  <Shield className="h-3 w-3 text-primary" /> Security
                </p>
                {[
                  { label: 'End-to-End Encrypted', ok: true },
                  { label: 'VPN Tunnel Active', ok: true },
                  { label: 'Caller ID Masked', ok: !!fullCallerId },
                  { label: `Voice: ${selectedVoice.label}`, ok: voiceEffect !== 'none' },
                ].map(item => (
                  <div key={item.label} className="flex items-center gap-2">
                    <div className={cn('w-1.5 h-1.5 rounded-full flex-shrink-0', item.ok ? 'bg-emerald-400' : 'bg-muted-foreground/30')} />
                    <span className={cn('text-xs font-medium', item.ok ? 'text-foreground' : 'text-muted-foreground/40')}>{item.label}</span>
                  </div>
                ))}
              </div>

              {/* Recent calls mini */}
              {history.length > 0 && (
                <div className="rounded-2xl overflow-hidden" style={{ background: 'oklch(0.09 0.005 240)', border: '1px solid oklch(0.22 0.007 240 / 0.60)' }}>
                  <div className="px-4 py-3 border-b flex items-center justify-between" style={{ borderColor: 'oklch(0.20 0.006 240)' }}>
                    <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">Recent</p>
                    <button onClick={() => setActiveTab('history')} className="text-[10px] text-primary hover:underline font-bold">See all</button>
                  </div>
                  <div className="divide-y" style={{ borderColor: 'oklch(0.18 0.006 240)' }}>
                    {history.slice(0, 3).map(call => (
                      <button key={call.id} onClick={() => {
                        const parts = call.phone_number.match(/^(\+\d+)(\d+)$/)
                        if (parts) {
                          const found = COUNTRIES.find(c => c.dial === parts[1])
                          if (found) { setCountry(found); setLocalNumber(parts[2]) }
                        }
                        setActiveField('number'); numberInputRef.current?.focus()
                      }}
                        className="w-full flex items-center gap-3 px-4 py-3 hover:bg-white/[0.02] transition-colors text-left">
                        <div className="w-7 h-7 rounded-lg bg-muted/10 flex items-center justify-center flex-shrink-0">
                          <Phone className="h-3 w-3 text-muted-foreground" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-bold font-mono truncate">{call.phone_number}</p>
                          <p className="text-[10px] text-muted-foreground">{formatRelative(call.created_at)}</p>
                        </div>
                        <RotateCcw className="h-3 w-3 text-muted-foreground/40 flex-shrink-0" />
                      </button>
                    ))}
                  </div>
                </div>
              )}

            </div>
          </div>
        </main>
      </SidebarLayout>
    </div>
  )
}
