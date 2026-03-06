'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { SidebarLayout } from '@/components/app-sidebar'
import { refreshSession } from '@/lib/auth-store'
import { AuthUser } from '@/lib/server-auth'
import { cn } from '@/lib/utils'
import {
  Phone, PhoneOff, PhoneCall, Mic, MicOff, Volume2, VolumeX,
  ArrowLeft, Delete, Wand2, History, Loader2, Shield, Zap,
  Radio, User, ChevronRight,
} from 'lucide-react'

/* ── Voice effects ───────────────────────────────────────────────── */
const VOICE_EFFECTS = [
  { id: 'none',    label: 'Original',   icon: User,    desc: 'Your real voice' },
  { id: 'deep',    label: 'Deep',       icon: Volume2, desc: 'Lower, deeper tone' },
  { id: 'high',    label: 'High Pitch', icon: Zap,     desc: 'Higher, lighter tone' },
  { id: 'robot',   label: 'Robot',      icon: Radio,   desc: 'Robotic modulation' },
  { id: 'echo',    label: 'Echo',       icon: Wand2,   desc: 'Echo effect' },
  { id: 'whisper', label: 'Whisper',    icon: MicOff,  desc: 'Soft whisper' },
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

function formatDuration(sec: number) {
  const m = Math.floor(sec / 60).toString().padStart(2, '0')
  const s = (sec % 60).toString().padStart(2, '0')
  return `${m}:${s}`
}

function formatRelative(iso: string) {
  const d = new Date(iso)
  return d.toLocaleString('en-GB', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })
}

const DIAL_KEYS = [['1','2','3'],['4','5','6'],['7','8','9'],['*','0','#']]

