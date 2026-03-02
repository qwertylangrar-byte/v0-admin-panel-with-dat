'use client'

import { useState, useEffect, useRef } from 'react'
import * as React from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useRouter, usePathname } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import {
  ArrowRight, Zap, Shield, Clock, UserCircle, Menu, X,
  ChevronRight, Check, MessageSquare, Cloud, FileCode2,
  Landmark, Nfc, CreditCard, Webhook, TrendingUp, ShoppingBag,
  Radio, Mail, Globe, Activity,
} from 'lucide-react'
import { AuthModal } from '@/components/auth-modal'
import { getCurrentSession, refreshSession, type AuthUser } from '@/lib/auth-store'

/* ── Country data ─────────────────────────────────────── */
type Country = { code: string; name: string }
const COUNTRIES: Country[] = [
  { code: 'US', name: 'United States' }, { code: 'DE', name: 'Germany' },
  { code: 'JP', name: 'Japan' },         { code: 'BR', name: 'Brazil' },
  { code: 'GB', name: 'United Kingdom' },{ code: 'AU', name: 'Australia' },
  { code: 'FR', name: 'France' },        { code: 'KR', name: 'South Korea' },
  { code: 'IN', name: 'India' },         { code: 'AE', name: 'UAE' },
  { code: 'SG', name: 'Singapore' },     { code: 'TR', name: 'Turkey' },
  { code: 'CA', name: 'Canada' },        { code: 'IT', name: 'Italy' },
  { code: 'ES', name: 'Spain' },         { code: 'NL', name: 'Netherlands' },
  { code: 'SE', name: 'Sweden' },        { code: 'NO', name: 'Norway' },
  { code: 'CH', name: 'Switzerland' },   { code: 'PL', name: 'Poland' },
  { code: 'ZA', name: 'South Africa' },  { code: 'NG', name: 'Nigeria' },
  { code: 'MX', name: 'Mexico' },        { code: 'TH', name: 'Thailand' },
  { code: 'MY', name: 'Malaysia' },      { code: 'ID', name: 'Indonesia' },
  { code: 'EG', name: 'Egypt' },         { code: 'IE', name: 'Ireland' },
  { code: 'NZ', name: 'New Zealand' },   { code: 'PT', name: 'Portugal' },
  { code: 'AR', name: 'Argentina' },     { code: 'CL', name: 'Chile' },
]

/* ── Particle canvas ──────────────────────────────────── */
function ParticleField({ count = 40 }: { count?: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const canvas = canvasRef.current; if (!canvas) return
    const ctx = canvas.getContext('2d'); if (!ctx) return
    const resize = () => { canvas.width = canvas.offsetWidth; canvas.height = canvas.offsetHeight }
    resize(); window.addEventListener('resize', resize)
    const pts = Array.from({ length: count }, () => ({
      x: Math.random() * canvas.width, y: Math.random() * canvas.height,
      vx: (Math.random() - 0.5) * 0.16, vy: (Math.random() - 0.5) * 0.16,
      r: Math.random() * 1.2 + 0.4, a: Math.random() * 0.28 + 0.05, p: Math.random() * Math.PI * 2,
    }))
    let raf: number
    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      pts.forEach(p => {
        p.p += 0.008; p.x += p.vx; p.y += p.vy
        if (p.x < 0) p.x = canvas.width; if (p.x > canvas.width) p.x = 0
        if (p.y < 0) p.y = canvas.height; if (p.y > canvas.height) p.y = 0
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2)
      ctx.fillStyle = `oklch(0.72 0.17 158 / ${(p.a * (0.7 + 0.3 * Math.sin(p.p))).toFixed(3)})`
        ctx.fill()
      })
      for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) {
        const dx = pts[i].x - pts[j].x, dy = pts[i].y - pts[j].y, d = Math.sqrt(dx*dx+dy*dy)
        if (d < 100) { ctx.beginPath(); ctx.moveTo(pts[i].x, pts[i].y); ctx.lineTo(pts[j].x, pts[j].y); ctx.strokeStyle = `oklch(0.72 0.17 158 / ${(0.07*(1-d/100)).toFixed(3)})`; ctx.lineWidth = 0.5; ctx.stroke() }
      }
      raf = requestAnimationFrame(draw)
    }
    draw()
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', resize) }
  }, [count])
  return <canvas ref={canvasRef} className="absolute inset-0 w-full h-full pointer-events-none" />
}

/* ── useReveal ────────────────────────────────────────── */
function useReveal(delay = 0) {
  const [visible, setVisible] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = ref.current; if (!el) return
    const obs = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { setTimeout(() => setVisible(true), delay); obs.disconnect() }
    }, { threshold: 0.06 })
    obs.observe(el); return () => obs.disconnect()
  }, [delay])
  return { ref, visible }
}

/* ── Floating country chips ──────────────────────────── */
function FloatingCountries() {
  const chipRefs = useRef<(HTMLDivElement | null)[]>([])
  const rafRef = useRef<number>(0)
  const scaleRef = useRef(1)
  const N = COUNTRIES.length
  const orbits = useRef(COUNTRIES.map((_, i) => ({
    rx: 95 + (i % 5) * 40 + (i * 11) % 22,
    ry: 36 + (i % 5) * 20 + (i * 6) % 16,
    speed: (0.09 + (i * 0.022) % 0.14) * (i % 2 === 0 ? 1 : -1),
    phase: i * 2.399963,
    yShift: -110 + (i * 43) % 220,
  }))).current

  useEffect(() => {
    const upd = () => { scaleRef.current = window.innerWidth < 640 ? 0.5 : window.innerWidth < 1024 ? 0.7 : 1 }
    upd(); window.addEventListener('resize', upd)
    const t0 = performance.now()
    function tick(now: number) {
      const el = (now - t0) / 1000, s = scaleRef.current
      for (let i = 0; i < N; i++) {
        const c = chipRefs.current[i]; if (!c) continue
        const o = orbits[i], a = o.phase + el * o.speed
        c.style.transform = `translate(${(o.rx * Math.cos(a) * s).toFixed(1)}px, ${((o.ry * Math.sin(a) + o.yShift) * s).toFixed(1)}px) scale(${((0.75 + 0.25 * (Math.cos(a)+1)/2) * (s < 1 ? 0.85 : 1)).toFixed(3)})`
        c.style.opacity = (0.3 + 0.7 * (Math.cos(a)+1)/2).toFixed(3)
      }
      rafRef.current = requestAnimationFrame(tick)
    }
    rafRef.current = requestAnimationFrame(tick)
    return () => { cancelAnimationFrame(rafRef.current); window.removeEventListener('resize', upd) }
  }, [N, orbits])

  return (
    <div className="relative select-none w-[200px] h-[180px] sm:w-[320px] sm:h-[280px] lg:w-[520px] lg:h-[460px]" style={{ flexShrink: 0 }}>
      <div className="absolute pointer-events-none rounded-full" style={{ width: 200, height: 200, top: '50%', left: '50%', transform: 'translate(-50%,-50%)', background: 'radial-gradient(circle, oklch(0.72 0.17 158 / 0.12) 0%, transparent 70%)', filter: 'blur(50px)' }} />
      {COUNTRIES.map((c, i) => (
        <div key={c.code} ref={el => { chipRefs.current[i] = el }} className="absolute pointer-events-none will-change-transform" style={{ top: '50%', left: '50%', translate: '-50% -50%' }}>
          <div className="inline-flex items-center gap-1.5 px-2 py-1 sm:px-2.5 sm:py-1.5 rounded-lg" style={{ background: 'linear-gradient(135deg, oklch(0.13 0.007 25 / 0.95), oklch(0.10 0.007 25 / 0.98))', border: '1px solid oklch(0.25 0.008 25 / 0.5)', backdropFilter: 'blur(14px)', whiteSpace: 'nowrap', fontWeight: 600, color: 'oklch(0.88 0.005 60)', boxShadow: '0 1px 8px oklch(0 0 0 / 0.4)' }}>
            <img src={`https://flagcdn.com/24x18/${c.code.toLowerCase()}.png`} alt={c.name} width={14} height={10} className="rounded-sm block flex-shrink-0" />
            <span className="text-[9px] sm:text-[11px]">{c.name}</span>
          </div>
        </div>
      ))}
    </div>
  )
}

