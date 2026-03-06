'use client'

import React, { useState, useEffect, useRef } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
import { SERVICES } from '@/lib/services'
import { refreshSession, type AuthUser } from '@/lib/auth-store'
import { SidebarLayout } from '@/components/app-sidebar'
import { AnnouncementBanner } from '@/components/announcement-banner'
import {
  UserCircle,
  CreditCard,
  ArrowRight,
  ShieldCheck,
  Clock,
  Zap,
  Lock,
  PhoneCall,
  Globe,
  Headphones,
  ChevronDown,
  Sparkles,
  ChevronRight,
  Star,
  Activity,
  CheckCircle2,
  Phone,
  Wand2,
  Loader2,
} from 'lucide-react'

/* ─── Particle Background ─── */
function ParticleField({ count = 40 }: { count?: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const resize = () => { canvas.width = canvas.offsetWidth; canvas.height = canvas.offsetHeight }
    resize()
    window.addEventListener('resize', resize)
    const pts = Array.from({ length: count }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      vx: (Math.random() - 0.5) * 0.2,
      vy: (Math.random() - 0.5) * 0.2,
      r: Math.random() * 1.4 + 0.4,
      a: Math.random() * 0.35 + 0.05,
      p: Math.random() * Math.PI * 2,
    }))
    let raf: number
    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      pts.forEach(p => {
        p.p += 0.01; p.x += p.vx; p.y += p.vy
        if (p.x < 0) p.x = canvas.width; if (p.x > canvas.width) p.x = 0
        if (p.y < 0) p.y = canvas.height; if (p.y > canvas.height) p.y = 0
        const alpha = p.a * (0.7 + 0.3 * Math.sin(p.p))
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2)
      ctx.fillStyle = `oklch(0.72 0.17 158 / ${alpha})`; ctx.fill()
      })
      for (let i = 0; i < pts.length; i++) {
        for (let j = i + 1; j < pts.length; j++) {
          const dx = pts[i].x - pts[j].x, dy = pts[i].y - pts[j].y
          const d = Math.sqrt(dx * dx + dy * dy)
          if (d < 100) {
            ctx.beginPath(); ctx.moveTo(pts[i].x, pts[i].y); ctx.lineTo(pts[j].x, pts[j].y)
            ctx.strokeStyle = `oklch(0.72 0.17 158 / ${0.07 * (1 - d / 100)})`; ctx.lineWidth = 0.5; ctx.stroke()
          }
        }
      }
      raf = requestAnimationFrame(draw)
    }
    draw()
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', resize) }
  }, [count])
  return <canvas ref={canvasRef} className="absolute inset-0 w-full h-full pointer-events-none" />
}

/* ─── useInView with delay-based reveal ─── */
function useReveal(delay = 0) {
  const [visible, setVisible] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const obs = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { setTimeout(() => setVisible(true), delay); obs.disconnect() }
    }, { threshold: 0.08 })
    obs.observe(el)
    return () => obs.disconnect()
  }, [delay])
  return { ref, visible }
}

/* ─── Animated stat card ─── */
function StatCard({ label, value, sub, accent, delay }: {
  label: string; value: string; sub: string; accent?: boolean; delay: number
}) {
  const { ref, visible } = useReveal(delay)
  return (
    <div
      ref={ref}
      className={cn(
        'relative rounded-2xl border bg-card p-5 overflow-hidden transition-all duration-700 group',
        accent ? 'border-primary/30 bg-primary/5' : 'border-border',
        visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
      )}
    >
      {accent && (
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-primary/60 to-transparent" />
      )}
      <div className="absolute inset-0 bg-gradient-to-br from-primary/4 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
      <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-2">{label}</p>
      <p className={cn('text-xl font-extrabold leading-tight tabular-nums', accent ? 'text-primary' : 'text-foreground')}>{value}</p>
      <p className="text-[11px] text-muted-foreground mt-1">{sub}</p>
    </div>
  )
}

