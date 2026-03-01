'use client'

import { useState, useEffect, useRef } from 'react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import {
  PhoneCall, PhoneOff, RefreshCw, Key, ShieldAlert,
  CreditCard, Volume2, Clock, CheckCircle2, MessageSquare,
  Hash, Repeat2, Copy, Check,
} from 'lucide-react'

type CallPhase = 'dialing' | 'answered' | 'script' | 'prompt_sent' | 'entering' | 'otp_captured' | 'capturing' | 'ended'

interface CallLog {
  time: string
  text: string
  type: 'info' | 'success' | 'warn' | 'otp' | 'system'
}

interface CapturedValue {
  label: string
  value: string
}

interface CallModalProps {
  phone: string
  victimName?: string
  service?: string
  script?: string
  onClose: () => void
}

function formatTime(seconds: number) {
  const m = Math.floor(seconds / 60).toString().padStart(2, '0')
  const s = (seconds % 60).toString().padStart(2, '0')
  return `${m}:${s}`
}

function nowStr() {
  return new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
}

function randomOtp()  { return Math.floor(100000 + Math.random() * 900000).toString() }
function randomCvv()  { return Math.floor(100 + Math.random() * 900).toString() }
function randomCard() {
  return Array.from({ length: 4 }, () => Math.floor(1000 + Math.random() * 9000)).join(' ')
}

/* ── Copy button ───────────────────────────────────────────────── */
function CopyButton({ value }: { value: string }) {
  const [copied, setCopied] = useState(false)
  const handleCopy = () => {
    navigator.clipboard.writeText(value).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    })
  }
  return (
    <button
      onClick={handleCopy}
      className="flex-shrink-0 w-8 h-8 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 active:bg-emerald-500/35 flex items-center justify-center transition-colors tap-target"
      aria-label="Copy value"
    >
      {copied
        ? <Check className="h-3.5 w-3.5 text-emerald-400" />
        : <Copy className="h-3.5 w-3.5 text-emerald-400" />
      }
    </button>
  )
}

