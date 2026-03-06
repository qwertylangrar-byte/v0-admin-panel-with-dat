'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { SidebarLayout } from '@/components/app-sidebar'
import { refreshSession } from '@/lib/auth-store'
import { AuthUser } from '@/lib/server-auth'
import { cn } from '@/lib/utils'
import {
  Phone, PhoneOff, PhoneCall, Mic, MicOff, Volume2, VolumeX,
  ArrowLeft, Delete, Wand2, History, Loader2, Shield,
  Radio, User, ChevronDown, Check, Zap,
} from 'lucide-react'

/* ── Countries ─────────────────────────────────────────────────────── */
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

/* ── Voice effects ───────────────────────────────────────────────── */
const VOICE_EFFECTS = [
  { id: 'none',    label: 'Original',   icon: User,    color: '#a3a3a3', desc: 'Your real voice' },
  { id: 'deep',    label: 'Deep',       icon: Volume2, color: '#818cf8', desc: 'Lower, deeper tone' },
  { id: 'high',    label: 'High Pitch', icon: Zap,     color: '#f59e0b', desc: 'Higher, lighter' },
  { id: 'robot',   label: 'Robot',      icon: Radio,   color: '#22d3ee', desc: 'Robotic modulation' },
  { id: 'echo',    label: 'Echo',       icon: Wand2,   color: '#a78bfa', desc: 'Echo reverb' },
  { id: 'whisper', label: 'Whisper',    icon: MicOff,  color: '#34d399', desc: 'Soft whisper' },
]

type CallStatus = 'idle' | 'dialing' | 'active' | 'ended'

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

const DIAL_KEYS = [
  [{ key: '1', sub: '' },   { key: '2', sub: 'ABC' }, { key: '3', sub: 'DEF'  }],
  [{ key: '4', sub: 'GHI' },{ key: '5', sub: 'JKL' }, { key: '6', sub: 'MNO'  }],
  [{ key: '7', sub: 'PQRS'},{ key: '8', sub: 'TUV' }, { key: '9', sub: 'WXYZ' }],
  [{ key: '*', sub: '' },   { key: '0', sub: '+' },   { key: '#', sub: ''     }],
]

function formatDuration(sec: number) {
  const m = Math.floor(sec / 60).toString().padStart(2, '0')
  const s = (sec % 60).toString().padStart(2, '0')
  return `${m}:${s}`
}

function formatRelative(iso: string) {
  const d = new Date(iso)
  return d.toLocaleString('en-GB', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })
}