/* ─── Service card (subscribed) ─── */
function ServiceCard({ service, index }: { service: typeof SERVICES[0]; index: number }) {
  const { ref, visible } = useReveal(index * 45)
  return (
    <div ref={ref} className={cn('transition-all duration-500', visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6')}>
      <Link href={service.enabled ? `/dashboard/service/${service.id}` : '#'} className={cn(!service.enabled && 'pointer-events-none')}>
        <div className={cn(
          'group relative h-full rounded-xl border bg-card p-5 flex items-center gap-4 transition-all duration-250',
          service.enabled
            ? 'border-border hover:border-primary/50 hover:bg-card/80 hover:shadow-lg hover:shadow-primary/8 cursor-pointer hover:-translate-y-0.5'
            : 'border-border/40 opacity-45 cursor-not-allowed'
        )}>
          <div className="absolute left-0 top-4 bottom-4 w-0.5 rounded-full bg-primary scale-y-0 group-hover:scale-y-100 transition-transform duration-300 origin-center" />
          <div className="w-11 h-11 rounded-xl bg-secondary border border-border flex items-center justify-center flex-shrink-0 transition-all duration-250 group-hover:bg-primary/12 group-hover:border-primary/35">
            <service.icon className="h-5 w-5 text-muted-foreground group-hover:text-primary transition-colors duration-250" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-0.5">
              <h3 className="font-bold text-sm text-foreground truncate group-hover:text-primary transition-colors duration-250">{service.name}</h3>
              {!service.enabled && <span className="text-[9px] font-bold text-muted-foreground bg-muted px-1.5 py-0.5 rounded uppercase tracking-wider flex-shrink-0">Soon</span>}
            </div>
            <p className="text-[11px] text-muted-foreground leading-relaxed line-clamp-1">{service.description}</p>
          </div>
          {service.enabled && <ArrowRight className="h-4 w-4 text-muted-foreground flex-shrink-0 opacity-0 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all duration-250 text-primary" />}
        </div>
      </Link>
    </div>
  )
}

/* ─── FAQ item ─── */
function FaqItem({ q, a, index }: { q: string; a: string; index: number }) {
  const [open, setOpen] = useState(false)
  const { ref, visible } = useReveal(index * 55)
  return (
    <div
      ref={ref}
      className={cn('border-b border-border last:border-b-0 transition-all duration-600', visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-5')}
    >
      <button onClick={() => setOpen(!open)} className="w-full flex items-center justify-between gap-4 py-4 text-left group">
        <span className="text-sm font-semibold text-foreground group-hover:text-primary transition-colors duration-200 leading-snug">{q}</span>
        <ChevronDown className={cn('h-4 w-4 text-muted-foreground flex-shrink-0 transition-transform duration-350', open && 'rotate-180 text-primary')} />
      </button>
      <div className={cn('overflow-hidden transition-all duration-400 ease-in-out', open ? 'max-h-40 opacity-100' : 'max-h-0 opacity-0')}>
        <p className="text-[13px] text-muted-foreground leading-relaxed pb-4">{a}</p>
      </div>
    </div>
  )
}

/* ─── Feature card (no-sub view) ─── */
function FeatureCard({ Icon, title, desc, delay }: { Icon: React.ElementType; title: string; desc: string; delay: number }) {
  const { ref, visible } = useReveal(delay)
  return (
    <div
      ref={ref}
      className={cn(
        'group relative rounded-2xl border border-border/60 bg-card p-5 overflow-hidden transition-all duration-600 hover:border-primary/45 hover:-translate-y-1 hover:shadow-xl hover:shadow-primary/10',
        visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
      )}
    >
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-primary/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
      <div className="w-10 h-10 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center mb-4 group-hover:bg-primary/20 group-hover:border-primary/40 transition-all duration-300">
        <Icon className="h-5 w-5 text-primary" />
      </div>
      <h3 className="text-sm font-bold text-foreground mb-1.5 group-hover:text-primary transition-colors duration-300">{title}</h3>
      <p className="text-xs text-muted-foreground leading-relaxed">{desc}</p>
    </div>
  )
}

/* ─── Locked service row ─── */
function LockedServiceRow({ service, index }: { service: typeof SERVICES[0]; index: number }) {
  const { ref, visible } = useReveal(index * 50)
  return (
    <div
      ref={ref}
      className={cn(
        'flex items-center gap-4 px-5 py-3.5 border-b border-border last:border-b-0 opacity-45 transition-all duration-600',
        visible ? 'opacity-45 translate-x-0' : 'opacity-0 translate-x-6'
      )}
    >
      <div className="w-8 h-8 rounded-lg bg-secondary border border-border flex items-center justify-center flex-shrink-0">
        <service.icon className="h-4 w-4 text-muted-foreground" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-bold text-foreground truncate">{service.name}</p>
        <p className="text-[11px] text-muted-foreground truncate">{service.description}</p>
      </div>
      <Lock className="h-3.5 w-3.5 text-muted-foreground flex-shrink-0" />
    </div>
  )
}

/* ─── How it works step (no-sub) ─── */
function HowItWorksStep({ n, title, desc, Icon, delay }: { n: string; title: string; desc: string; Icon: React.ElementType; delay: number }) {
  const { ref, visible } = useReveal(delay)
  return (
    <div ref={ref} className={cn('flex items-start gap-3 transition-all duration-600', visible ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-5')}>
      <div className="w-7 h-7 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center flex-shrink-0 mt-0.5">
        <Icon className="h-3.5 w-3.5 text-primary" />
      </div>
      <div>
        <p className="text-sm font-bold text-foreground mb-0.5">{title}</p>
        <p className="text-[12px] text-muted-foreground leading-relaxed">{desc}</p>
      </div>
    </div>
  )
}

/* ─── How it works card (subscribed) ─── */
function HowItWorksCard() {
  const { ref, visible } = useReveal(0)
  return (
    <div ref={ref} className={cn('rounded-xl border border-border bg-card p-5 transition-all duration-700', visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6')}>
      <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-4">How It Works</p>
      <div className="grid sm:grid-cols-3 gap-5">
        {[
          { n: '01', title: 'Pick a service', desc: 'Select any available category above to start' },
          { n: '02', title: 'Configure the call', desc: 'Follow the step-by-step configuration flow' },
          { n: '03', title: 'Call via bot', desc: 'The session is placed through our Telegram bot' },
        ].map(step => (
          <div key={step.n} className="flex items-start gap-3">
            <div className="w-7 h-7 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center flex-shrink-0 mt-0.5">
              <span className="text-[11px] font-black text-primary tabular-nums">{step.n}</span>
            </div>
            <div>
              <p className="text-sm font-bold text-foreground mb-0.5">{step.title}</p>
              <p className="text-[11px] text-muted-foreground leading-relaxed">{step.desc}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

/* ─── Plan row ─── */
function PlanRow({ plan, index }: { plan: { id: string; name: string; price: number; desc: string; popular?: boolean }; index: number }) {
  const { ref, visible } = useReveal(index * 60)
  return (
    <div ref={ref} className={cn('transition-all duration-600', visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-5')}>
      <Link href="/payment">
        <div className={cn(
          'flex items-center justify-between px-5 py-4 hover:bg-secondary transition-all duration-200 cursor-pointer group border-b border-border last:border-b-0',
          plan.popular && 'bg-primary/5 hover:bg-primary/10'
        )}>
          <div className="flex items-center gap-3">
            <div className={cn('w-1.5 h-1.5 rounded-full flex-shrink-0', plan.popular ? 'bg-primary shadow-[0_0_6px_oklch(0.58_0.24_25)]' : 'bg-border')} />
            <div>
              <p className="text-sm font-bold text-foreground group-hover:text-primary transition-colors duration-200">{plan.name}</p>
              <p className="text-[11px] text-muted-foreground">{plan.desc}</p>
            </div>
            {plan.popular && <Badge className="text-[9px] font-bold bg-primary/15 text-primary border border-primary/25 ml-1">Popular</Badge>}
          </div>
          <div className="flex items-center gap-3">
            <span className={cn('text-lg font-black tabular-nums', plan.popular ? 'text-primary' : 'text-foreground')}>${plan.price}</span>
            <ArrowRight className="h-3.5 w-3.5 text-muted-foreground group-hover:text-primary group-hover:translate-x-0.5 transition-all duration-200" />
          </div>
        </div>
      </Link>
    </div>
  )
}

/* ═══════════════════════════════════════════════
   NO-SUBSCRIPTION VIEW
   ═══════════════════════════════════════════════ */
function NoSubView({ user, memberSince, quickPlans, features, faq }: {
  user: AuthUser | null
  memberSince: string
  quickPlans: { id: string; name: string; price: number; desc: string; popular?: boolean }[]
  features: { Icon: React.ElementType; title: string; desc: string }[]
  faq: { q: string; a: string }[]
}) {
  const [heroVisible, setHeroVisible] = useState(false)
  useEffect(() => { const t = setTimeout(() => setHeroVisible(true), 80); return () => clearTimeout(t) }, [])

  return (
    <div className="min-h-screen bg-background font-sans">
      {/* Grid bg */}
      <div className="fixed inset-0 pointer-events-none bg-[linear-gradient(to_right,oklch(0.3_0_0/0.06)_1px,transparent_1px),linear-gradient(to_bottom,oklch(0.3_0_0/0.06)_1px,transparent_1px)] bg-[size:44px_44px]" />
      {/* Ambient glows */}
      <div className="fixed top-[-180px] right-[-80px] w-[500px] h-[500px] rounded-full pointer-events-none" style={{ background: 'oklch(0.72 0.17 158 / 0.06)', filter: 'blur(120px)' }} />
      <div className="fixed bottom-[-150px] left-[-60px] w-[420px] h-[420px] rounded-full pointer-events-none" style={{ background: 'oklch(0.65 0.18 248 / 0.05)', filter: 'blur(100px)' }} />
      <div className="fixed top-[40%] right-[5%] w-[260px] h-[260px] rounded-full pointer-events-none" style={{ background: 'oklch(0.78 0.18 78 / 0.03)', filter: 'blur(80px)' }} />

      <SidebarLayout user={user}>
  <main className="relative z-10 px-4 sm:px-6 max-w-6xl mx-auto pt-6 lg:pt-10 pb-24 lg:pb-16 space-y-4">
  <AnnouncementBanner />
  
  {/* ── HERO ── */}
          <div className={cn(
            'relative rounded-2xl border border-border/60 bg-card/50 backdrop-blur-sm overflow-hidden transition-all duration-700',
            heroVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
          )}>
            {/* Particle canvas */}
            <div className="absolute inset-0 opacity-50">
              <ParticleField count={35} />
            </div>
            {/* Top shimmer */}
            <div className="absolute top-0 left-0 right-0 h-px animate-shimmer" style={{ background: 'linear-gradient(90deg, transparent, oklch(0.72 0.17 158 / 0.6), oklch(0.65 0.18 248 / 0.4), transparent)' }} />
            {/* Radial glow */}
            <div className="absolute inset-0 pointer-events-none" style={{ background: 'radial-gradient(ellipse 55% 65% at 80% 25%, oklch(0.68 0.07 152 / 0.07) 0%, transparent 65%)' }} />

            <div className="relative p-5 sm:p-7 lg:p-10">
              <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6 lg:gap-8">

                {/* Left */}
                <div className="flex-1 max-w-xl">
                  <div className={cn(
                    'inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full border border-red-500/30 bg-red-500/8 mb-5 transition-all duration-700',
                    heroVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
                  )} style={{ transitionDelay: '120ms' }}>
                    <span className="relative flex h-2 w-2">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-60" />
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-red-400" />
                    </span>
                    <span className="text-[11px] font-bold text-red-400 uppercase tracking-widest">No Active Plan</span>
                  </div>

                  <h1 className={cn(
                    'text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight mb-4 text-balance transition-all duration-700',
                    heroVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
                  )} style={{ transitionDelay: '200ms' }}>
                    Hey,{' '}
                    <span className="relative inline-block" style={{ background: 'linear-gradient(135deg, oklch(0.76 0.19 158) 0%, oklch(0.68 0.18 248) 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
                      {user?.username || 'there'}
                      <span className="absolute -bottom-1 left-0 right-0 h-px" style={{ background: 'linear-gradient(to right, oklch(0.72 0.17 158 / 0.80), transparent)' }} />
                    </span>
                  </h1>

                  <p className={cn(
                    'text-sm text-muted-foreground leading-relaxed mb-7 max-w-md text-pretty transition-all duration-700',
                    heroVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
                  )} style={{ transitionDelay: '280ms' }}>
                    Activate a subscription to unlock all{' '}
                    <span className="font-semibold text-foreground">{SERVICES.length} services</span>{' '}
                    — voice calls, payment tools, and custom scripts, all accessible through our Telegram bot.
                  </p>

                  <div className={cn(
                    'flex flex-wrap items-center gap-3 transition-all duration-700',
                    heroVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
                  )} style={{ transitionDelay: '360ms' }}>
                    <Link href="/payment">
                      <Button
                        size="lg"
                        className="relative overflow-hidden text-primary-foreground font-bold text-sm px-8 h-12 gap-2.5 group border-0"
                        style={{ background: 'linear-gradient(135deg, oklch(0.72 0.17 158) 0%, oklch(0.68 0.16 192) 50%, oklch(0.65 0.18 248) 100%)', boxShadow: '0 0 28px oklch(0.72 0.17 158 / 0.35)' }}
                      >
                        <span className="absolute inset-0 bg-white/10 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-500 skew-x-12" />
                        <CreditCard className="h-4 w-4 relative" />
                        <span className="relative">Choose a Plan</span>
                        <ArrowRight className="h-4 w-4 relative group-hover:translate-x-0.5 transition-transform duration-200" />
                      </Button>
                    </Link>
                    <Link href="/about">
                      <Button size="lg" variant="outline" className="font-bold text-sm px-6 h-12 gap-2 border-border/60 hover:border-primary/50 hover:bg-primary/5 hover:text-primary transition-all duration-300">
                        Learn More
                        <ChevronRight className="h-3.5 w-3.5" />
                      </Button>
                    </Link>
                  </div>
                </div>

                {/* Account card */}
                <div className={cn(
                  'w-full lg:w-68 rounded-xl border border-border/60 bg-background/50 backdrop-blur-sm p-5 flex-shrink-0 transition-all duration-700',
                  heroVisible ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-8'
                )} style={{ transitionDelay: '380ms' }}>
                  <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-4 flex items-center gap-2">
                    <UserCircle className="h-3 w-3" />
                    Your Account
                  </p>
                  <div className="flex flex-col gap-3.5">
                    {([
                      { Icon: UserCircle, label: 'Username', val: user?.username || 'N/A', mono: false },
                      { Icon: ShieldCheck, label: 'User ID', val: user?.id ? String(user.id).padStart(8, '0') : 'N/A', mono: true },
                      { Icon: Clock, label: 'Member Since', val: memberSince, mono: false },
                    ] as { Icon: React.ElementType; label: string; val: string; mono: boolean }[]).map(({ Icon, label, val, mono }, i) => (
                      <div key={label} className={cn(
                        'flex items-center gap-3 transition-all duration-500',
                        heroVisible ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-4'
                      )} style={{ transitionDelay: `${460 + i * 70}ms` }}>
                        <div className="w-8 h-8 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center flex-shrink-0">
                          <Icon className="h-4 w-4 text-primary" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-[10px] text-muted-foreground leading-none mb-0.5">{label}</p>
                          <p className={cn('text-sm font-bold text-foreground truncate', mono && 'font-mono')}>{val}</p>
                        </div>
                      </div>
                    ))}
                    <div className="h-px bg-border/40 my-1" />
                    <div className={cn('flex items-center justify-between transition-all duration-500', heroVisible ? 'opacity-100' : 'opacity-0')} style={{ transitionDelay: '680ms' }}>
                      <span className="text-[10px] text-muted-foreground uppercase tracking-wider font-semibold">Status</span>
                      <span className="text-[10px] font-black bg-red-500/12 border border-red-500/30 text-red-400 px-2.5 py-1 rounded-md uppercase tracking-wider flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-red-400 animate-pulse" />
                        Inactive
                      </span>
                    </div>
                  </div>
                </div>

              </div>
            </div>
          </div>

          {/* ── FEATURE CARDS ── */}
          <div>
            <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-3">What You Get</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {features.map(({ Icon, title, desc }, i) => (
                <FeatureCard key={title} Icon={Icon} title={title} desc={desc} delay={i * 70} />
              ))}
            </div>
          </div>

          {/* ── SERVICES PREVIEW (locked) ── */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Available Services</p>
              <span className="text-[10px] text-muted-foreground font-semibold flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-border/50 bg-card/40">
                <Lock className="h-2.5 w-2.5" />
                Subscription required
              </span>
            </div>
            <div className="rounded-xl border border-border bg-card overflow-hidden">
              {SERVICES.slice(0, 6).map((service, i) => (
                <LockedServiceRow key={service.id} service={service} index={i} />
              ))}
              {SERVICES.length > 6 && (
                <div className="px-5 py-3 border-t border-border bg-secondary/30">
                  <p className="text-[11px] text-muted-foreground font-semibold">
                    + {SERVICES.length - 6} more services available with a subscription
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* ── PLANS + HOW IT WORKS ── */}
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-3">
            {/* Plans */}
            <div className="lg:col-span-3">
              <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-3">Plans</p>
              <div className="rounded-xl border border-border bg-card overflow-hidden">
                {quickPlans.map((plan, i) => <PlanRow key={plan.id} plan={plan} index={i} />)}
                <div className="px-5 py-3 border-t border-border bg-secondary/30 flex items-center justify-between">
                  <span className="text-[11px] text-muted-foreground font-semibold">6 Months plan also available</span>
                  <Link href="/payment"><span className="text-[11px] text-primary font-bold hover:underline">See all plans</span></Link>
                </div>
              </div>
            </div>

            {/* How it works */}
            <div className="lg:col-span-2">
              <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-3">How It Works</p>
              <div className="rounded-xl border border-border bg-card p-5 flex flex-col gap-5">
                <HowItWorksStep n="01" title="Choose a plan" desc="Pick a subscription that fits your needs and budget" Icon={Star} delay={0} />
                <HowItWorksStep n="02" title="Pay with crypto" desc="Instant payment via OxaPay. Encrypted and secure" Icon={CreditCard} delay={80} />
                <HowItWorksStep n="03" title="Use via Telegram" desc="All services unlock instantly through our bot" Icon={Sparkles} delay={160} />
                <Link href="/payment" className="mt-auto">
                  <Button className="relative overflow-hidden w-full bg-primary hover:bg-primary/90 text-primary-foreground font-bold h-10 gap-2 shadow-lg shadow-primary/20 group">
                    <span className="absolute inset-0 bg-white/10 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-500 skew-x-12" />
                    <PhoneCall className="h-4 w-4 relative" />
                    <span className="relative">Get Access Now</span>
                  </Button>
                </Link>
              </div>
            </div>
          </div>

          {/* ── FAQ ── */}
          <div>
            <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-3">Frequently Asked Questions</p>
            <div className="rounded-xl border border-border bg-card px-5">
              {faq.map((item, i) => <FaqItem key={item.q} q={item.q} a={item.a} index={i} />)}
            </div>
          </div>

        </main>
      </SidebarLayout>
    </div>
  )
}

/* ─── Call History Widget ─── */
function CallHistoryWidget() {
  const router = useRouter()
  const [calls, setCalls]       = useState<{ id: number; phone_number: string; voice_effect: string; duration_seconds: number; status: string; created_at: string }[]>([])
  const [loading, setLoading]   = useState(true)

  useEffect(() => {
    fetch('/api/calls', { credentials: 'include' })
      .then(r => r.ok ? r.json() : { calls: [] })
      .then(d => setCalls((d.calls ?? []).slice(0, 3)))
      .finally(() => setLoading(false))
  }, [])

  const VOICE_LABELS: Record<string, string> = { none: 'Original', deep: 'Deep', high: 'High Pitch', robot: 'Robot', echo: 'Echo', whisper: 'Whisper' }

  const fmt = (sec: number) => {
    const m = Math.floor(sec / 60).toString().padStart(2, '0')
    const s = (sec % 60).toString().padStart(2, '0')
    return `${m}:${s}`
  }

  return (
    <div className="rounded-xl border border-border bg-card overflow-hidden">
      <div className="flex items-center justify-between px-5 py-3.5 border-b border-border">
        <div className="flex items-center gap-2">
          <Phone className="h-4 w-4 text-primary" />
          <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Recent Calls</p>
        </div>
        <button onClick={() => router.push('/dashboard/call')} className="flex items-center gap-1 text-[10px] font-bold text-primary hover:underline">
          Make a call <ChevronRight className="h-3 w-3" />
        </button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-8">
          <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
        </div>
      ) : calls.length === 0 ? (
        <div className="flex items-center justify-between px-5 py-5 gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-primary/8 border border-primary/15 flex items-center justify-center flex-shrink-0">
              <PhoneCall className="h-4 w-4 text-primary" />
            </div>
            <div>
              <p className="text-sm font-semibold text-foreground">No calls yet</p>
              <p className="text-xs text-muted-foreground">Start your first spoofed call with voice changing</p>
            </div>
          </div>
          <button onClick={() => router.push('/dashboard/call')}
            className="flex-shrink-0 h-9 px-4 rounded-xl text-xs font-black transition-all hover:opacity-90"
            style={{ background: 'oklch(0.72 0.17 158)', color: '#000' }}>
            Call Now
          </button>
        </div>
      ) : (
        <div className="divide-y divide-border">
          {calls.map(call => (
            <div key={call.id} className="flex items-center gap-3 px-5 py-3 hover:bg-muted/20 transition-colors">
              <div className={cn('w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0', call.status === 'completed' ? 'bg-emerald-500/10' : 'bg-red-500/10')}>
                <Phone className={cn('h-3.5 w-3.5', call.status === 'completed' ? 'text-emerald-400' : 'text-red-400')} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-bold font-mono truncate">{call.phone_number}</p>
                <div className="flex items-center gap-2 mt-0.5">
                  <span className="text-xs text-muted-foreground">{new Date(call.created_at).toLocaleString('en-GB', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}</span>
                  {call.voice_effect !== 'none' && (
                    <span className="text-[10px] text-primary/70 font-semibold flex items-center gap-0.5">
                      <Wand2 className="h-2.5 w-2.5" />
                      {VOICE_LABELS[call.voice_effect] ?? call.voice_effect}
                    </span>
                  )}
                </div>
              </div>
              <span className="text-xs font-mono text-muted-foreground flex-shrink-0">{fmt(call.duration_seconds)}</span>
            </div>
          ))}
          <div className="px-5 py-3 bg-muted/10">
            <button onClick={() => router.push('/dashboard/call')} className="text-xs font-bold text-primary hover:underline flex items-center gap-1">
              View full history <ChevronRight className="h-3 w-3" />
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

/* ═══════════════════════════════════════════════
   MAIN PAGE
   ═══════════════════════════════════════════════ */
export default function DashboardPage() {
  const router = useRouter()
  const [user, setUser] = useState<AuthUser | null>(null)
  const [hasSubscription, setHasSubscription] = useState(false)
  const [heroVisible, setHeroVisible] = useState(false)

  useEffect(() => {
    refreshSession().then(session => {
      if (!session) { router.push('/'); return }
      setUser(session)
      setHasSubscription(session.hasSubscription)
    })
    const t = setTimeout(() => setHeroVisible(true), 80)
    return () => clearTimeout(t)
  }, [router])

  /* ── NO SUBSCRIPTION ── */
  if (!hasSubscription) {
    const memberSince = user?.createdAt
      ? new Date(user.createdAt).toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric' })
      : 'N/A'
    const quickPlans = [
      { id: '3days',  name: '3 Days',  price: 39,  desc: 'Quick start' },
      { id: '7days',  name: '7 Days',  price: 59,  desc: 'Most popular', popular: true },
      { id: '15days', name: '15 Days', price: 89,  desc: 'Great value' },
      { id: '30days', name: '30 Days', price: 149, desc: 'Power users' },
    ]
    const features = [
      { Icon: Lock,       title: 'Secure Calls',     desc: 'End-to-end encrypted voice sessions via our Telegram bot' },
      { Icon: Zap,        title: 'Instant Setup',    desc: 'Activate in seconds after payment, no waiting required' },
      { Icon: Globe,      title: '11+ Services',     desc: 'Banks, social media, cloud, carriers, stores & more' },
      { Icon: Headphones, title: 'Priority Support', desc: '24/7 VIP support on Telegram for all subscribers' },
    ]
    const faq = [
      { q: 'How do I activate my subscription after payment?', a: 'After a successful cryptocurrency payment, your subscription is activated automatically within seconds. You will see your plan appear here on the dashboard immediately.' },
      { q: 'What services are included in the subscription?', a: 'All plans include access to the full catalog of services — banks, social networks, cloud platforms, mobile carriers, stores, and more. Services are accessible both directly on this website and through our Telegram bot.' },
      { q: 'Which cryptocurrencies are accepted?', a: 'We accept Bitcoin (BTC), Ethereum (ETH), Litecoin (LTC), USDT (TRC-20 & ERC-20), and other major cryptocurrencies.' },
      { q: 'Can I extend my subscription before it expires?', a: 'Yes. You can purchase a new plan at any time. If you have an active subscription, the new period will be added on top of your remaining time.' },
      { q: 'What happens when my subscription expires?', a: 'Access to all services is paused until you renew. Your account and history remain intact — you simply need to purchase a new plan to resume.' },
      { q: 'Do you offer refunds?', a: 'Yes. If you experience a technical issue or a problem with your order, we will review your case and issue a refund where applicable. Please contact our support team on Telegram with your account details.' },
    ]
    return <NoSubView user={user} memberSince={memberSince} quickPlans={quickPlans} features={features} faq={faq} />
  }

  /* ── SUBSCRIBED VIEW ── */
  const daysLeft = user?.subscriptionExpiresAt
    ? Math.ceil((new Date(user.subscriptionExpiresAt).getTime() - Date.now()) / (1000 * 60 * 60 * 24))
    : null
  const expiresDate = user?.subscriptionExpiresAt
    ? new Date(user.subscriptionExpiresAt).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
    : null
  const memberSinceSubscribed = user?.createdAt
    ? new Date(user.createdAt).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
    : 'N/A'
  const daysLeftColor = daysLeft === null ? 'text-foreground' : daysLeft <= 3 ? 'text-red-400' : daysLeft <= 7 ? 'text-amber-400' : 'text-emerald-400'

  return (
    <div className="min-h-screen bg-background font-sans">
      {/* Dot grid */}
      <div className="fixed inset-0 pointer-events-none" style={{ backgroundImage: 'radial-gradient(circle, oklch(0.55 0 0 / 0.15) 1px, transparent 1px)', backgroundSize: '28px 28px' }} />
      {/* Ambient */}
      <div className="fixed top-[-200px] right-[-80px] w-[550px] h-[550px] rounded-full bg-primary/4 blur-[120px] pointer-events-none" />

      <SidebarLayout user={user}>
  <main className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6 py-6 pt-6 lg:pt-10 pb-24 lg:pb-10 space-y-5">
  <AnnouncementBanner />

  {/* ── Top bar ── */}
          <div className={cn(
            'flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 transition-all duration-700',
            heroVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
          )}>
            <div>
              <p className="text-[11px] font-bold text-muted-foreground uppercase tracking-widest mb-1">Dashboard</p>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-balance">
                Welcome back,{' '}
                <span className="relative inline-block text-primary">
                  {user?.username || 'User'}
                  <span className="absolute -bottom-0.5 left-0 right-0 h-px bg-gradient-to-r from-primary/80 to-transparent" />
                </span>
              </h1>
            </div>
            <div className={cn(
              'flex items-center gap-2 px-4 py-2.5 rounded-xl bg-card border border-border text-xs font-semibold flex-shrink-0 transition-all duration-700',
              heroVisible ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-6'
            )} style={{ transitionDelay: '180ms' }}>
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-60" />
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-400" />
              </span>
              <span className="text-emerald-400">Active</span>
              <span className="text-border mx-1">|</span>
              <span className="text-muted-foreground capitalize">{user?.subscriptionPlan ?? 'Subscription'}</span>
            </div>
          </div>

          {/* ── Stats row ── */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <StatCard label="Plan" value={user?.subscriptionPlan ?? 'Active'} sub="Current subscription" accent delay={0} />
            <StatCard label="Expires" value={daysLeft !== null ? `${daysLeft}d left` : 'Lifetime'} sub={expiresDate ?? 'No expiry'} delay={60} />
            <StatCard label="Services" value={String(SERVICES.filter(s => s.enabled).length)} sub="Available now" delay={120} />
            <StatCard label="Member Since" value={memberSinceSubscribed} sub="Account created" delay={180} />
          </div>

          {/* ── Call history quick widget ── */}
          <CallHistoryWidget />

          {/* ── Section label ── */}
          <div className={cn('flex items-center justify-between transition-all duration-600', heroVisible ? 'opacity-100' : 'opacity-0')} style={{ transitionDelay: '350ms' }}>
            <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest flex items-center gap-2">
              <Activity className="h-3 w-3" />
              Available Services
            </p>
            <span className="text-[10px] text-muted-foreground font-semibold flex items-center gap-1.5">
              <CheckCircle2 className="h-3 w-3 text-emerald-400" />
              {SERVICES.filter(s => s.enabled).length} unlocked
            </span>
          </div>

          {/* ── Services grid ── */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {SERVICES.map((service, i) => <ServiceCard key={service.id} service={service} index={i} />)}
          </div>

          {/* ── How it works footer ── */}
          <HowItWorksCard />

        </main>
      </SidebarLayout>
    </div>
  )
}