/* ── NavItem (pill nav) ──�������������������───────────────────────────── */
function NavItem({ href, children, onClick, active }: { href?: string; children: React.ReactNode; onClick?: () => void; active?: boolean }) {
  const cls = cn(
    'relative px-4 py-1.5 text-[11px] font-bold tracking-widest uppercase rounded-xl transition-all duration-200',
    active
      ? 'text-foreground'
      : 'text-muted-foreground hover:text-foreground'
  )
  const bg = active ? (
    <span className="absolute inset-0 rounded-xl pointer-events-none"
      style={{ background: 'linear-gradient(135deg, oklch(0.72 0.17 158 / 0.14), oklch(0.65 0.18 248 / 0.08))', border: '1px solid oklch(0.72 0.17 158 / 0.22)' }} />
  ) : null
  const inner = <>{bg}<span className="relative">{children}</span></>
  if (href) return <Link href={href} className={cls}>{inner}</Link>
  return <button onClick={onClick} className={cls}>{inner}</button>
}


function NavLink({ href, children, onClick, active }: { href?: string; children: React.ReactNode; onClick?: () => void; active?: boolean }) {
  const cls = cn(
    'relative text-[11px] font-bold tracking-widest uppercase transition-all duration-200 px-1 py-0.5 group',
    active ? 'text-foreground' : 'text-muted-foreground hover:text-foreground'
  )
  const inner = (
    <>
      {children}
      <span className={cn(
        'absolute -bottom-0.5 left-0 h-px w-full rounded-full transition-all duration-300 origin-left',
        active
          ? 'scale-x-100 opacity-100'
          : 'scale-x-0 opacity-0 group-hover:scale-x-100 group-hover:opacity-60'
      )} style={{ background: 'linear-gradient(to right, oklch(0.72 0.17 158), oklch(0.65 0.18 248))' }} />
    </>
  )
  if (href) return <Link href={href} className={cls}>{inner}</Link>
  return <button onClick={onClick} className={cls}>{inner}</button>
}