export default function CallPage() {
  const router = useRouter()
  const [user, setUser]               = useState<AuthUser | null>(null)
  const [localNumber, setLocalNumber] = useState('')
  const [country, setCountry]         = useState(COUNTRIES[0])
  const [countryOpen, setCountryOpen] = useState(false)
  const [countrySearch, setCountrySearch] = useState('')
  const [callerId, setCallerId]       = useState('')
  const [callerIdCountry, setCallerIdCountry] = useState(COUNTRIES[0])
  const [callerIdOpen, setCallerIdOpen] = useState(false)
  const [callerIdLocal, setCallerIdLocal] = useState('')
  const [voiceEffect, setVoiceEffect] = useState('none')
  const [callStatus, setCallStatus]   = useState<CallStatus>('idle')
  const [duration, setDuration]       = useState(0)
  const [muted, setMuted]             = useState(false)
  const [speakerOn, setSpeakerOn]     = useState(true)
  const [history, setHistory]         = useState<CallRecord[]>([])
  const [histLoading, setHistLoading] = useState(true)
  const [activeTab, setActiveTab]     = useState<'dialer' | 'history'>('dialer')
  const [activeField, setActiveField] = useState<'number' | 'callerid'>('number')
  const [mounted, setMounted]         = useState(false)
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const startRef = useRef(0)
  const countryRef = useRef<HTMLDivElement>(null)
  const numberInputRef = useRef<HTMLInputElement>(null)
  const callerIdInputRef = useRef<HTMLInputElement>(null)

  const fullPhone   = `${country.dial}${localNumber}`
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

  /* Close dropdown on outside click */
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (countryRef.current && !countryRef.current.contains(e.target as Node)) {
        setCountryOpen(false)
        setCallerIdOpen(false)
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  useEffect(() => {
    if (callStatus === 'active') {
      startRef.current = Date.now()
      timerRef.current = setInterval(() => setDuration(Math.floor((Date.now() - startRef.current) / 1000)), 1000)
    } else {
      if (timerRef.current) { clearInterval(timerRef.current); timerRef.current = null }
    }
    return () => { if (timerRef.current) clearInterval(timerRef.current) }
  }, [callStatus])

  const pressKey = (k: string) => {
    if (activeField === 'callerid') {
      setCallerIdLocal(p => p.length < 14 ? p + k : p)
    } else {
      setLocalNumber(p => p.length < 14 ? p + k : p)
    }
  }
  const deleteLast = () => {
    if (activeField === 'callerid') {
      setCallerIdLocal(p => p.slice(0, -1))
    } else {
      setLocalNumber(p => p.slice(0, -1))
    }
  }

  const handleCall = async () => {
    if (!localNumber.trim()) return
    setCallStatus('dialing'); setDuration(0)
    await new Promise(r => setTimeout(r, 1500 + Math.random() * 1500))
    setCallStatus('active')
  }

  const handleHangup = async () => {
    const dur = duration
    setCallStatus('ended')
    setTimeout(() => { setCallStatus('idle'); setDuration(0) }, 2500)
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
    c.dial.includes(countrySearch) ||
    c.code.toLowerCase().includes(countrySearch.toLowerCase())
  )

  const selectedVoice = VOICE_EFFECTS.find(v => v.id === voiceEffect)!
  const isInCall = callStatus === 'active' || callStatus === 'dialing'

  if (!user) return (
    <div className="min-h-screen bg-background flex items-center justify-center">
      <Loader2 className="h-6 w-6 animate-spin text-primary" />
    </div>
  )

  return (
    <div className="min-h-screen bg-background font-sans">
      <div className="fixed inset-0 pointer-events-none" style={{ backgroundImage: 'radial-gradient(circle, oklch(0.55 0 0 / 0.10) 1px, transparent 1px)', backgroundSize: '28px 28px' }} />
      <div className="fixed top-[-200px] right-[-100px] w-[600px] h-[600px] rounded-full bg-primary/4 blur-[160px] pointer-events-none" />

      <SidebarLayout user={user}>
        <main className={cn(
          'relative z-10 max-w-5xl mx-auto px-4 sm:px-6 py-6 lg:py-10 pb-28 lg:pb-12 transition-all duration-700',
          mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
        )}>

          {/* Header */}
          <div className="flex items-center gap-3 mb-8">
            <button onClick={() => router.push('/dashboard')} className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors group">
              <ArrowLeft className="h-4 w-4 group-hover:-translate-x-0.5 transition-transform" />
              Back
            </button>
            <div className="w-px h-4 bg-border" />
            <div>
              <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Dashboard</p>
              <h1 className="text-xl font-extrabold tracking-tight leading-none flex items-center gap-2">
                Voice Call
                <span className="px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-widest" style={{ background: 'oklch(0.72 0.17 158 / 0.12)', color: 'oklch(0.72 0.17 158)', border: '1px solid oklch(0.72 0.17 158 / 0.25)' }}>
                  Live
                </span>
              </h1>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-[1fr_340px] gap-5">

            {/* ── LEFT ── */}
            <div className="flex flex-col gap-4">

              {/* Active call screen */}
              {isInCall && (
                <div className="rounded-2xl overflow-hidden" style={{ background: 'oklch(0.08 0.005 240)', border: '1px solid oklch(0.22 0.007 240 / 0.7)' }}>
                  <div className="h-0.5" style={{ background: callStatus === 'active' ? 'linear-gradient(90deg, oklch(0.72 0.17 158), oklch(0.68 0.18 248))' : 'oklch(0.72 0.17 60)', animation: 'pulse 1.5s infinite' }} />
                  <div className="p-8 flex flex-col items-center text-center gap-6">
                    <div className="relative">
                      <div className="w-24 h-24 rounded-full flex items-center justify-center text-3xl font-black text-primary" style={{ background: 'oklch(0.72 0.17 158 / 0.08)', border: '2px solid oklch(0.72 0.17 158 / 0.25)' }}>
                        {country.flag}
                      </div>
                      {callStatus === 'active' && (
                        <>
                          <span className="absolute inset-0 rounded-full animate-ping opacity-15" style={{ background: 'oklch(0.72 0.17 158)' }} />
                          <span className="absolute inset-[-8px] rounded-full animate-ping opacity-8 animation-delay-300" style={{ background: 'oklch(0.72 0.17 158)' }} />
                        </>
                      )}
                      <span className={cn('absolute -bottom-1 -right-1 w-6 h-6 rounded-full border-2 border-background flex items-center justify-center', callStatus === 'active' ? 'bg-emerald-500' : 'bg-amber-500')}>
                        <Phone className="h-3 w-3 text-white" />
                      </span>
                    </div>
                    <div className="space-y-2">
                      <p className="text-2xl font-black tracking-widest font-mono">{fullPhone}</p>
                      {fullCallerId && <p className="text-xs text-muted-foreground">Caller ID: <span className="font-mono text-foreground">{fullCallerId}</span></p>}
                      <div className="flex items-center justify-center gap-2">
                        {callStatus === 'dialing'
                          ? <><Loader2 className="h-3.5 w-3.5 animate-spin text-amber-400" /><span className="text-sm font-semibold text-amber-400">Connecting...</span></>
                          : <><span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" /><span className="text-xl font-black font-mono tabular-nums text-emerald-400">{formatDuration(duration)}</span></>
                        }
                      </div>
                      {voiceEffect !== 'none' && (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold" style={{ background: `${selectedVoice.color}18`, color: selectedVoice.color, border: `1px solid ${selectedVoice.color}30` }}>
                          <Wand2 className="h-2.5 w-2.5" />
                          {selectedVoice.label} voice active
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-5">
                      <button onClick={() => setMuted(m => !m)} className={cn('w-14 h-14 rounded-2xl flex flex-col items-center justify-center gap-1 border transition-all', muted ? 'border-amber-500/30 text-amber-400' : 'border-border text-muted-foreground hover:text-foreground')} style={{ background: muted ? 'oklch(0.65 0.22 60 / 0.10)' : 'oklch(0.13 0.005 240)' }}>
                        {muted ? <MicOff className="h-5 w-5" /> : <Mic className="h-5 w-5" />}
                        <span className="text-[9px] font-bold">{muted ? 'Unmute' : 'Mute'}</span>
                      </button>
                      <button onClick={handleHangup} className="w-20 h-20 rounded-full flex items-center justify-center transition-all hover:scale-105 active:scale-95" style={{ background: 'oklch(0.52 0.22 25)', boxShadow: '0 0 40px oklch(0.52 0.22 25 / 0.50)' }}>
                        <PhoneOff className="h-7 w-7 text-white" />
                      </button>
                      <button onClick={() => setSpeakerOn(s => !s)} className={cn('w-14 h-14 rounded-2xl flex flex-col items-center justify-center gap-1 border transition-all', speakerOn ? 'border-primary/30 text-primary' : 'border-border text-muted-foreground hover:text-foreground')} style={{ background: speakerOn ? 'oklch(0.72 0.17 158 / 0.08)' : 'oklch(0.13 0.005 240)' }}>
                        {speakerOn ? <Volume2 className="h-5 w-5" /> : <VolumeX className="h-5 w-5" />}
                        <span className="text-[9px] font-bold">Speaker</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Call ended */}
              {callStatus === 'ended' && (
                <div className="rounded-2xl border p-8 text-center" style={{ background: 'oklch(0.09 0.005 240)', borderColor: 'oklch(0.22 0.007 240 / 0.7)' }}>
                  <div className="w-16 h-16 rounded-full bg-muted/20 border border-border flex items-center justify-center mx-auto mb-4">
                    <PhoneOff className="h-6 w-6 text-muted-foreground" />
                  </div>
                  <p className="font-black text-lg">Call Ended</p>
                  <p className="text-sm text-muted-foreground mt-1 font-mono">{formatDuration(duration)}</p>
                </div>
              )}

              {/* Tabs */}
              {!isInCall && callStatus !== 'ended' && (
                <>
                  <div className="flex gap-1 p-1 rounded-xl" style={{ background: 'oklch(0.115 0.005 240)', border: '1px solid oklch(0.20 0.007 240 / 0.50)' }}>
                    {[{ id: 'dialer', label: 'Dialer', Icon: PhoneCall }, { id: 'history', label: 'History', Icon: History }].map(tab => (
                      <button key={tab.id} onClick={() => setActiveTab(tab.id as 'dialer' | 'history')}
                        className={cn('flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-semibold transition-all', activeTab === tab.id ? 'text-foreground' : 'text-muted-foreground hover:text-foreground/70')}
                        style={activeTab === tab.id ? { background: 'oklch(0.18 0.006 240)', boxShadow: '0 1px 4px oklch(0 0 0 / 0.3)' } : {}}>
                        <tab.Icon className="h-4 w-4" />
                        {tab.label}
                        {tab.id === 'history' && history.length > 0 && (
                          <span className="px-1.5 py-0.5 rounded-full text-[9px] font-black bg-primary/15 text-primary">{history.length}</span>
                        )}
                      </button>
                    ))}
                  </div>

                  {/* ── DIALER TAB ── */}
                  {activeTab === 'dialer' && (
                    <div className="rounded-2xl border overflow-hidden" style={{ background: 'oklch(0.09 0.005 240)', borderColor: 'oklch(0.22 0.007 240 / 0.7)' }}>
                      <div className="p-5 flex flex-col gap-5">

                        {/* Number display */}
                        <div className="relative flex items-center justify-center gap-2 min-h-[64px] px-4 rounded-xl" style={{ background: 'oklch(0.07 0.004 240)', border: `1px solid ${activeField === 'number' ? 'oklch(0.72 0.17 158 / 0.50)' : 'oklch(0.20 0.007 240 / 0.50)'}`, transition: 'border-color 0.15s' }}>
                          <div ref={countryRef} className="relative flex-shrink-0">
                            <button
                              onClick={() => { setCountryOpen(o => !o); setCountrySearch('') }}
                              className="flex items-center gap-1.5 h-9 px-2.5 rounded-lg text-sm font-bold transition-all hover:bg-white/5"
                              style={{ border: '1px solid oklch(0.22 0.007 240 / 0.50)' }}
                            >
                              <span className="text-lg leading-none">{country.flag}</span>
                              <span className="font-mono text-muted-foreground text-xs">{country.dial}</span>
                              <ChevronDown className={cn('h-3 w-3 text-muted-foreground transition-transform', countryOpen && 'rotate-180')} />
                            </button>

                            {countryOpen && (
                              <div className="absolute top-full left-0 mt-1.5 w-64 rounded-xl overflow-hidden z-50 shadow-2xl" style={{ background: 'oklch(0.12 0.006 240)', border: '1px solid oklch(0.25 0.007 240 / 0.70)' }}>
                                <div className="p-2 border-b" style={{ borderColor: 'oklch(0.22 0.007 240 / 0.50)' }}>
                                  <input
                                    autoFocus
                                    type="text"
                                    placeholder="Search country..."
                                    value={countrySearch}
                                    onChange={e => setCountrySearch(e.target.value)}
                                    className="w-full px-3 py-2 rounded-lg text-xs text-foreground placeholder:text-muted-foreground/50 outline-none"
                                    style={{ background: 'oklch(0.08 0.004 240)', border: '1px solid oklch(0.22 0.007 240 / 0.50)' }}
                                  />
                                </div>
                                <div className="max-h-52 overflow-y-auto">
                                  {filteredCountries.map(c => (
                                    <button key={c.code} onClick={() => { setCountry(c); setCountryOpen(false) }}
                                      className="w-full flex items-center gap-2.5 px-3 py-2.5 text-left hover:bg-white/5 transition-colors"
                                    >
                                      <span className="text-base leading-none">{c.flag}</span>
                                      <span className="flex-1 text-xs font-medium text-foreground truncate">{c.name}</span>
                                      <span className="text-xs font-mono text-muted-foreground">{c.dial}</span>
                                      {c.code === country.code && <Check className="h-3 w-3 text-primary flex-shrink-0" />}
                                    </button>
                                  ))}
                                  {filteredCountries.length === 0 && (
                                    <p className="text-xs text-muted-foreground text-center py-4">No results</p>
                                  )}
                                </div>
                              </div>
                            )}
                          </div>

                          <input
                            ref={numberInputRef}
                            type="tel"
                            inputMode="numeric"
                            placeholder="— — —"
                            value={localNumber}
                            onChange={e => setLocalNumber(e.target.value.replace(/[^\d*#+]/g, '').slice(0, 14))}
                            onFocus={() => setActiveField('number')}
                            className="flex-1 text-2xl font-black tracking-widest font-mono text-center bg-transparent outline-none placeholder:text-muted-foreground/25 text-foreground min-w-0"
                          />
                          {localNumber && (
                            <button onClick={deleteLast} className="flex-shrink-0 w-9 h-9 rounded-lg flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-white/5 transition-all">
                              <Delete className="h-4 w-4" />
                            </button>
                          )}
                        </div>

                        {/* Dial pad */}
                        <div className="grid grid-cols-3 gap-2">
                          {DIAL_KEYS.flat().map(({ key, sub }) => (
                            <button key={key} onClick={() => pressKey(key)}
                              className="h-14 rounded-xl flex flex-col items-center justify-center gap-0.5 border transition-all hover:bg-white/5 hover:border-white/15 active:scale-95 active:bg-primary/5"
                              style={{ background: 'oklch(0.13 0.005 240)', borderColor: 'oklch(0.22 0.007 240 / 0.50)' }}>
                              <span className="text-lg font-black text-foreground leading-none">{key}</span>
                              {sub && <span className="text-[8px] font-bold text-muted-foreground/50 tracking-widest leading-none">{sub}</span>}
                            </button>
                          ))}
                        </div>

                        {/* Active field indicator */}
                        <div className="flex gap-1 p-0.5 rounded-lg" style={{ background: 'oklch(0.13 0.005 240)', border: '1px solid oklch(0.22 0.007 240 / 0.40)' }}>
                          <button
                            onClick={() => { setActiveField('number'); numberInputRef.current?.focus() }}
                            className="flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-md text-[10px] font-black uppercase tracking-widest transition-all"
                            style={activeField === 'number' ? { background: 'oklch(0.72 0.17 158)', color: '#000' } : { color: '#737373' }}
                          >
                            <Phone className="h-3 w-3" /> Number
                          </button>
                          <button
                            onClick={() => { setActiveField('callerid'); callerIdInputRef.current?.focus() }}
                            className="flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-md text-[10px] font-black uppercase tracking-widest transition-all"
                            style={activeField === 'callerid' ? { background: 'oklch(0.68 0.18 248)', color: '#fff' } : { color: '#737373' }}
                          >
                            <User className="h-3 w-3" /> Caller ID
                          </button>
                        </div>

                        {/* Caller ID spoof */}
                        <div>
                          <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest block mb-2">
                            Spoofed Caller ID <span className="normal-case font-normal opacity-60">(optional)</span>
                          </label>
                          <div className="flex gap-2">
                            <div className="relative" ref={countryRef}>
                              <button
                                onClick={() => { setCallerIdOpen(o => !o) }}
                                className="flex items-center gap-1.5 h-11 px-2.5 rounded-lg text-sm font-bold transition-all hover:bg-white/5 flex-shrink-0"
                                style={{ border: `1px solid ${activeField === 'callerid' ? 'oklch(0.68 0.18 248 / 0.50)' : 'oklch(0.22 0.007 240 / 0.50)'}`, background: 'oklch(0.13 0.005 240)' }}
                              >
                                <span className="text-base leading-none">{callerIdCountry.flag}</span>
                                <span className="font-mono text-muted-foreground text-xs">{callerIdCountry.dial}</span>
                                <ChevronDown className={cn('h-3 w-3 text-muted-foreground transition-transform', callerIdOpen && 'rotate-180')} />
                              </button>
                              {callerIdOpen && (
                                <div className="absolute top-full left-0 mt-1.5 w-64 rounded-xl overflow-hidden z-50 shadow-2xl" style={{ background: 'oklch(0.12 0.006 240)', border: '1px solid oklch(0.25 0.007 240 / 0.70)' }}>
                                  <div className="max-h-44 overflow-y-auto">
                                    {COUNTRIES.map(c => (
                                      <button key={c.code} onClick={() => { setCallerIdCountry(c); setCallerIdOpen(false) }}
                                        className="w-full flex items-center gap-2.5 px-3 py-2.5 text-left hover:bg-white/5 transition-colors">
                                        <span className="text-base leading-none">{c.flag}</span>
                                        <span className="flex-1 text-xs font-medium text-foreground truncate">{c.name}</span>
                                        <span className="text-xs font-mono text-muted-foreground">{c.dial}</span>
                                        {c.code === callerIdCountry.code && <Check className="h-3 w-3 text-primary flex-shrink-0" />}
                                      </button>
                                    ))}
                                  </div>
                                </div>
                              )}
                            </div>
                            <input
                              ref={callerIdInputRef}
                              type="tel"
                              inputMode="numeric"
                              placeholder="555 000 0000"
                              value={callerIdLocal}
                              onChange={e => setCallerIdLocal(e.target.value.replace(/[^\d*#+]/g, '').slice(0, 14))}
                              onFocus={() => setActiveField('callerid')}
                              className="flex-1 px-4 py-2.5 rounded-lg text-sm font-mono text-foreground placeholder:text-muted-foreground/30 outline-none transition-all"
                              style={{ background: 'oklch(0.13 0.005 240)', border: `1px solid ${activeField === 'callerid' ? 'oklch(0.68 0.18 248 / 0.50)' : 'oklch(0.22 0.007 240 / 0.50)'}` }}
                            />
                          </div>
                        </div>

                        {/* Call button */}
                        <button
                          onClick={handleCall}
                          disabled={!localNumber.trim()}
                          className="w-full h-14 rounded-2xl flex items-center justify-center gap-2.5 text-base font-black transition-all disabled:opacity-35 disabled:cursor-not-allowed hover:opacity-90 active:scale-[0.98]"
                          style={{
                            background: localNumber.trim() ? 'oklch(0.72 0.17 158)' : 'oklch(0.18 0.006 240)',
                            color: localNumber.trim() ? '#000' : '#555',
                            boxShadow: localNumber.trim() ? '0 0 32px oklch(0.72 0.17 158 / 0.30)' : 'none',
                          }}
                        >
                          <Phone className="h-5 w-5" />
                          Call {localNumber ? `${country.flag} ${country.dial}${localNumber}` : 'Now'}
                        </button>
                      </div>
                    </div>
                  )}

                  {/* ── HISTORY TAB ── */}
                  {activeTab === 'history' && (
                    <div className="rounded-2xl border overflow-hidden" style={{ background: 'oklch(0.09 0.005 240)', borderColor: 'oklch(0.22 0.007 240 / 0.7)' }}>
                      <div className="flex items-center justify-between px-5 py-4 border-b" style={{ borderColor: 'oklch(0.22 0.007 240 / 0.50)' }}>
                        <p className="text-sm font-black">All Calls</p>
                        <button onClick={loadHistory} className="text-xs text-muted-foreground hover:text-primary transition-colors font-semibold">Refresh</button>
                      </div>
                      {histLoading ? (
                        <div className="flex items-center justify-center py-16"><Loader2 className="h-5 w-5 animate-spin text-primary" /></div>
                      ) : history.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-16 gap-3">
                          <div className="w-16 h-16 rounded-2xl flex items-center justify-center" style={{ background: 'oklch(0.72 0.17 158 / 0.06)', border: '1px solid oklch(0.72 0.17 158 / 0.15)' }}>
                            <PhoneCall className="h-7 w-7 text-primary opacity-50" />
                          </div>
                          <p className="text-sm font-bold text-foreground">No calls yet</p>
                          <p className="text-xs text-muted-foreground text-center max-w-[200px]">Your call history will appear here after your first call</p>
                        </div>
                      ) : (
                        <div className="divide-y" style={{ borderColor: 'oklch(0.22 0.007 240 / 0.35)' }}>
                          {history.map(call => (
                            <div key={call.id} className="flex items-center gap-4 px-5 py-3.5 hover:bg-white/[0.015] transition-colors">
                              <div className={cn('w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0', call.status === 'completed' ? 'bg-emerald-500/10' : 'bg-red-500/10')}>
                                <Phone className={cn('h-3.5 w-3.5', call.status === 'completed' ? 'text-emerald-400' : 'text-red-400')} />
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="text-sm font-bold font-mono truncate">{call.phone_number}</p>
                                <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                                  <span className="text-xs text-muted-foreground">{formatRelative(call.created_at)}</span>
                                  {call.voice_effect !== 'none' && (
                                    <span className="text-[10px] font-bold flex items-center gap-0.5" style={{ color: VOICE_EFFECTS.find(v => v.id === call.voice_effect)?.color }}>
                                      <Wand2 className="h-2.5 w-2.5" />
                                      {VOICE_EFFECTS.find(v => v.id === call.voice_effect)?.label}
                                    </span>
                                  )}
                                </div>
                              </div>
                              <div className="text-right flex-shrink-0">
                                <p className="text-xs font-bold font-mono text-muted-foreground">{formatDuration(call.duration_seconds)}</p>
                                {call.otp_captured && <p className="text-[10px] font-black text-primary">{call.otp_captured}</p>}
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
              <div className="rounded-2xl border overflow-hidden" style={{ background: 'oklch(0.09 0.005 240)', borderColor: 'oklch(0.22 0.007 240 / 0.7)' }}>
                <div className="px-5 py-4 border-b flex items-center gap-2" style={{ borderColor: 'oklch(0.22 0.007 240 / 0.50)' }}>
                  <Wand2 className="h-4 w-4 text-primary" />
                  <p className="text-sm font-black">Voice Changer</p>
                  {voiceEffect !== 'none' && (
                    <span className="ml-auto text-[10px] font-black px-2 py-0.5 rounded-full" style={{ background: `${selectedVoice.color}15`, color: selectedVoice.color, border: `1px solid ${selectedVoice.color}30` }}>
                      {selectedVoice.label}
                    </span>
                  )}
                </div>
                <div className="p-3 grid grid-cols-2 gap-2">
                  {VOICE_EFFECTS.map(v => {
                    const Icon = v.icon
                    const active = voiceEffect === v.id
                    return (
                      <button key={v.id} onClick={() => setVoiceEffect(v.id)}
                        className="flex flex-col items-start gap-1.5 p-3 rounded-xl border text-left transition-all active:scale-95 hover:border-white/10"
                        style={active
                          ? { background: `${v.color}10`, borderColor: `${v.color}35`, color: v.color }
                          : { background: 'oklch(0.13 0.005 240)', borderColor: 'oklch(0.22 0.007 240 / 0.45)', color: '#737373' }}>
                        <div className="flex items-center gap-1.5 w-full">
                          <Icon className="h-3.5 w-3.5 flex-shrink-0" />
                          <span className="text-xs font-black">{v.label}</span>
                          {active && <span className="ml-auto w-1.5 h-1.5 rounded-full animate-pulse flex-shrink-0" style={{ background: v.color }} />}
                        </div>
                        <span className="text-[10px] opacity-50 leading-snug">{v.desc}</span>
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* Recent calls mini */}
              {history.length > 0 && (
                <div className="rounded-2xl border overflow-hidden" style={{ background: 'oklch(0.09 0.005 240)', borderColor: 'oklch(0.22 0.007 240 / 0.7)' }}>
                  <div className="px-4 py-3.5 border-b flex items-center justify-between" style={{ borderColor: 'oklch(0.22 0.007 240 / 0.50)' }}>
                    <p className="text-xs font-black">Recent</p>
                    <button onClick={() => setActiveTab('history')} className="text-[10px] text-primary font-bold hover:underline flex items-center gap-0.5">
                      All <ChevronDown className="h-3 w-3 -rotate-90" />
                    </button>
                  </div>
                  {history.slice(0, 4).map(call => (
                    <div key={call.id} className="flex items-center gap-3 px-4 py-3 border-b last:border-0 hover:bg-white/[0.015] transition-colors" style={{ borderColor: 'oklch(0.22 0.007 240 / 0.30)' }}>
                      <div className={cn('w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0', call.status === 'completed' ? 'bg-emerald-500/10' : 'bg-red-500/10')}>
                        <Phone className={cn('h-3 w-3', call.status === 'completed' ? 'text-emerald-400' : 'text-red-400')} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-bold font-mono truncate">{call.phone_number}</p>
                        <p className="text-[10px] text-muted-foreground">{formatRelative(call.created_at)}</p>
                      </div>
                      <span className="text-[10px] font-mono text-muted-foreground flex-shrink-0">{formatDuration(call.duration_seconds)}</span>
                    </div>
                  ))}
                </div>
              )}

              {/* Privacy */}
              <div className="rounded-2xl border p-4 flex flex-col gap-2.5" style={{ background: 'oklch(0.09 0.005 240)', borderColor: 'oklch(0.22 0.007 240 / 0.7)' }}>
                <div className="flex items-center gap-2">
                  <Shield className="h-4 w-4 text-primary flex-shrink-0" />
                  <p className="text-xs font-black uppercase tracking-wide">Privacy & Security</p>
                </div>
                {['Encrypted call routing', 'Voice data never stored', 'Caller ID via secure proxy', 'History visible only to you'].map(line => (
                  <div key={line} className="flex items-center gap-2">
                    <div className="w-1 h-1 rounded-full bg-primary/50 flex-shrink-0" />
                    <p className="text-xs text-muted-foreground">{line}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </main>
      </SidebarLayout>
    </div>
  )
}