export default function CallPage() {
  const router = useRouter()
  const [user, setUser]               = useState<AuthUser | null>(null)
  const [phone, setPhone]             = useState('')
  const [callerId, setCallerId]       = useState('')
  const [voiceEffect, setVoiceEffect] = useState('none')
  const [callStatus, setCallStatus]   = useState<CallStatus>('idle')
  const [duration, setDuration]       = useState(0)
  const [muted, setMuted]             = useState(false)
  const [speakerOn, setSpeakerOn]     = useState(true)
  const [history, setHistory]         = useState<CallRecord[]>([])
  const [histLoading, setHistLoading] = useState(true)
  const [activeTab, setActiveTab]     = useState<'dialer' | 'history'>('dialer')
  const [mounted, setMounted]         = useState(false)
  const timerRef    = useRef<ReturnType<typeof setInterval> | null>(null)
  const startRef    = useRef(0)

  /* auth */
  useEffect(() => {
    refreshSession().then(s => {
      if (!s || !s.hasSubscription) { router.push('/dashboard'); return }
      setUser(s)
    })
    setTimeout(() => setMounted(true), 60)
  }, [router])

  /* load history */
  const loadHistory = useCallback(async () => {
    setHistLoading(true)
    try {
      const res = await fetch('/api/calls', { credentials: 'include' })
      if (res.ok) setHistory((await res.json()).calls ?? [])
    } finally { setHistLoading(false) }
  }, [])

  useEffect(() => { loadHistory() }, [loadHistory])

  /* call timer */
  useEffect(() => {
    if (callStatus === 'active') {
      startRef.current = Date.now()
      timerRef.current = setInterval(() => setDuration(Math.floor((Date.now() - startRef.current) / 1000)), 1000)
    } else {
      if (timerRef.current) { clearInterval(timerRef.current); timerRef.current = null }
    }
    return () => { if (timerRef.current) clearInterval(timerRef.current) }
  }, [callStatus])

  const pressKey  = (k: string) => { if (phone.length < 16) setPhone(p => p + k) }
  const deleteLast = () => setPhone(p => p.slice(0, -1))

  const handleCall = async () => {
    if (!phone.trim()) return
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
        body: JSON.stringify({ phone_number: phone, caller_id: callerId || null, voice_effect: voiceEffect, duration_seconds: dur, status: 'completed' }),
      })
      await loadHistory()
    } catch {}
  }

  if (!user) return (
    <div className="min-h-screen bg-background flex items-center justify-center">
      <Loader2 className="h-6 w-6 animate-spin text-primary" />
    </div>
  )

  const isInCall = callStatus === 'active' || callStatus === 'dialing'
  const selectedVoice = VOICE_EFFECTS.find(v => v.id === voiceEffect)!

  return (
    <div className="min-h-screen bg-background font-sans">
      {/* background */}
      <div className="fixed inset-0 pointer-events-none" style={{ backgroundImage: 'radial-gradient(circle, oklch(0.55 0 0 / 0.13) 1px, transparent 1px)', backgroundSize: '28px 28px' }} />
      <div className="fixed top-[-150px] left-[-80px] w-[500px] h-[500px] rounded-full bg-primary/5 blur-[130px] pointer-events-none" />

      <SidebarLayout user={user}>
        <main className={cn(
          'relative z-10 max-w-5xl mx-auto px-4 sm:px-6 py-6 lg:py-10 pb-24 lg:pb-10 transition-all duration-700',
          mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
        )}>

          {/* Page header */}
          <div className="flex items-center gap-3 mb-8">
            <button onClick={() => router.push('/dashboard')} className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors group">
              <ArrowLeft className="h-4 w-4 group-hover:-translate-x-0.5 transition-transform" />
              Back
            </button>
            <span className="text-muted-foreground/30">|</span>
            <div>
              <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Dashboard</p>
              <h1 className="text-xl font-extrabold tracking-tight leading-none">Voice Call</h1>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-5">

            {/* ── LEFT COLUMN ─────────────────────────────────── */}
            <div className="flex flex-col gap-4">

              {/* Active call overlay */}
              {isInCall && (
                <div className="rounded-2xl border overflow-hidden" style={{ background: 'oklch(0.09 0.005 240)', borderColor: 'oklch(0.22 0.007 240 / 0.7)' }}>
                  <div className="h-0.5 w-full" style={{ background: callStatus === 'active' ? 'oklch(0.72 0.17 158)' : 'oklch(0.72 0.17 60)', animation: 'pulse 1.5s infinite' }} />
                  <div className="p-8 flex flex-col items-center text-center gap-6">
                    {/* avatar */}
                    <div className="relative">
                      <div className="w-24 h-24 rounded-full flex items-center justify-center text-3xl font-black text-primary" style={{ background: 'oklch(0.72 0.17 158 / 0.08)', border: '2px solid oklch(0.72 0.17 158 / 0.25)' }}>
                        {phone[0] ?? '#'}
                      </div>
                      {callStatus === 'active' && <span className="absolute inset-0 rounded-full animate-ping opacity-20" style={{ background: 'oklch(0.72 0.17 158)' }} />}
                      <span className={cn('absolute -bottom-1 -right-1 w-6 h-6 rounded-full border-2 border-background flex items-center justify-center', callStatus === 'active' ? 'bg-emerald-500' : 'bg-amber-500')}>
                        <Phone className="h-3 w-3 text-white" />
                      </span>
                    </div>

                    {/* number + status */}
                    <div className="space-y-1.5">
                      <p className="text-2xl font-black tracking-widest font-mono">{phone}</p>
                      {callerId && <p className="text-sm text-muted-foreground">Caller ID: <span className="font-mono text-foreground">{callerId}</span></p>}
                      <div className="flex items-center justify-center gap-2 mt-1">
                        {callStatus === 'dialing'
                          ? <><Loader2 className="h-3.5 w-3.5 animate-spin text-amber-400" /><span className="text-sm font-semibold text-amber-400">Connecting...</span></>
                          : <><span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" /><span className="text-sm font-semibold text-emerald-400">{formatDuration(duration)}</span></>
                        }
                      </div>
                      {voiceEffect !== 'none' && (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wide" style={{ background: 'oklch(0.72 0.17 158 / 0.10)', color: 'oklch(0.72 0.17 158)', border: '1px solid oklch(0.72 0.17 158 / 0.20)' }}>
                          <Wand2 className="h-2.5 w-2.5" />
                          {selectedVoice.label} voice
                        </span>
                      )}
                    </div>

                    {/* in-call controls */}
                    <div className="flex items-center gap-5">
                      <button onClick={() => setMuted(m => !m)} className={cn('w-14 h-14 rounded-2xl flex flex-col items-center justify-center gap-1.5 border transition-all', muted ? 'bg-amber-500/10 border-amber-500/30 text-amber-400' : 'bg-card border-border text-muted-foreground hover:text-foreground hover:border-border/80')}>
                        {muted ? <MicOff className="h-5 w-5" /> : <Mic className="h-5 w-5" />}
                        <span className="text-[9px] font-bold">{muted ? 'Unmute' : 'Mute'}</span>
                      </button>

                      <button onClick={handleHangup} className="w-20 h-20 rounded-full flex items-center justify-center transition-all hover:scale-105 active:scale-95" style={{ background: 'oklch(0.55 0.22 25)', boxShadow: '0 0 40px oklch(0.55 0.22 25 / 0.45)' }}>
                        <PhoneOff className="h-7 w-7 text-white" />
                      </button>

                      <button onClick={() => setSpeakerOn(s => !s)} className={cn('w-14 h-14 rounded-2xl flex flex-col items-center justify-center gap-1.5 border transition-all', speakerOn ? 'bg-primary/10 border-primary/30 text-primary' : 'bg-card border-border text-muted-foreground hover:text-foreground')}>
                        {speakerOn ? <Volume2 className="h-5 w-5" /> : <VolumeX className="h-5 w-5" />}
                        <span className="text-[9px] font-bold">Speaker</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Call ended overlay */}
              {callStatus === 'ended' && (
                <div className="rounded-2xl border p-6 text-center" style={{ background: 'oklch(0.09 0.005 240)', borderColor: 'oklch(0.22 0.007 240 / 0.7)' }}>
                  <div className="w-14 h-14 rounded-full bg-muted/30 flex items-center justify-center mx-auto mb-3">
                    <PhoneOff className="h-6 w-6 text-muted-foreground" />
                  </div>
                  <p className="font-black text-lg">Call Ended</p>
                  <p className="text-sm text-muted-foreground mt-1">Duration: {formatDuration(duration)}</p>
                </div>
              )}

              {/* Tabs — only shown when idle/ended */}
              {!isInCall && callStatus !== 'ended' && (
                <>
                  <div className="flex gap-1 p-1 rounded-xl" style={{ background: 'oklch(0.115 0.005 240)', border: '1px solid oklch(0.22 0.007 240 / 0.50)' }}>
                    {[{ id: 'dialer', label: 'Dialer', Icon: PhoneCall }, { id: 'history', label: 'History', Icon: History }].map(tab => (
                      <button key={tab.id} onClick={() => setActiveTab(tab.id as 'dialer' | 'history')}
                        className={cn('flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-semibold transition-all', activeTab === tab.id ? 'text-foreground' : 'text-muted-foreground hover:text-foreground')}
                        style={activeTab === tab.id ? { background: 'oklch(0.18 0.006 240)', boxShadow: '0 1px 4px oklch(0 0 0 / 0.3)' } : {}}>
                        <tab.Icon className="h-4 w-4" />
                        {tab.label}
                        {tab.id === 'history' && history.length > 0 && (
                          <span className="ml-0.5 px-1.5 py-0.5 rounded-full text-[9px] font-black bg-primary/15 text-primary">{history.length}</span>
                        )}
                      </button>
                    ))}
                  </div>

                  {/* ── Dialer ── */}
                  {activeTab === 'dialer' && (
                    <div className="rounded-2xl border p-6 flex flex-col gap-5" style={{ background: 'oklch(0.09 0.005 240)', borderColor: 'oklch(0.22 0.007 240 / 0.7)' }}>
                      {/* Display */}
                      <div className="flex items-center justify-between gap-3 px-1">
                        <p className={cn('flex-1 text-3xl font-black tracking-widest font-mono text-center', phone ? 'text-foreground' : 'text-muted-foreground/30')}>
                          {phone || '— — —'}
                        </p>
                        {phone && (
                          <button onClick={deleteLast} className="w-10 h-10 rounded-xl flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-card border border-border transition-all">
                            <Delete className="h-4 w-4" />
                          </button>
                        )}
                      </div>

                      {/* Dial pad */}
                      <div className="grid grid-cols-3 gap-2.5">
                        {DIAL_KEYS.flat().map(k => (
                          <button key={k} onClick={() => pressKey(k)}
                            className="h-[52px] rounded-xl text-xl font-black text-foreground border border-border transition-all hover:bg-primary/5 hover:border-primary/25 active:scale-95"
                            style={{ background: 'oklch(0.13 0.005 240)' }}>
                            {k}
                          </button>
                        ))}
                      </div>

                      {/* Caller ID */}
                      <div>
                        <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest block mb-2">Caller ID <span className="normal-case font-normal">(optional spoofed number)</span></label>
                        <input
                          type="tel"
                          placeholder="+1 555 000 0000"
                          value={callerId}
                          onChange={e => setCallerId(e.target.value)}
                          className="w-full px-4 py-3 rounded-xl text-sm font-mono text-foreground placeholder:text-muted-foreground/40 outline-none transition-all focus:ring-1 focus:ring-primary/30"
                          style={{ background: 'oklch(0.13 0.005 240)', border: '1px solid oklch(0.22 0.007 240 / 0.60)' }}
                        />
                      </div>

                      {/* Call button */}
                      <button onClick={handleCall} disabled={!phone.trim()}
                        className="w-full h-14 rounded-2xl flex items-center justify-center gap-2.5 text-base font-black transition-all disabled:opacity-40 disabled:cursor-not-allowed hover:opacity-90 active:scale-[0.98]"
                        style={{ background: phone.trim() ? 'oklch(0.72 0.17 158)' : 'oklch(0.18 0.006 240)', color: phone.trim() ? '#000' : '#666', boxShadow: phone.trim() ? '0 0 28px oklch(0.72 0.17 158 / 0.30)' : 'none' }}>
                        <Phone className="h-5 w-5" />
                        Call Now
                      </button>
                    </div>
                  )}

                  {/* ── History ── */}
                  {activeTab === 'history' && (
                    <div className="rounded-2xl border overflow-hidden" style={{ background: 'oklch(0.09 0.005 240)', borderColor: 'oklch(0.22 0.007 240 / 0.7)' }}>
                      <div className="flex items-center justify-between px-5 py-4 border-b" style={{ borderColor: 'oklch(0.22 0.007 240 / 0.50)' }}>
                        <p className="text-sm font-black">All Calls</p>
                        <button onClick={loadHistory} className="text-xs text-muted-foreground hover:text-primary transition-colors font-semibold">Refresh</button>
                      </div>
                      {histLoading ? (
                        <div className="flex items-center justify-center py-16"><Loader2 className="h-5 w-5 animate-spin text-primary" /></div>
                      ) : history.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-16 gap-3 text-muted-foreground">
                          <PhoneCall className="h-10 w-10 opacity-20" />
                          <p className="text-sm font-semibold">No calls yet</p>
                          <p className="text-xs opacity-60">Your history will appear here after your first call</p>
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
                                    <span className="text-[10px] font-semibold text-primary/70 flex items-center gap-0.5">
                                      <Wand2 className="h-2.5 w-2.5" />
                                      {VOICE_EFFECTS.find(v => v.id === call.voice_effect)?.label}
                                    </span>
                                  )}
                                </div>
                              </div>
                              <div className="text-right flex-shrink-0 space-y-0.5">
                                <p className="text-xs font-bold font-mono text-muted-foreground">{formatDuration(call.duration_seconds)}</p>
                                {call.otp_captured && (
                                  <p className="text-[10px] font-black text-primary">{call.otp_captured}</p>
                                )}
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

            {/* ── RIGHT COLUMN ────────────────────────────────── */}
            <div className="flex flex-col gap-4">

              {/* Voice changer */}
              <div className="rounded-2xl border" style={{ background: 'oklch(0.09 0.005 240)', borderColor: 'oklch(0.22 0.007 240 / 0.7)' }}>
                <div className="px-5 py-4 border-b flex items-center gap-2" style={{ borderColor: 'oklch(0.22 0.007 240 / 0.50)' }}>
                  <Wand2 className="h-4 w-4 text-primary" />
                  <p className="text-sm font-black">Voice Changer</p>
                  {voiceEffect !== 'none' && (
                    <span className="ml-auto text-[10px] font-black text-primary bg-primary/10 px-2 py-0.5 rounded-full">{selectedVoice.label}</span>
                  )}
                </div>
                <div className="p-4 grid grid-cols-2 gap-2">
                  {VOICE_EFFECTS.map(v => {
                    const Icon = v.icon
                    const active = voiceEffect === v.id
                    return (
                      <button key={v.id} onClick={() => setVoiceEffect(v.id)}
                        className="flex flex-col items-start gap-1 p-3 rounded-xl border text-left transition-all active:scale-95"
                        style={active
                          ? { background: 'oklch(0.72 0.17 158 / 0.08)', borderColor: 'oklch(0.72 0.17 158 / 0.35)', color: 'oklch(0.72 0.17 158)' }
                          : { background: 'oklch(0.13 0.005 240)', borderColor: 'oklch(0.22 0.007 240 / 0.50)', color: '#a3a3a3' }}>
                        <div className="flex items-center gap-2 w-full">
                          <Icon className="h-3.5 w-3.5 flex-shrink-0" />
                          <span className="text-xs font-black">{v.label}</span>
                          {active && <div className="ml-auto w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />}
                        </div>
                        <span className="text-[10px] opacity-55 leading-snug">{v.desc}</span>
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* Recent calls mini panel */}
              {history.length > 0 && (
                <div className="rounded-2xl border overflow-hidden" style={{ background: 'oklch(0.09 0.005 240)', borderColor: 'oklch(0.22 0.007 240 / 0.7)' }}>
                  <div className="px-4 py-3 border-b flex items-center justify-between" style={{ borderColor: 'oklch(0.22 0.007 240 / 0.50)' }}>
                    <p className="text-xs font-black">Recent Calls</p>
                    <button onClick={() => setActiveTab('history')} className="text-[10px] text-primary font-bold hover:underline flex items-center gap-0.5">
                      View all <ChevronRight className="h-3 w-3" />
                    </button>
                  </div>
                  {history.slice(0, 4).map(call => (
                    <div key={call.id} className="flex items-center gap-3 px-4 py-3 border-b last:border-0 hover:bg-white/[0.015] transition-colors" style={{ borderColor: 'oklch(0.22 0.007 240 / 0.30)' }}>
                      <Phone className={cn('h-3.5 w-3.5 flex-shrink-0', call.status === 'completed' ? 'text-emerald-400' : 'text-red-400')} />
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-bold font-mono truncate">{call.phone_number}</p>
                        <p className="text-[10px] text-muted-foreground">{formatRelative(call.created_at)}</p>
                      </div>
                      <span className="text-[10px] font-mono text-muted-foreground flex-shrink-0">{formatDuration(call.duration_seconds)}</span>
                    </div>
                  ))}
                </div>
              )}

              {/* Security note */}
              <div className="rounded-2xl border p-4 flex flex-col gap-3" style={{ background: 'oklch(0.09 0.005 240)', borderColor: 'oklch(0.22 0.007 240 / 0.7)' }}>
                <div className="flex items-center gap-2">
                  <Shield className="h-4 w-4 text-primary flex-shrink-0" />
                  <p className="text-xs font-black uppercase tracking-wide">Privacy & Security</p>
                </div>
                {[
                  'Calls routed through encrypted tunnels',
                  'Voice data never stored on servers',
                  'Caller ID uses our secure proxy layer',
                  'History visible only to you',
                ].map(line => (
                  <div key={line} className="flex items-start gap-2">
                    <div className="w-1 h-1 rounded-full bg-primary mt-1.5 flex-shrink-0" />
                    <p className="text-xs text-muted-foreground leading-relaxed">{line}</p>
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