/* ── Section helpers ──────────────────────────────────── */
function SectionLabel({ label, delay }: { label: string; delay: number }) {
  const { ref, visible } = useReveal(delay)
  return (
    <div ref={ref} className={cn('transition-all duration-500 mb-2', visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3')}>
      <div className="inline-flex items-center gap-2">
        <div className="h-px w-5" style={{ background: 'linear-gradient(to right, oklch(0.72 0.17 158), oklch(0.65 0.18 248))' }} />
        <span className="text-[10px] font-black uppercase tracking-[0.22em] text-gradient-primary">{label}</span>
      </div>
    </div>
  )
}
function SectionHeading({ text, delay }: { text: React.ReactNode; delay: number }) {
  const { ref, visible } = useReveal(delay)
  return (
    <div ref={ref} className={cn('transition-all duration-500 mb-2', visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4')}>
      <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black tracking-tighter text-balance leading-[1.05]">{text}</h2>
    </div>
  )
}
function SectionSub({ text, delay }: { text: string; delay: number }) {
  const { ref, visible } = useReveal(delay)
  return (
    <div ref={ref} className={cn('transition-all duration-500 mb-8', visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3')}>
      <p className="text-sm text-foreground/70 max-w-lg leading-relaxed">{text}</p>
    </div>
  )
}

/* ── API services data ────────────────────────────────── */
const API_SERVICES = [
  { Icon: MessageSquare, name: 'Social Media',     desc: 'Instagram, TikTok, Telegram & more' },
  { Icon: Cloud,         name: 'Cloud Services',   desc: 'AWS, Google, Azure OTP bypass'      },
  { Icon: Landmark,      name: 'Banks',            desc: 'Banking & financial institutions'   },
  { Icon: CreditCard,    name: 'Payment Services', desc: 'Stripe, PayPal, crypto wallets'     },
  { Icon: Webhook,       name: 'Payment Gateway',  desc: 'Gateway-level OTP interception'     },
  { Icon: Nfc,           name: 'NFC Mode',         desc: 'Contactless payment emulation'      },
  { Icon: TrendingUp,    name: 'Brokerage',        desc: 'Trading platforms & brokers'        },
  { Icon: ShoppingBag,   name: 'Stores',           desc: 'E-commerce & retail OTP'            },
  { Icon: Radio,         name: 'Carriers',         desc: 'Mobile carrier verification'        },
  { Icon: Mail,          name: 'Email',            desc: 'Email-based OTP capture'            },
  { Icon: FileCode2,     name: 'Custom Script',    desc: 'Bring your own call flow'           },
]

/* ── BentoGrid ─��─��────────────────────────────────────── */
const FLAG_CODES = ['US','DE','GB','FR','JP','BR','AU','IN','AE','SG','TR','CA','IT','ES','NL','KR','SE','CH','PL','MX']

function FlagChip({ code, index }: { code: string; index: number }) {
  return (
    <div
      className="group/f relative flex items-center gap-1.5 px-2 py-1 rounded-lg border border-border/50 bg-card hover:border-border hover:bg-secondary hover:-translate-y-0.5 hover:shadow-md transition-all duration-200 cursor-default"
      style={{ animationDelay: `${index * 40}ms` }}
    >
      <img
        src={`https://flagcdn.com/24x18/${code.toLowerCase()}.png`}
        alt={code}
        width={16}
        height={12}
        className="rounded-sm flex-shrink-0"
      />
      <span className="text-[10px] font-semibold text-foreground/60 group-hover/f:text-foreground/90 transition-colors duration-200">{code}</span>
    </div>
  )
}

function BentoGrid() {
  const { ref: rA, visible: vA } = useReveal(0)
  const { ref: rB, visible: vB } = useReveal(60)
  const { ref: rC, visible: vC } = useReveal(120)
  const { ref: rD, visible: vD } = useReveal(180)
  const { ref: rE, visible: vE } = useReveal(240)

  // Static delivery display
  const deliveryMs = 1200

  // Animated live request ticker
  const [requestCount, setRequestCount] = React.useState(10482)
  React.useEffect(() => {
    const t = setInterval(() => setRequestCount(c => c + Math.floor(Math.random() * 7) + 1), 900)
    return () => clearInterval(t)
  }, [])

  const cardBase = 'relative rounded-2xl border border-border/50 bg-card overflow-hidden group transition-all duration-500'

  // Speed bar segments (mock latency history)
  const speedHistory = [38,42,31,45,29,38,52,34,41,28,37,48,33,40,36,44,30,39,47,35,42,31,38,44,36,41,29,37]

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">

      {/* A: Speed — 2 cols */}
      <div ref={rA} className={cn(cardBase, 'lg:col-span-2 p-6 transition-all duration-700', vA ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8')}
        style={{ background: 'linear-gradient(145deg, oklch(0.135 0.008 248) 0%, oklch(0.12 0.006 240) 100%)' }}>
        {/* Top accent line */}
        <div className="absolute inset-x-0 top-0 h-[2px]" style={{ background: 'linear-gradient(to right, transparent, oklch(0.65 0.18 248 / 0.8), oklch(0.68 0.16 192 / 0.5), transparent)' }} />
        {/* Big BG icon */}
        <Zap className="absolute right-4 bottom-3 h-36 w-36 transition-all duration-700 group-hover:scale-110 group-hover:rotate-6" style={{ color: 'oklch(0.65 0.18 248 / 0.05)' }} />

        <div className="flex items-start justify-between gap-4">
          <div>
            {/* Icon */}
            <div className="w-11 h-11 rounded-2xl flex items-center justify-center mb-4" style={{ background: 'linear-gradient(135deg, oklch(0.65 0.18 248 / 0.20), oklch(0.68 0.16 192 / 0.12))', border: '1px solid oklch(0.65 0.18 248 / 0.35)', boxShadow: '0 0 20px oklch(0.65 0.18 248 / 0.15)' }}>
              <Zap className="h-5 w-5" style={{ color: 'oklch(0.72 0.18 248)' }} />
            </div>
            <h3 className="text-lg font-black tracking-tight text-foreground mb-1">Lightning Fast Delivery</h3>
            <p className="text-sm text-foreground/55 max-w-xs leading-relaxed">
              Globally optimised infrastructure with real-time routing and zero queue.
            </p>
          </div>

          {/* Live delivery timer */}
          <div className="flex-shrink-0 text-right">
            <p className="text-[9px] font-black uppercase tracking-widest text-foreground/30 mb-1">Last delivery</p>
            <div className="tabular-nums font-black text-3xl leading-none transition-all duration-700" style={{ color: 'oklch(0.72 0.18 248)', textShadow: '0 0 28px oklch(0.65 0.18 248 / 0.5)' }}>
              {(deliveryMs / 1000).toFixed(2)}
              <span className="text-base font-bold text-foreground/40 ml-0.5">s</span>
            </div>
            <div className="flex items-center justify-end gap-1 mt-1">
              <span className="relative flex h-1.5 w-1.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75" style={{ background: 'oklch(0.72 0.18 248)' }} />
                <span className="relative inline-flex rounded-full h-1.5 w-1.5" style={{ background: 'oklch(0.72 0.18 248)' }} />
              </span>
              <span className="text-[9px] font-bold uppercase tracking-wider" style={{ color: 'oklch(0.72 0.18 248 / 0.65)' }}>Live</span>
            </div>
          </div>
        </div>

        {/* Speed history bars */}
        <div className="mt-5">
          <div className="flex items-end gap-[3px] h-10">
            {speedHistory.map((v, i) => (
              <div key={i} className="flex-1 rounded-sm transition-all duration-300 hover:opacity-100" style={{ height: `${(v / 55) * 100}%`, background: `linear-gradient(to top, oklch(0.65 0.18 248 / 0.5), oklch(0.68 0.16 192 / 0.35))`, opacity: 0.55 + (i / speedHistory.length) * 0.45 }} />
            ))}
          </div>
          <div className="flex items-center justify-between mt-1.5">
            <span className="text-[9px] text-foreground/25 font-mono">28-req history</span>
            <span className="text-[9px] font-bold" style={{ color: 'oklch(0.72 0.18 248 / 0.5)' }}>avg 3.8s</span>
          </div>
        </div>

        {/* Tags */}
        <div className="flex flex-wrap gap-2 mt-4">
          {[{ label: 'Instant delivery', icon: Zap }, { label: 'Zero queue', icon: Activity }, { label: 'Global CDN', icon: Globe }].map(({ label, icon: Icon }) => (
            <span key={label} className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider" style={{ background: 'oklch(0.65 0.18 248 / 0.10)', border: '1px solid oklch(0.65 0.18 248 / 0.20)', color: 'oklch(0.72 0.16 248)' }}>
              <Icon className="h-2.5 w-2.5" />{label}
            </span>
          ))}
        </div>
      </div>

      {/* B: Security — 1 col */}
      <div ref={rB} className={cn(cardBase, 'p-6 transition-all duration-700', vB ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8')}
        style={{ background: 'linear-gradient(145deg, oklch(0.135 0.008 78) 0%, oklch(0.12 0.005 240) 100%)' }}>
        <div className="absolute inset-x-0 top-0 h-[2px]" style={{ background: 'linear-gradient(to right, transparent, oklch(0.78 0.18 78 / 0.8), oklch(0.72 0.19 50 / 0.5), transparent)' }} />
        <Shield className="absolute right-3 bottom-3 h-28 w-28 transition-all duration-700 group-hover:scale-110" style={{ color: 'oklch(0.78 0.18 78 / 0.05)' }} />

        <div className="w-11 h-11 rounded-2xl flex items-center justify-center mb-4" style={{ background: 'linear-gradient(135deg, oklch(0.78 0.18 78 / 0.20), oklch(0.72 0.19 50 / 0.12))', border: '1px solid oklch(0.78 0.18 78 / 0.35)', boxShadow: '0 0 20px oklch(0.78 0.18 78 / 0.15)' }}>
          <Shield className="h-5 w-5" style={{ color: 'oklch(0.80 0.17 78)' }} />
        </div>
        <h3 className="text-lg font-black tracking-tight text-foreground mb-1">Bank-Level Security</h3>
        <p className="text-sm text-foreground/55 leading-relaxed mb-5">TLS 1.3 end-to-end. Zero logs, zero traces. Your data never exists on our servers.</p>

        {/* Security feature rows with animated checks */}
        <div className="space-y-2.5">
          {[
            { label: 'TLS 1.3 on all connections', pct: 100 },
            { label: 'Zero data retention',         pct: 100 },
            { label: 'Anonymous sessions',           pct: 100 },
          ].map(({ label, pct }) => (
            <div key={label} className="space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-xs text-foreground/65 flex items-center gap-1.5">
                  <div className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: 'oklch(0.80 0.17 78)' }} />
                  {label}
                </span>
                <span className="text-[10px] font-black" style={{ color: 'oklch(0.80 0.17 78)' }}>{pct}%</span>
              </div>
              <div className="h-0.5 rounded-full bg-border/30">
                <div className="h-full rounded-full transition-all duration-1000" style={{ width: `${pct}%`, background: 'linear-gradient(to right, oklch(0.78 0.18 78), oklch(0.72 0.19 50))' }} />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* C: API Services — 2 cols */}
      <div ref={rC} className={cn(cardBase, 'lg:col-span-2 p-6 transition-all duration-700', vC ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8')}
        style={{ background: 'linear-gradient(145deg, oklch(0.135 0.006 192) 0%, oklch(0.12 0.004 240) 100%)' }}>
        <div className="absolute inset-x-0 top-0 h-[2px]" style={{ background: 'linear-gradient(to right, transparent, oklch(0.68 0.16 192 / 0.8), oklch(0.72 0.17 158 / 0.5), transparent)' }} />

        <div className="flex items-start justify-between mb-5">
          <div>
            <p className="text-[9px] font-black uppercase tracking-[0.2em] mb-1" style={{ color: 'oklch(0.68 0.16 192 / 0.70)' }}>API Coverage</p>
            <h3 className="text-lg font-black tracking-tight text-foreground">11 Service Categories</h3>
          </div>
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full" style={{ background: 'oklch(0.68 0.16 192 / 0.12)', border: '1px solid oklch(0.68 0.16 192 / 0.25)' }}>
            <span className="relative flex h-1.5 w-1.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-60" style={{ background: 'oklch(0.68 0.16 192)' }} />
              <span className="relative inline-flex rounded-full h-1.5 w-1.5" style={{ background: 'oklch(0.68 0.16 192)' }} />
            </span>
            <span className="text-[9px] font-bold uppercase tracking-wider" style={{ color: 'oklch(0.68 0.16 192)' }}>All Included</span>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
          {API_SERVICES.map(({ Icon, name, desc }, i) => (
            <div
              key={name}
              className="group/s relative flex items-center gap-2.5 p-2.5 rounded-xl border transition-all duration-200 cursor-default overflow-hidden"
              style={{ borderColor: 'oklch(0.68 0.16 192 / 0.15)', background: 'oklch(0.10 0.004 240 / 0.60)', transitionDelay: `${i * 20}ms` }}
              onMouseEnter={e => { (e.currentTarget as HTMLElement).style.borderColor = 'oklch(0.68 0.16 192 / 0.45)'; (e.currentTarget as HTMLElement).style.background = 'oklch(0.68 0.16 192 / 0.08)' }}
              onMouseLeave={e => { (e.currentTarget as HTMLElement).style.borderColor = 'oklch(0.68 0.16 192 / 0.15)'; (e.currentTarget as HTMLElement).style.background = 'oklch(0.10 0.004 240 / 0.60)' }}
            >
              <div className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 transition-all duration-200 group-hover/s:scale-110" style={{ background: 'oklch(0.68 0.16 192 / 0.12)', border: '1px solid oklch(0.68 0.16 192 / 0.20)' }}>
                <Icon className="h-3.5 w-3.5" style={{ color: 'oklch(0.68 0.16 192 / 0.80)' }} />
              </div>
              <div className="min-w-0">
                <p className="text-[11px] font-bold text-foreground/80 leading-none truncate">{name}</p>
                <p className="text-[9px] text-foreground/35 leading-snug line-clamp-1 mt-0.5">{desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* D: Uptime — 1 col */}
      <div ref={rD} className={cn(cardBase, 'p-6 flex flex-col transition-all duration-700', vD ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8')}
        style={{ background: 'linear-gradient(145deg, oklch(0.135 0.010 158) 0%, oklch(0.12 0.005 240) 100%)' }}>
        <div className="absolute inset-x-0 top-0 h-[2px]" style={{ background: 'linear-gradient(to right, transparent, oklch(0.72 0.17 158 / 0.9), oklch(0.68 0.16 192 / 0.5), transparent)' }} />

        {/* Live requests counter */}
        <div className="flex items-center justify-between mb-4">
          <p className="text-[9px] font-black uppercase tracking-[0.2em]" style={{ color: 'oklch(0.72 0.17 158 / 0.65)' }}>Availability</p>
          <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-full" style={{ background: 'oklch(0.72 0.17 158 / 0.10)', border: '1px solid oklch(0.72 0.17 158 / 0.25)' }}>
            <span className="relative flex h-1.5 w-1.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-60 bg-primary" />
              <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-primary" />
            </span>
            <span className="text-[9px] font-black text-primary tabular-nums">{requestCount.toLocaleString('en-US')} req</span>
          </div>
        </div>

        {/* Big percentage */}
        <div className="mb-1">
          <div className="font-black tabular-nums leading-none" style={{ fontSize: 'clamp(3.2rem, 8vw, 4.5rem)', background: 'linear-gradient(135deg, oklch(0.76 0.19 158), oklch(0.68 0.16 192))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text', filter: 'drop-shadow(0 0 28px oklch(0.72 0.17 158 / 0.4))' }}>99.9%</div>
        </div>
        <p className="text-xs text-foreground/50 mb-1">Guaranteed SLA · 24/7 Telegram support.</p>
        <p className="text-[10px] font-bold mb-4" style={{ color: 'oklch(0.72 0.17 158 / 0.60)' }}>Last 12 months uptime</p>

        {/* Uptime bars */}
        <div className="mt-auto">
          <div className="flex gap-[2px]">
            {Array.from({ length: 28 }).map((_, i) => (
              <div key={i} className="flex-1 h-2 rounded-sm transition-all duration-300 hover:scale-y-125 cursor-default"
                style={i < 27
                  ? { background: `linear-gradient(to top, oklch(0.72 0.17 158 / ${0.45 + (i / 27) * 0.55}), oklch(0.68 0.16 192 / ${0.35 + (i / 27) * 0.45}))` }
                  : { background: 'oklch(0.22 0.007 240 / 0.50)' }}
              />
            ))}
          </div>
          <p className="text-[9px] text-foreground/20 mt-1.5 font-mono">28-day history · 0 incidents</p>
        </div>
      </div>

      {/* E: Coverage — full width */}
      <div ref={rE} className={cn(cardBase, 'lg:col-span-3 p-6 transition-all duration-700', vE ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8')}
        style={{ background: 'linear-gradient(145deg, oklch(0.13 0.006 240) 0%, oklch(0.115 0.004 240) 100%)' }}>
        <div className="absolute inset-x-0 top-0 h-[2px]" style={{ background: 'linear-gradient(to right, transparent, oklch(0.72 0.17 158 / 0.4), oklch(0.65 0.18 248 / 0.4), oklch(0.78 0.18 78 / 0.4), transparent)' }} />

        <div className="flex flex-col sm:flex-row sm:items-center gap-6">
          {/* Stats */}
          <div className="flex-shrink-0 sm:border-r sm:border-border/30 sm:pr-6 flex sm:flex-col gap-5 sm:gap-3">
            <div>
              <p className="text-[9px] font-black uppercase tracking-[0.2em] text-foreground/30 mb-1">Global Coverage</p>
              <div className="flex items-baseline gap-1.5">
                <span className="text-4xl font-black tabular-nums leading-none" style={{ background: 'linear-gradient(135deg, oklch(0.76 0.19 158), oklch(0.68 0.18 248))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>50+</span>
                <span className="text-[10px] font-bold uppercase tracking-widest text-foreground/35">Countries</span>
              </div>
            </div>

          </div>

          {/* Flags */}
          <div className="flex flex-wrap gap-1.5 flex-1">
            {FLAG_CODES.map((code, i) => (
              <FlagChip key={code} code={code} index={i} />
            ))}
            <div className="flex items-center gap-1 px-3 py-1 rounded-lg border hover:-translate-y-0.5 transition-all duration-200 cursor-default" style={{ borderColor: 'oklch(0.72 0.17 158 / 0.30)', background: 'oklch(0.72 0.17 158 / 0.08)' }}>
              <span className="text-[10px] font-bold text-primary">+30 more</span>
            </div>
          </div>
        </div>
      </div>

    </div>
  )
}

/* ── CTA Card ─────────────────────────────────────────── */
function CtaCard({ onDashboard }: { onDashboard: () => void }) {
  const { ref, visible } = useReveal(0)
  return (
    <div ref={ref} className={cn(
      'relative rounded-2xl border overflow-hidden transition-all duration-700',
      visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
    )} style={{ borderColor: 'oklch(0.72 0.17 158 / 0.25)', background: 'linear-gradient(145deg, oklch(0.135 0.006 240) 0%, oklch(0.12 0.008 220) 100%)' }}>
      <div className="absolute top-0 inset-x-0 h-px animate-shimmer" style={{ background: 'linear-gradient(90deg, transparent, oklch(0.72 0.17 158 / 0.6), oklch(0.65 0.18 248 / 0.4), transparent)' }} />
      <div className="absolute inset-0 pointer-events-none" style={{ background: 'radial-gradient(ellipse 50% 70% at 80% 30%, oklch(0.72 0.17 158 / 0.07) 0%, transparent 65%), radial-gradient(ellipse 30% 50% at 20% 70%, oklch(0.65 0.18 248 / 0.05) 0%, transparent 65%)' }} />
        <div className="relative p-6 sm:p-8 lg:p-12 text-center">
        <div className="absolute top-3 left-3 w-4 h-4 border-l border-t" style={{ borderColor: 'oklch(0.72 0.17 158 / 0.30)' }} />
        <div className="absolute top-3 right-3 w-4 h-4 border-r border-t" style={{ borderColor: 'oklch(0.65 0.18 248 / 0.30)' }} />
        <div className="absolute bottom-3 left-3 w-4 h-4 border-l border-b" style={{ borderColor: 'oklch(0.78 0.18 78 / 0.30)' }} />
        <div className="absolute bottom-3 right-3 w-4 h-4 border-r border-b" style={{ borderColor: 'oklch(0.68 0.16 192 / 0.30)' }} />
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full mb-5" style={{ border: '1px solid oklch(0.72 0.17 158 / 0.35)', background: 'oklch(0.72 0.17 158 / 0.10)' }}>
          <span className="relative flex h-1.5 w-1.5"><span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-60" /><span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-primary" /></span>
          <span className="text-[10px] font-bold text-primary uppercase tracking-widest">Get Started Today</span>
        </div>
        <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black tracking-tighter mb-4 text-balance">
          Ready for Premium<br /><span className="text-gradient-primary">OTP Service?</span>
        </h2>
        <p className="text-sm text-muted-foreground max-w-md mx-auto mb-7 leading-relaxed">
          Instant activation, no setup required.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link href="/payment">
<Button size="lg" className="relative overflow-hidden text-primary-foreground font-bold text-sm px-9 h-11 gap-2 group w-full sm:w-auto border-0 transition-all duration-300 hover:scale-[1.03]" style={{ background: 'linear-gradient(135deg, oklch(0.72 0.17 158) 0%, oklch(0.68 0.16 192) 50%, oklch(0.65 0.18 248) 100%)', boxShadow: '0 0 28px oklch(0.72 0.17 158 / 0.40)' }}>
  <span className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300" style={{ background: 'linear-gradient(135deg, oklch(0.76 0.19 158) 0%, oklch(0.72 0.17 192) 50%, oklch(0.68 0.19 248) 100%)' }} />
  <span className="relative">View Pricing</span>
  <ArrowRight className="h-3.5 w-3.5 relative group-hover:translate-x-1 transition-transform duration-200" />
</Button>
          </Link>
          <Link href="/about">
            <Button size="lg" variant="outline" className="border-border/60 hover:border-primary/50 font-bold text-sm px-9 h-11 hover:bg-primary/5 hover:text-primary transition-all duration-300 w-full sm:w-auto">
              Learn More
            </Button>
          </Link>
        </div>
      </div>
    </div>
  )
}

/* ═══════════════════════════════════════════════════════
   PAGE
   ═══════════════════════════════════════════════════════ */
export default function HomePage() {
  const router = useRouter()
  const pathname = usePathname()
  const [user, setUser] = useState<AuthUser | null>(null)
  const [authOpen, setAuthOpen] = useState(false)
  const [authReason, setAuthReason] = useState('')
  const [authTarget, setAuthTarget] = useState<'dashboard' | 'partnership'>('dashboard')
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [heroVisible, setHeroVisible] = useState(false)

  useEffect(() => {
    refreshSession().then(session => setUser(session))
    const t = setTimeout(() => setHeroVisible(true), 80)
    const onScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', onScroll)
    return () => { clearTimeout(t); window.removeEventListener('scroll', onScroll) }
  }, [])

  const [authMode, setAuthMode] = useState<'login' | 'register'>('login')

  const openAuth = (reason: string, target: 'dashboard' | 'partnership', mode: 'login' | 'register' = 'login') => {
    setAuthMode(mode); setAuthReason(reason); setAuthTarget(target); setAuthOpen(true)
  }
  const handleDashboard = () => {
    if (!user) return openAuth('Sign in to access your dashboard.', 'dashboard')
    router.push('/dashboard')
  }
  const handlePartnership = () => {
    if (!user) return openAuth('Sign in to view partnership terms.', 'partnership')
    router.push('/partnership')
  }
  const handleAuthSuccess = () => {
    // Full page reload to ensure session cookie is sent
    window.location.href = authTarget === 'dashboard' ? '/dashboard' : '/partnership'
  }

  return (
    <div className="min-h-screen bg-background overflow-x-hidden font-sans">
      <AuthModal open={authOpen} onOpenChange={setAuthOpen} reason={authReason} onSuccess={handleAuthSuccess} initialMode={authMode} />

      {/* Grid bg */}
      <div className="fixed inset-0 pointer-events-none z-0 bg-[linear-gradient(to_right,oklch(0.3_0_0/0.04)_1px,transparent_1px),linear-gradient(to_bottom,oklch(0.3_0_0/0.04)_1px,transparent_1px)] bg-[size:44px_44px]" />
      {/* Ambient glows — green + teal + blue + amber */}
      <div className="fixed top-[-160px] right-[-60px] w-[480px] h-[480px] rounded-full pointer-events-none z-0 animate-pulse-subtle" style={{ background: 'oklch(0.72 0.17 158 / 0.07)', filter: 'blur(120px)' }} />
      <div className="fixed bottom-[-120px] left-[-50px] w-[380px] h-[380px] rounded-full pointer-events-none z-0 animate-pulse-subtle" style={{ background: 'oklch(0.65 0.18 248 / 0.06)', filter: 'blur(100px)', animationDelay: '2s' }} />
      <div className="fixed top-[40%] left-[-80px] w-[300px] h-[300px] rounded-full pointer-events-none z-0 animate-pulse-subtle" style={{ background: 'oklch(0.68 0.16 192 / 0.05)', filter: 'blur(90px)', animationDelay: '4s' }} />
      <div className="fixed top-[20%] right-[20%] w-[240px] h-[240px] rounded-full pointer-events-none z-0 animate-pulse-subtle" style={{ background: 'oklch(0.78 0.18 78 / 0.04)', filter: 'blur(80px)', animationDelay: '1.5s' }} />

      {/* ── Header ──────────────────────────��───────────── */}
      <header className={cn(
        'fixed top-0 w-full z-50 transition-all duration-500',
        scrolled
          ? 'bg-background/80 backdrop-blur-2xl border-b border-border/50 shadow-[0_1px_40px_oklch(0_0_0/0.25)]'
          : 'bg-transparent'
      )}>
        {/* Top gradient line */}
        {!scrolled && (
          <div className="absolute inset-x-0 top-0 h-px pointer-events-none"
            style={{ background: 'linear-gradient(to right, transparent 0%, oklch(0.72 0.17 158 / 0.4) 30%, oklch(0.65 0.18 248 / 0.4) 70%, transparent 100%)' }} />
        )}

        <div className="max-w-[1320px] mx-auto px-5 sm:px-8 h-[62px] flex items-center justify-between gap-6">

          {/* Logo */}
          <Link href="/" className="flex items-center gap-3 flex-shrink-0 group">
            <div className="relative">
              <img src="/images/logo.jpeg" alt="ROLF OTP" width={52} height={52} loading="eager" fetchPriority="high" className="rounded-2xl transition-transform duration-300 group-hover:scale-105" />
              <span className="absolute -inset-1 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"
                style={{ background: 'radial-gradient(circle, oklch(0.72 0.17 158 / 0.25) 0%, transparent 70%)' }} />
            </div>
            <span className="text-[15px] font-black tracking-tight select-none">
              ROLF{' '}
              <span style={{
                background: 'linear-gradient(135deg, oklch(0.76 0.19 158) 0%, oklch(0.68 0.18 248) 100%)',
                WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text',
              }}>OTP</span>
            </span>
          </Link>

          {/* Right side: nav pill + user/auth — all grouped to the right */}
          <div className="hidden md:flex items-center gap-3 flex-shrink-0 ml-auto">

            {/* Nav pill */}
            <nav>
              <div className={cn(
                'flex items-center gap-1 px-2 py-1.5 rounded-2xl border transition-all duration-500',
                scrolled
                  ? 'border-border/50 bg-muted/30'
                  : 'border-border/25 bg-background/20 backdrop-blur-md'
              )}>
                {[
                  { label: 'Home',      href: '/' },
                  { label: 'Pricing',   href: '/payment' },
                  { label: 'Dashboard', href: undefined, action: handleDashboard },
                  { label: 'About',     href: '/about' },
                  { label: 'Support',   href: '/support' },
                ].map(({ label, href, action }) => {
                  const isActive = href === '/'
                    ? pathname === '/'
                    : href ? pathname.startsWith(href) : false
                  return (
                    <NavItem key={label} href={href} onClick={action} active={isActive}>
                      {label}
                    </NavItem>
                  )
                })}
              </div>
            </nav>

            {/* Divider */}
            <div className="w-px h-5 bg-border/50" />

            {/* User / auth */}
            {user ? (
              <Link href="/account"
                className="flex items-center gap-2.5 px-3.5 py-2 rounded-xl border border-border/60 hover:border-primary/40 hover:bg-primary/5 transition-all duration-200 group"
              >
                <div className="w-6 h-6 rounded-lg flex items-center justify-center flex-shrink-0"
                  style={{ background: 'linear-gradient(135deg, oklch(0.72 0.17 158 / 0.18), oklch(0.65 0.18 248 / 0.12))', border: '1px solid oklch(0.72 0.17 158 / 0.25)' }}>
                  <UserCircle className="h-3.5 w-3.5 text-primary" />
                </div>
                <span className="text-[12px] font-semibold text-muted-foreground group-hover:text-foreground transition-colors max-w-[100px] truncate">{user.username}</span>
              </Link>
            ) : (
              <div className="flex items-center gap-2">
                <Button size="sm" variant="ghost"
                  onClick={() => openAuth('Create your account.', 'dashboard', 'register')}
                  className="font-bold text-[11px] tracking-widest uppercase px-4 h-9 text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-all duration-200">
                  Sign Up
                </Button>
                <Button size="sm"
                  onClick={() => openAuth('Sign in to get started.', 'dashboard', 'login')}
                  className="relative overflow-hidden text-primary-foreground font-bold text-[11px] tracking-widest uppercase px-5 h-9 rounded-xl border-0 group transition-all duration-300 hover:scale-[1.03]"
                  style={{ background: 'linear-gradient(135deg, oklch(0.72 0.17 158) 0%, oklch(0.65 0.18 248) 100%)', boxShadow: '0 0 18px oklch(0.72 0.17 158 / 0.30)' }}>
                  <span className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                    style={{ background: 'linear-gradient(135deg, oklch(0.78 0.19 158) 0%, oklch(0.68 0.19 248) 100%)' }} />
                  <span className="relative flex items-center gap-1.5">Sign In <ArrowRight className="h-3 w-3" /></span>
                </Button>
              </div>
            )}
          </div>

          {/* Mobile hamburger — only on small screens, never on md+ */}
          <button
            className="flex md:!hidden p-2 rounded-lg border border-border/50 text-muted-foreground hover:text-foreground hover:bg-muted/40 transition-all tap-target ml-auto"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {/* Mobile dropdown */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-background/98 backdrop-blur-2xl border-b border-border px-4 pt-1 pb-5 flex flex-col gap-0.5 animate-slide-up">
            {[{ label: 'Home', href: '/' }, { label: 'Pricing', href: '/payment' }, { label: 'About', href: '/about' }, { label: 'Support', href: '/support' }].map(l => (
              <Link key={l.label} href={l.href}
                className="text-sm font-semibold py-4 px-3 rounded-xl text-muted-foreground active:bg-muted/40 transition-colors flex items-center justify-between tap-target"
                onClick={() => setMobileMenuOpen(false)}>
                {l.label}
                <ChevronRight className="h-4 w-4 opacity-40" />
              </Link>
            ))}
            <button
              className="text-sm font-semibold py-4 px-3 rounded-xl text-left text-muted-foreground active:bg-muted/40 transition-colors flex items-center justify-between tap-target w-full"
              onClick={() => { handleDashboard(); setMobileMenuOpen(false) }}>
              Dashboard
              <ChevronRight className="h-4 w-4 opacity-40" />
            </button>
            {user ? (
              <Link href="/account"
                className="text-sm font-semibold py-4 px-3 rounded-xl text-muted-foreground active:bg-muted/40 flex items-center justify-between tap-target"
                onClick={() => setMobileMenuOpen(false)}>
                <span className="flex items-center gap-2"><UserCircle className="h-4 w-4" />{user.username}</span>
                <ChevronRight className="h-4 w-4 opacity-40" />
              </Link>
            ) : (
              <div className="flex gap-2.5 pt-2">
                <Button size="lg" variant="outline" className="flex-1 font-bold border-border/60 h-14 rounded-2xl"
                  onClick={() => { openAuth('Create your account.', 'dashboard', 'register'); setMobileMenuOpen(false) }}>
                  Sign Up
                </Button>
                <Button size="lg" className="flex-1 text-primary-foreground font-bold h-14 border-0 rounded-2xl"
                  style={{ background: 'linear-gradient(135deg, oklch(0.72 0.17 158) 0%, oklch(0.65 0.18 248) 100%)', boxShadow: '0 0 20px oklch(0.72 0.17 158 / 0.30)' }}
                  onClick={() => { openAuth('Sign in to get started.', 'dashboard', 'login'); setMobileMenuOpen(false) }}>
                  Sign In
                </Button>
              </div>
            )}
          </div>
        )}
      </header>

      <main className="relative z-10">

        {/* ── HERO ──────────────────────────────────── */}
        <section className="relative min-h-[100dvh] flex items-center justify-center px-4 sm:px-6 pt-[72px] sm:pt-20 pb-8 overflow-hidden">
          <div className="absolute inset-0 opacity-55"><ParticleField count={38} /></div>
          <div className="absolute inset-0 pointer-events-none" style={{ background: 'radial-gradient(ellipse 55% 65% at 65% 42%, oklch(0.72 0.17 158 / 0.08) 0%, transparent 60%), radial-gradient(ellipse 40% 50% at 20% 60%, oklch(0.65 0.18 248 / 0.06) 0%, transparent 60%), radial-gradient(ellipse 30% 40% at 80% 80%, oklch(0.78 0.18 78 / 0.04) 0%, transparent 60%)' }} />
          <div className="absolute top-16 left-5 w-4 h-4 border-l border-t border-primary/20" />
          <div className="absolute top-16 right-5 w-4 h-4 border-r border-t border-primary/20" />
          <div className="absolute bottom-6 left-5 w-4 h-4 border-l border-b border-primary/20" />
          <div className="absolute bottom-6 right-5 w-4 h-4 border-r border-b border-primary/20" />

          <div className="w-full max-w-7xl mx-auto grid lg:grid-cols-2 gap-4 lg:gap-10 items-center">
            {/* Left */}
            <div className="order-2 lg:order-1 text-center lg:text-left">
              {/* Badge */}
              <div className={cn('inline-flex items-center gap-2 px-4 py-2 rounded-full border mb-7 transition-all duration-700', heroVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4')} style={{ transitionDelay: '80ms', background: 'linear-gradient(135deg, oklch(0.72 0.17 158 / 0.12), oklch(0.68 0.16 192 / 0.08))', borderColor: 'oklch(0.72 0.17 158 / 0.35)' }}>
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-60" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-primary" />
                </span>
                <span className="text-[11px] font-bold uppercase tracking-widest text-gradient-primary">Premium OTP Service</span>
              </div>

              {/* Headline */}
              <h1 className={cn('text-[2.2rem] sm:text-[3rem] lg:text-[3.8rem] font-extrabold tracking-tight leading-[1.05] mb-6 text-balance transition-all duration-700', heroVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-5')} style={{ transitionDelay: '160ms' }}>
                Fast &amp; Secure
                <br />
                <span className="relative inline-block" style={{ background: 'linear-gradient(135deg, oklch(0.76 0.19 158) 0%, oklch(0.72 0.17 192) 40%, oklch(0.68 0.18 248) 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text', filter: 'drop-shadow(0 0 48px oklch(0.72 0.17 158 / 0.35))' }}>
                  OTP Activation
                  <span className="absolute inset-x-0 -bottom-1.5 h-[3px] rounded-full overflow-hidden">
                    <span className="absolute inset-0 animate-shimmer" style={{ background: 'linear-gradient(90deg, transparent 0%, oklch(0.72 0.17 158) 40%, oklch(0.65 0.18 248) 100%)' }} />
                  </span>
                </span>
              </h1>

              {/* Description */}
              <p className={cn('text-base text-foreground/65 leading-relaxed mb-9 max-w-lg mx-auto lg:mx-0 text-pretty transition-all duration-700', heroVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-5')} style={{ transitionDelay: '240ms' }}>
                Lightning-fast caller ID and SMS services across{' '}
                <span className="font-semibold text-foreground/85">50+ countries</span>.
                Bank-level security, instant delivery.
              </p>

              {/* Buttons */}
              <div className={cn('flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-2.5 sm:gap-3 justify-center lg:justify-start mb-7 sm:mb-10 transition-all duration-700', heroVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-5')} style={{ transitionDelay: '320ms' }}>
                <Button size="lg" onClick={handleDashboard}
                  className="relative overflow-hidden text-primary-foreground font-bold text-sm px-8 h-14 gap-2 border-0 group transition-all duration-300 active:scale-[0.98] rounded-2xl"
                  style={{ background: 'linear-gradient(135deg, oklch(0.72 0.17 158) 0%, oklch(0.68 0.16 192) 50%, oklch(0.65 0.18 248) 100%)', boxShadow: '0 0 24px oklch(0.72 0.17 158 / 0.30), 0 4px 16px oklch(0 0 0 / 0.3)' }}>
                  <span className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300" style={{ background: 'linear-gradient(135deg, oklch(0.76 0.19 158) 0%, oklch(0.72 0.17 192) 50%, oklch(0.68 0.19 248) 100%)' }} />
                  <span className="relative">Open Dashboard</span>
                  <ArrowRight className="h-4 w-4 relative group-hover:translate-x-0.5 transition-transform" />
                </Button>
                <Button size="lg" variant="outline" onClick={handlePartnership}
                  className="font-bold text-sm px-6 h-14 gap-1.5 border-border/60 hover:border-primary/50 hover:bg-primary/5 hover:text-primary transition-all duration-300 rounded-2xl">
                  Partnership <ChevronRight className="h-3.5 w-3.5" />
                </Button>
                <Link href="/about" className="sm:inline-flex hidden">
                  <Button size="lg" variant="ghost" className="font-bold text-sm px-5 h-14 text-muted-foreground hover:text-foreground hover:bg-transparent rounded-2xl">
                    About Us
                  </Button>
                </Link>
              </div>

              {/* Stats */}
              <div className={cn('flex items-center gap-0 justify-center lg:justify-start border-t border-border/40 pt-4 sm:pt-5 transition-all duration-700', heroVisible ? 'opacity-100' : 'opacity-0')} style={{ transitionDelay: '400ms' }}>
                {[
                  { value: '99.9%', label: 'Uptime',    sub: 'SLA',     color: 'text-primary' },
                  { value: '24/7',  label: 'Support',   sub: 'Always',  color: 'text-blue' },
                  { value: '50+',   label: 'Countries', sub: 'Covered', color: 'text-teal' },
                ].map((s, i) => (
                  <div key={s.label} className="flex items-center">
                    {i > 0 && <div className="w-px h-7 sm:h-10 bg-border/60 mx-3 sm:mx-6" />}
                    <div>
                      <div className={`text-xl sm:text-2xl font-black tracking-tight tabular-nums leading-none ${s.color}`}>{s.value}</div>
                      <div className="text-[9px] sm:text-[10px] font-bold uppercase tracking-[0.12em] sm:tracking-[0.16em] text-muted-foreground/50 mt-1">{s.label} <span className="text-muted-foreground/30 hidden sm:inline">/ {s.sub}</span></div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Works with */}
              <div className={cn('mt-7 transition-all duration-700', heroVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4')} style={{ transitionDelay: '480ms' }}>
                <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-muted-foreground/35 mb-3 text-center lg:text-left">Accepted payments</p>
                <div className="flex flex-wrap gap-2 justify-center lg:justify-start">
                  {[
                    { name: 'Bitcoin',  symbol: 'BTC',  color: '#F7931A' },
                    { name: 'Ethereum', symbol: 'ETH',  color: '#627EEA' },
                    { name: 'Tether',   symbol: 'USDT', color: '#26A17B' },
                    { name: 'Litecoin', symbol: 'LTC',  color: '#A5A5A5' },
                  ].map((s) => (
                    <span key={s.symbol}
                      className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl text-[11px] font-bold border"
                      style={{
                        background: `${s.color}12`,
                        borderColor: `${s.color}30`,
                        color: s.color,
                      }}
                    >
                      <img
                        src={`https://cdn.jsdelivr.net/gh/spothq/cryptocurrency-icons@master/128/color/${s.symbol.toLowerCase()}.png`}
                        alt={s.name}
                        width={14}
                        height={14}
                        className="rounded-full"
                      />
                      {s.symbol}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Right: floating countries + live card */}
            <div className={cn('order-1 lg:order-2 flex flex-col items-center justify-center gap-4 transition-all duration-1000', heroVisible ? 'opacity-100 scale-100' : 'opacity-0 scale-95')} style={{ transitionDelay: '200ms' }}>
              <div className="hidden sm:block w-full"><FloatingCountries /></div>
              {/* Mobile: compact stats cards instead */}
              <div className="sm:hidden w-full grid grid-cols-3 gap-2">
                {[
                  { value: '99.9%', label: 'Uptime',    color: 'oklch(0.72 0.17 158)' },
                  { value: '24/7',  label: 'Support',   color: 'oklch(0.65 0.18 248)' },
                  { value: '50+',   label: 'Countries', color: 'oklch(0.68 0.16 192)' },
                ].map(s => (
                  <div key={s.label} className="rounded-2xl border border-border/60 bg-card/60 p-4 text-center">
                    <div className="text-2xl font-black tabular-nums" style={{ color: s.color }}>{s.value}</div>
                    <div className="text-[9px] font-bold uppercase tracking-widest text-muted-foreground/60 mt-1">{s.label}</div>
                  </div>
                ))}
              </div>
              {/* OTP terminal card — desktop only */}
            </div>
          </div>

          {/* Scroll hint — hide on small screens */}
          <div className="absolute bottom-4 sm:bottom-6 left-1/2 -translate-x-1/2 hidden sm:flex flex-col items-center gap-1.5 opacity-25">
            <span className="text-[8px] font-bold uppercase tracking-[0.22em] text-muted-foreground">Scroll</span>
            <div className="w-px h-6 bg-border" />
          </div>
        </section>

        {/* ── FEATURES ───────────────────��──────────────── */}
        <section className="py-14 sm:py-20 px-4 sm:px-6 border-t border-border/40">
          <div className="container mx-auto max-w-6xl">
            <SectionLabel label="Why ROLF OTP" delay={0} />
            <SectionHeading delay={80} text={<>Built for Performance. <span style={{ background: 'linear-gradient(135deg, oklch(0.76 0.19 158) 0%, oklch(0.68 0.18 248) 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>Designed for Trust.</span></>} />
            <SectionSub delay={160} text="Everything you need to send OTP calls and SMS at scale — full privacy, instant delivery." />
            <BentoGrid />
          </div>
        </section>

        {/* ── MARQUEE ───────────────────────────────────── */}
        <div className="py-5 border-y border-border/40 overflow-hidden" style={{ background: 'linear-gradient(to right, oklch(0.72 0.17 158 / 0.03), oklch(0.65 0.18 248 / 0.03))' }}>
          <div className="flex gap-8 whitespace-nowrap" style={{ animation: 'marquee 24s linear infinite' }}>
            {['United States','Germany','United Kingdom','France','Japan','Brazil','Australia','Canada','India','UAE','Netherlands','Spain','Italy','Mexico','South Korea','Turkey',
              'United States','Germany','United Kingdom','France','Japan','Brazil','Australia','Canada','India','UAE','Netherlands','Spain','Italy','Mexico','South Korea','Turkey',
            ].map((c, i) => (
              <span key={i} className="text-[9px] font-bold uppercase tracking-[0.18em] text-muted-foreground/35 flex-shrink-0 flex items-center gap-2.5">
                <span className="w-1 h-1 rounded-full inline-block" style={{ background: i % 4 === 0 ? 'oklch(0.65 0.18 248 / 0.5)' : i % 4 === 1 ? 'oklch(0.72 0.17 158 / 0.5)' : i % 4 === 2 ? 'oklch(0.68 0.16 192 / 0.5)' : 'oklch(0.78 0.18 78 / 0.5)' }} />{c}
              </span>
            ))}
          </div>
          <style>{`@keyframes marquee{from{transform:translateX(0)}to{transform:translateX(-50%)}}`}</style>
        </div>

        {/* ── CTA ───────────────────────────────────────── */}
        <section className="py-14 sm:py-20 px-4 sm:px-6 border-t border-border/40">
          <div className="container mx-auto max-w-4xl">
            <CtaCard onDashboard={handleDashboard} />
          </div>
        </section>

      </main>

      {/* ── Footer ──────────────────────────────────────── */}
      <footer className="relative z-10 border-t border-border/40 py-8 px-4 sm:px-6" style={{ borderTopColor: 'oklch(0.22 0.007 240 / 0.50)' }}>
        <div className="container mx-auto max-w-7xl flex flex-col md:flex-row items-center justify-between gap-5">
          <Link href="/" className="flex items-center gap-2">
            <Image src="/images/logo.jpeg" alt="ROLF OTP" width={40} height={40} className="rounded-xl" loading="eager" style={{ width: 40, height: 40 }} />
            <span className="text-sm font-black tracking-tight">ROLF{' '}<span style={{ background: 'linear-gradient(135deg, oklch(0.76 0.19 158) 0%, oklch(0.68 0.18 248) 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>OTP</span></span>
          </Link>
          <nav className="flex flex-wrap items-center justify-center gap-5 text-[10px] font-bold text-muted-foreground uppercase tracking-widest">
            <Link href="/" className="hover:text-foreground transition-colors">Home</Link>
            <Link href="/payment" className="hover:text-foreground transition-colors">Pricing</Link>
            <Link href="/about" className="hover:text-foreground transition-colors">About</Link>
            <a href="https://t.me/ROLF_OTP_ADMIN" target="_blank" rel="noopener noreferrer" className="hover:text-primary transition-colors">Telegram</a>
          </nav>
          <p className="text-[11px] text-muted-foreground/50">&copy; 2026 ROLF OTP. All rights reserved.</p>
        </div>
      </footer>
    </div>
  )
}