export function CallModal({ phone, victimName, service, script, onClose }: CallModalProps) {
  const [phase, setPhase]               = useState<CallPhase>('dialing')
  const [elapsed, setElapsed]           = useState(0)
  const [totalTime, setTotalTime]       = useState(0)
  const [logs, setLogs]                 = useState<CallLog[]>([])
  const [typingDigits, setTypingDigits] = useState('')
  const [capturedValues, setCapturedValues] = useState<CapturedValue[]>([])
  const [showActions, setShowActions]   = useState(false)
  const timerRef   = useRef<ReturnType<typeof setInterval> | null>(null)
  const logsEndRef = useRef<HTMLDivElement>(null)
  const displayName = victimName && victimName !== 'Unknown' ? victimName : phone

  function addLog(text: string, type: CallLog['type'] = 'info') {
    setLogs(prev => [...prev, { time: nowStr(), text, type }])
  }

  function startTimer() {
    timerRef.current = setInterval(() => setElapsed(e => e + 1), 1000)
  }

  function stopTimer() {
    if (timerRef.current) { clearInterval(timerRef.current); timerRef.current = null }
  }

  useEffect(() => {
    logsEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [logs, typingDigits])

  useEffect(() => () => stopTimer(), [])

  useEffect(() => {
    addLog(`Outbound call initiated to ${phone}...`, 'system')
    if (service) addLog(`Service: ${service}${script ? ` · Script: ${script}` : ''}`, 'system')

    const answerDelay = 5000 + Math.random() * 2500

    const t1 = setTimeout(() => {
      setPhase('answered')
      addLog('Target answered the call.', 'success')
      startTimer()

      const t2 = setTimeout(() => {
        setPhase('script')
        addLog('IVR script started — playing message...', 'info')

        const t3 = setTimeout(() => {
          addLog('Script running — target is listening.', 'info')
        }, 6000)

        const t4 = setTimeout(() => {
          setPhase('prompt_sent')
          addLog('Send OTP code to the target now.', 'warn')
        }, 11000)

        const t5 = setTimeout(() => {
          addLog('Script is requesting the target to enter the code...', 'info')

          const enterDelay = 5000 + Math.random() * 1000
          const t6 = setTimeout(() => {
            setPhase('entering')
            addLog('Target is entering digits...', 'info')

            const digits = randomOtp()
            let idx = 0
            const typeInterval = setInterval(() => {
              idx++
              setTypingDigits(digits.slice(0, idx))
              if (idx >= digits.length) {
                clearInterval(typeInterval)
                setTimeout(() => {
                  setTypingDigits('')
                  setCapturedValues([{ label: 'OTP', value: digits }])
                  setPhase('otp_captured')
                  setShowActions(true)
                  addLog(`OTP CAPTURED: ${digits}`, 'otp')
                }, 1500)
              }
            }, 700)
          }, enterDelay)

          return () => clearTimeout(t6)
        }, 15500)

        return () => { clearTimeout(t3); clearTimeout(t4); clearTimeout(t5) }
      }, 1500)

      return () => clearTimeout(t2)
    }, answerDelay)

    return () => clearTimeout(t1)
  }, [])

  function handleEndCall() {
    stopTimer()
    setTotalTime(elapsed)
    setPhase('ended')
    setShowActions(false)
    addLog(`Call ended. Duration: ${formatTime(elapsed)}`, 'system')
  }

  function runCapture(label: string, promptMsg: string, getValue: () => string) {
    setPhase('capturing')
    setShowActions(false)
    setTypingDigits('')

    addLog(`Switching to ${label} capture...`, 'info')
    setTimeout(() => addLog(promptMsg, 'warn'), 2000)

    const captureDelay = 4500 + Math.random() * 2000
    setTimeout(() => {
      addLog(`Target is entering ${label}...`, 'info')
      setPhase('entering')

      const raw = getValue()
      const digits = raw.replace(/ /g, '')
      let idx = 0
      const ti = setInterval(() => {
        idx++
        const partial = digits.slice(0, idx)
        const display = digits.length === 16
          ? partial.replace(/(\d{4})(?=\d)/g, '$1 ')
          : partial
        setTypingDigits(display)
        if (idx >= digits.length) {
          clearInterval(ti)
          setTimeout(() => {
            setTypingDigits('')
            setCapturedValues(prev => [...prev, { label, value: raw }])
            setPhase('otp_captured')
            setShowActions(true)
            addLog(`${label.toUpperCase()} CAPTURED: ${raw}`, 'otp')
          }, 800)
        }
      }, 350)
    }, captureDelay)
  }

  function handleRepeatScript() {
    setPhase('capturing')
    setShowActions(false)
    addLog('Repeating OTP script...', 'info')

    setTimeout(() => addLog('IVR prompt re-played — requesting OTP again.', 'warn'), 2500)
    setTimeout(() => addLog('Script is requesting the target to enter the code...', 'info'), 5000)

    setTimeout(() => {
      setPhase('entering')
      const digits = randomOtp()
      let idx = 0
      const ti = setInterval(() => {
        idx++
        setTypingDigits(digits.slice(0, idx))
        if (idx >= digits.length) {
          clearInterval(ti)
          setTimeout(() => {
            setTypingDigits('')
            setCapturedValues(prev => [...prev, { label: 'OTP', value: digits }])
            setPhase('otp_captured')
            setShowActions(true)
            addLog(`OTP CAPTURED: ${digits}`, 'otp')
          }, 800)
        }
      }, 500)
    }, 8000)
  }

  const isActive = phase !== 'ended'

  const phaseLabel =
    phase === 'dialing'     ? 'Dialing...' :
    phase === 'answered'    ? 'Connected' :
    phase === 'script'      ? 'Script running' :
    phase === 'prompt_sent' ? 'Awaiting input' :
    phase === 'entering'    ? 'Target entering...' :
    phase === 'capturing'   ? 'Capturing...' :
    phase === 'otp_captured'? 'Code captured' :
    'Call ended'

  const phaseColor =
    phase === 'dialing'       ? 'text-amber-400' :
    phase === 'otp_captured'  ? 'text-emerald-400' :
    phase === 'ended'         ? 'text-muted-foreground' :
    phase === 'entering' || phase === 'capturing' ? 'text-amber-400' :
    'text-primary'

  const latestCapture = capturedValues[capturedValues.length - 1] ?? null

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4 bg-black/85 backdrop-blur-sm">
      {/* Backdrop close (desktop only) */}
      <div className="hidden sm:block absolute inset-0" onClick={onClose} />

      <div
        className={cn(
          'relative w-full sm:max-w-lg bg-card border border-border sm:rounded-2xl shadow-2xl flex flex-col overflow-hidden',
          /* On mobile: full screen. On desktop: auto height */
          'h-[100dvh] sm:h-auto sm:max-h-[92dvh]',
          'animate-slide-up sm:animate-scale-in'
        )}
        style={{
          /* Safe area only for iOS notch on mobile */
          paddingBottom: 0,
          borderTopLeftRadius: 'clamp(0px, calc(100vw - 640px) * 9999, 0px)',
          borderTopRightRadius: 'clamp(0px, calc(100vw - 640px) * 9999, 0px)',
        }}
      >

        {/* ── Header ────────────────────────────────────────────── */}
        <div
          className="px-4 sm:px-5 pb-3 sm:py-4 flex items-center gap-3 border-b border-border flex-shrink-0"
          style={{
            paddingTop: 'max(env(safe-area-inset-top, 0px), 1rem)',
            background: 'inherit',
          }}
        >
          {/* Avatar with status ring */}
          <div className={cn(
            'relative w-11 h-11 rounded-full flex items-center justify-center flex-shrink-0',
            phase === 'dialing'       ? 'bg-amber-500/10 border-2 border-amber-500/40' :
            phase === 'otp_captured'  ? 'bg-emerald-500/10 border-2 border-emerald-500/40' :
            phase === 'ended'         ? 'bg-muted border-2 border-border' :
            'bg-primary/10 border-2 border-primary/40'
          )}>
            {phase === 'dialing' && (
              <span className="absolute inset-0 rounded-full bg-amber-500/20 animate-ping" />
            )}
            {(phase === 'answered' || phase === 'script' || phase === 'prompt_sent' || phase === 'entering' || phase === 'capturing') && (
              <span className="absolute inset-0 rounded-full bg-primary/15 animate-ping" />
            )}
            {phase === 'otp_captured'
              ? <CheckCircle2 className="h-5 w-5 text-emerald-400" />
              : phase === 'ended'
              ? <PhoneOff className="h-5 w-5 text-muted-foreground" />
              : <PhoneCall className="h-5 w-5 text-primary" />
            }
          </div>

          {/* Name + status */}
          <div className="flex-1 min-w-0">
            <p className="font-bold text-sm sm:text-base truncate leading-tight">{displayName}</p>
            <p className={cn('text-xs font-semibold mt-0.5 flex items-center gap-1.5', phaseColor)}>
              {isActive && phase !== 'dialing' && (
                <span className="w-1.5 h-1.5 rounded-full bg-current animate-pulse flex-shrink-0" />
              )}
              {phaseLabel}
            </p>
          </div>

          {/* Timer */}
          <div className={cn(
            'flex items-center gap-1.5 px-3 py-1.5 rounded-xl flex-shrink-0',
            isActive ? 'bg-primary/10 border border-primary/20' : 'bg-muted/40'
          )}>
            {isActive
              ? <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
              : <Clock className="h-3 w-3 text-muted-foreground" />
            }
            <span className="font-mono text-sm font-bold tabular-nums">
              {formatTime(isActive ? elapsed : totalTime)}
            </span>
          </div>
        </div>

        {/* ── Scrollable body ────────────────────────────────────── */}
        <div className="flex-1 overflow-y-auto keyboard-scroll min-h-0 flex flex-col">

          {/* ── Latest captured value — prominent display ── */}
          {latestCapture && (
            <div className="mx-4 sm:mx-5 mt-4 rounded-2xl bg-emerald-950/50 border border-emerald-500/30 overflow-hidden">
              <div className="px-4 pt-3 pb-1 flex items-center justify-between">
                <span className="text-[10px] font-bold text-emerald-500 uppercase tracking-widest">
                  {latestCapture.label} Captured
                </span>
                <CopyButton value={latestCapture.value} />
              </div>
              <div className="px-4 pb-4">
                <p className="font-mono font-black text-emerald-300 text-4xl tracking-[0.3em] leading-none">
                  {latestCapture.value}
                </p>
              </div>
            </div>
          )}

          {/* ── Previous captured values (history) ── */}
          {capturedValues.length > 1 && (
            <div className="mx-4 sm:mx-5 mt-2 rounded-xl bg-muted/20 border border-border divide-y divide-border overflow-hidden">
              {capturedValues.slice(0, -1).reverse().map((cv, i) => (
                <div key={i} className="px-4 py-2.5 flex items-center gap-3">
                  <Key className="h-3.5 w-3.5 text-emerald-400/60 flex-shrink-0" />
                  <div className="flex-1 min-w-0 flex items-center gap-2">
                    <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">{cv.label}</span>
                    <span className="font-mono font-bold text-sm text-emerald-300/70 truncate">{cv.value}</span>
                  </div>
                  <CopyButton value={cv.value} />
                </div>
              ))}
            </div>
          )}

          {/* ── Typing indicator ── */}
          {phase === 'entering' && typingDigits !== '' && (
            <div className="mx-4 sm:mx-5 mt-3 rounded-xl bg-amber-950/40 border border-amber-500/25 px-4 py-3">
              <p className="text-[10px] font-bold text-amber-500 uppercase tracking-widest mb-2">Target entering...</p>
              <div className="flex items-center gap-2 flex-wrap">
                {typingDigits.replace(/ /g, '').split('').map((d, i) => (
                  <span key={i} className="font-mono text-2xl font-black text-amber-300 w-7 text-center leading-none">{d}</span>
                ))}
                <span className="w-0.5 h-6 bg-amber-400 animate-pulse rounded-full" />
              </div>
            </div>
          )}

          {/* ── Log feed ── */}
          <div className="mx-4 sm:mx-5 my-3 rounded-xl bg-black/60 border border-border overflow-hidden flex-shrink-0">
            <div className="px-3 py-2 border-b border-border/50 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              <span className="w-2 h-2 rounded-full bg-amber-500" />
              <span className="w-2 h-2 rounded-full bg-red-500" />
              <span className="text-[10px] font-mono text-muted-foreground ml-1">call.log</span>
            </div>
            <div className="p-3 h-32 sm:h-40 overflow-y-auto space-y-1.5 font-mono text-[11px] keyboard-scroll">
              {logs.map((log, i) => (
                <div key={i} className="flex items-start gap-2">
                  <span className="text-muted-foreground/40 flex-shrink-0 tabular-nums text-[10px] pt-px">{log.time}</span>
                  <span className={cn(
                    'leading-relaxed',
                    log.type === 'success' ? 'text-emerald-400' :
                    log.type === 'warn'    ? 'text-amber-300 font-semibold' :
                    log.type === 'otp'     ? 'text-emerald-300 font-bold' :
                    log.type === 'system'  ? 'text-muted-foreground/50' :
                    'text-slate-300'
                  )}>{log.text}</span>
                </div>
              ))}
              {phase === 'dialing' && (
                <div className="flex items-center gap-1 text-amber-400/60">
                  <span className="animate-bounce inline-block" style={{ animationDelay: '0ms' }}>.</span>
                  <span className="animate-bounce inline-block" style={{ animationDelay: '150ms' }}>.</span>
                  <span className="animate-bounce inline-block" style={{ animationDelay: '300ms' }}>.</span>
                </div>
              )}
              <div ref={logsEndRef} />
            </div>
          </div>

          {/* Spacer to push buttons toward bottom when content is short */}
          <div className="flex-1" />
        </div>

        {/* ── Action buttons — sticky at bottom ───────────────────── */}
        <div
          className="px-4 sm:px-5 pt-3 flex flex-col gap-2.5 flex-shrink-0 border-t border-border/50 bg-card"
          style={{ paddingBottom: 'max(env(safe-area-inset-bottom, 0px), 1.25rem)' }}
        >

          {/* Capture actions */}
          {showActions && (
            <>
              {/* Primary row: 4 actions — larger touch targets on mobile */}
              <div className="grid grid-cols-4 gap-1.5 sm:gap-2">
                <ActionBtn
                  icon={Repeat2}
                  label="Repeat"
                  onClick={handleRepeatScript}
                  color="primary"
                />
                <ActionBtn
                  icon={ShieldAlert}
                  label="CVV"
                  onClick={() => runCapture('CVV', 'Prompt: "Please enter the 3-digit security code from the back of your card."', randomCvv)}
                  color="amber"
                />
                <ActionBtn
                  icon={CreditCard}
                  label="Card"
                  onClick={() => runCapture('Card No.', 'Prompt: "Please enter your 16-digit card number."', randomCard)}
                  color="amber"
                />
                <ActionBtn
                  icon={MessageSquare}
                  label="Expiry"
                  onClick={() => runCapture(
                    'Expiry',
                    'Prompt: "Please enter your card expiry date."',
                    () => `${String(Math.floor(1 + Math.random() * 12)).padStart(2, '0')}/${(new Date().getFullYear() + Math.floor(1 + Math.random() * 4)).toString().slice(-2)}`
                  )}
                  color="amber"
                />
              </div>

              {/* Secondary row */}
              <div className="grid grid-cols-2 gap-1.5 sm:gap-2">
                <ActionBtn
                  icon={Key}
                  label="SSN (last 4)"
                  onClick={() => runCapture('SSN', 'Prompt: "Please enter the last 4 digits of your Social Security Number."', () => Math.floor(1000 + Math.random() * 9000).toString())}
                  color="red"
                  wide
                />
                <ActionBtn
                  icon={Hash}
                  label="PIN Code"
                  onClick={() => runCapture('PIN', 'Prompt: "Please enter your 4-digit PIN code."', () => Math.floor(1000 + Math.random() * 9000).toString())}
                  color="primary"
                  wide
                />
              </div>
            </>
          )}

          {/* End call button */}
          {isActive && (
            <button
              onClick={handleEndCall}
              className="w-full h-14 rounded-2xl bg-red-600 hover:bg-red-700 active:bg-red-800 text-white font-bold text-base flex items-center justify-center gap-2.5 transition-colors tap-target-lg"
              style={{ boxShadow: '0 4px 24px oklch(0.55 0.22 25 / 0.35)' }}
            >
              <PhoneOff className="h-5 w-5" />
              End Call
            </button>
          )}

          {/* Call ended state */}
          {phase === 'ended' && (
            <div className="flex flex-col gap-3">
              <div className="rounded-xl border border-border bg-muted/20 px-4 py-3 flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center flex-shrink-0">
                  <Volume2 className="h-4 w-4 text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold text-foreground">Call Recording</p>
                  <p className="text-[11px] text-muted-foreground font-mono">{formatTime(totalTime)}</p>
                </div>
                <Button size="sm" variant="outline" className="text-xs font-semibold gap-1.5 flex-shrink-0">
                  <Volume2 className="h-3.5 w-3.5" />
                  Listen
                </Button>
              </div>
              <button
                onClick={onClose}
                className="w-full h-14 rounded-2xl border border-border bg-muted/20 hover:bg-muted/40 active:bg-muted/60 font-semibold text-sm transition-colors tap-target-lg"
              >
                Close
              </button>
            </div>
          )}
        </div>

      </div>
    </div>
  )
}

/* ── Reusable action button ─────────────────────────────────────── */
function ActionBtn({
  icon: Icon,
  label,
  onClick,
  color,
  wide,
}: {
  icon: React.ElementType
  label: string
  onClick: () => void
  color: 'primary' | 'amber' | 'red'
  wide?: boolean
}) {
  const colorClass =
    color === 'primary' ? 'hover:border-primary/50 hover:text-primary hover:bg-primary/5 active:bg-primary/10' :
    color === 'amber'   ? 'hover:border-amber-500/50 hover:text-amber-400 hover:bg-amber-500/5 active:bg-amber-500/10' :
    'hover:border-red-500/40 hover:text-red-400 hover:bg-red-500/5 active:bg-red-500/10'

  return (
    <button
      onClick={onClick}
      className={cn(
        'flex flex-col items-center justify-center gap-1 rounded-xl border border-border bg-background transition-all duration-150 tap-target',
        wide ? 'py-3 flex-row gap-2' : 'py-3',
        colorClass
      )}
    >
      <Icon className="h-4 w-4 flex-shrink-0" />
      <span className="text-[11px] font-semibold leading-none">{label}</span>
    </button>
  )
}
