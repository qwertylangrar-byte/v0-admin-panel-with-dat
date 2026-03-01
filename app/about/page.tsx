'use client'

import Link from 'next/link'
import { SidebarLayout } from '@/components/app-sidebar'
import { useUser } from '@/hooks/use-user'
import {
  ArrowRight,
  Fingerprint,
  Globe,
  Zap,
  ShieldCheck,
  PhoneCall,
  Clock,
  Users,
  MessageSquare,
  Lock,
  CheckCircle2,
} from 'lucide-react'

const features = [
  {
    icon: Fingerprint,
    title: 'CallerID Spoofing',
    description: 'Make calls from any number you choose. Used for legal verification, corporate needs, and security testing.',
    size: 'large',
  },
  {
    icon: MessageSquare,
    title: 'SMS Spoofing',
    description: 'Send SMS with any sender name. Supports Unicode, long messages, and real-time delivery confirmations.',
    size: 'small',
  },
  {
    icon: Globe,
    title: 'Global Reach',
    description: 'Coverage across all major carriers and regions — from Europe to Asia.',
    size: 'small',
  },
  {
    icon: Zap,
    title: 'Instant Processing',
    description: 'Average delivery under 5 seconds. Optimized for speed even under high load.',
    size: 'small',
  },
  {
    icon: ShieldCheck,
    title: 'Privacy & Security',
    description: 'All connections encrypted via TLS 1.3. Minimal data collection principles.',
    size: 'small',
  },
  {
    icon: PhoneCall,
    title: 'Custom Scenarios',
    description: 'Voice calls with TTS in English and other languages. Full call scenario customization.',
    size: 'large',
  },
  {
    icon: Clock,
    title: '24/7 Availability',
    description: '99.9% uptime with round-the-clock Telegram support.',
    size: 'small',
  },
  {
    icon: Lock,
    title: 'Bank-Level Security',
    description: 'Enterprise-grade encryption protecting every session and transaction.',
    size: 'small',
  },
]

const stats = [
  { value: '99.9%', label: 'Uptime',     sub: 'guaranteed SLA' },
  { value: '24/7',  label: 'Support',    sub: 'via Telegram' },
  { value: '<5s',   label: 'Delivery',   sub: 'avg. activation time' },
  { value: '50+',   label: 'Countries',  sub: 'worldwide coverage' },
]

const values = [
  'No unnecessary data stored — ever.',
  'Transparent pricing, zero hidden fees.',
  'Round-the-clock human support on Telegram.',
  'Constant infrastructure improvements and new regions.',
  'Tools that were once only for corporations — now for everyone.',
]

export default function AboutPage() {
  const user = useUser()
  return (
  <div className="min-h-screen bg-background">
  <SidebarLayout user={user}>
          <main className="relative z-10 pb-24 lg:pb-0">

          {/* ═══ HERO ═══ */}
          <section className="border-b border-border">
            <div className="max-w-6xl mx-auto px-4 sm:px-8 pt-8 pb-10 sm:pt-16 sm:pb-16 md:pt-16 grid md:grid-cols-2 gap-8 md:gap-12 items-end">
              {/* Left */}
              <div>
                <div className="inline-flex items-center gap-2 px-3 py-1 border border-primary/30 bg-primary/5 mb-8">
                  <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
                  <span className="text-[10px] font-black uppercase tracking-[0.2em] text-primary">About Us</span>
                </div>
                <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-black tracking-tighter leading-[0.95] text-balance mb-6">
                  Who Is<br />
                  <span className="text-primary" style={{ textShadow: '0 0 40px oklch(0.68 0.07 152 / 0.35)' }}>ROLF OTP?</span>
                </h1>
                <p className="text-muted-foreground leading-relaxed max-w-md text-base">
                  A team of professionals who built the most powerful voice call and SMS service with spoofing support. Our mission: give you tools previously only available to large corporations.
                </p>
              </div>

              {/* Right — quote card */}
              <div className="relative">
                <div className="border border-border bg-card p-8 relative overflow-hidden">
                  <div className="absolute top-0 left-0 w-1 h-full" style={{ background: 'linear-gradient(to bottom, oklch(0.68 0.07 152), oklch(0.62 0.15 245))' }} />
                  <div className="absolute inset-x-0 top-0 h-px" style={{ background: 'linear-gradient(to right, oklch(0.68 0.07 152 / 0.6), oklch(0.62 0.15 245 / 0.3), transparent)' }} />
                  <p className="text-2xl font-black tracking-tight leading-snug mb-6 text-balance">
                    {'"Tools that were once only available to corporations — now in your hands."'}
                  </p>
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-primary/10 border border-primary/30 flex items-center justify-center">
                      <span className="text-[10px] font-black text-primary">OTP</span>
                    </div>
                    <span className="text-xs font-semibold text-muted-foreground uppercase tracking-widest">The ROLF OTP Team</span>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* ═══ STATS ═══ */}
          <section className="border-b border-border">
            <div className="max-w-6xl mx-auto px-4 sm:px-8 py-10">
              <div className="relative border border-border bg-[oklch(0.13_0.004_240)] overflow-hidden">
                <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/40 to-transparent" />
                <div className="grid grid-cols-2 md:grid-cols-4 divide-y md:divide-y-0 md:divide-x divide-border">
                  {stats.map(({ value, label, sub }, i) => (
                    <div
                      key={label}
                      className={[
                        'flex flex-col items-center justify-center gap-1 px-6 py-8 text-center',
                        i % 2 === 0 && i < 2 ? 'border-r border-border md:border-r-0' : '',
                      ].join(' ')}
                    >
                      <span
                        className="text-4xl sm:text-5xl font-black tracking-tighter leading-none tabular-nums"
                        style={{
                          color: i % 2 === 0 ? 'oklch(0.68 0.07 152)' : 'oklch(0.62 0.15 245)',
                          textShadow: i % 2 === 0 ? '0 0 32px oklch(0.68 0.07 152 / 0.45)' : '0 0 32px oklch(0.62 0.15 245 / 0.4)',
                        }}
                      >
                        {value}
                      </span>
                      <span className="text-[11px] font-black uppercase tracking-[0.18em] text-foreground/80 mt-1">{label}</span>
                      <span className="text-[10px] text-muted-foreground/50">{sub}</span>
                    </div>
                  ))}
                </div>
                <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-primary/20 to-transparent" />
              </div>
            </div>
          </section>

          {/* ═══ FEATURES BENTO ═══ */}
          <section className="border-b border-border">
            <div className="max-w-6xl mx-auto px-4 sm:px-8 py-16">

              <div className="flex items-baseline justify-between mb-12 border-b border-border pb-6">
                <h2 className="text-3xl md:text-4xl font-black tracking-tighter">Our <span className="text-primary">Advantages</span></h2>
                <span className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground/50 hidden sm:block">8 capabilities</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-px bg-border">
                {features.map(({ icon: Icon, title, description }, idx) => (
                  <div
                    key={idx}
                    className="group bg-background hover:bg-card transition-colors duration-300 p-6 flex flex-col gap-4"
                  >
                    <div className="flex items-center justify-between">
                      <div className={`w-10 h-10 border border-border bg-secondary flex items-center justify-center transition-colors duration-300 ${idx % 2 === 0 ? 'group-hover:border-primary/40' : 'group-hover:border-blue-400/40'}`}>
                        <Icon className={`h-5 w-5 text-muted-foreground transition-colors duration-300 ${idx % 2 === 0 ? 'group-hover:text-primary' : 'group-hover:text-blue-400'}`} />
                      </div>
                      <span className="text-[10px] font-black text-muted-foreground/30 tabular-nums">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                    </div>
                    <div>
                      <h3 className={`font-black text-sm uppercase tracking-wide mb-2 transition-colors duration-300 ${idx % 2 === 0 ? 'group-hover:text-primary' : 'group-hover:text-blue-400'}`}>{title}</h3>
                      <p className="text-xs text-muted-foreground leading-relaxed">{description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* ═══ MANIFESTO ═══ */}
          <section className="border-b border-border">
            <div className="max-w-6xl mx-auto px-4 sm:px-8 py-16 grid md:grid-cols-2 gap-16 items-start">

              {/* Left — story */}
              <div>
                <span className="text-[10px] font-black uppercase tracking-[0.2em] text-primary mb-4 block">Our Story</span>
                <h2 className="text-3xl md:text-4xl font-black tracking-tighter mb-8 text-balance">
                  Why Do People<br /><span className="text-primary">Trust Us?</span>
                </h2>
                <div className="space-y-5 text-muted-foreground leading-relaxed text-sm">
                  <p>
                    ROLF OTP started as a small internal project. Today it is a full-featured service with a stable infrastructure, a growing partner network, and constantly expanding capabilities.
                  </p>
                  <p>
                    We specialize in technologies that were long out of reach for ordinary users: CallerID spoofing, custom TTS call scenarios, bulk SMS campaigns with any sender name — all within one convenient service.
                  </p>
                  <p>
                    Our team continuously develops the platform: adding new countries, carriers, and API features. We welcome feedback and always take our clients' wishes into account.
                  </p>
                </div>
              </div>

              {/* Right — values */}
              <div>
                <span className="text-[10px] font-black uppercase tracking-[0.2em] text-primary mb-4 block">Our Principles</span>
                <h2 className="text-3xl md:text-4xl font-black tracking-tighter mb-8 text-balance">
                  What We<br /><span className="text-primary">Stand For</span>
                </h2>
                <div className="space-y-0 border border-border">
                  {values.map((v, i) => (
                    <div key={i} className="flex items-start gap-4 p-4 border-b border-border last:border-b-0 group hover:bg-card transition-colors duration-200">
                      <CheckCircle2 className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                      <span className="text-sm text-muted-foreground leading-relaxed group-hover:text-foreground transition-colors duration-200">{v}</span>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          </section>

          {/* ═══ CTA BANNER ═══ */}
          <section className="bg-[oklch(0.13_0.004_240)]">
            <div className="max-w-6xl mx-auto px-4 sm:px-8 py-20">
              <div className="relative border border-border overflow-hidden">
                {/* top accent line */}
                <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/60 to-transparent" />
                {/* dot grid bg */}
                <div
                  className="absolute inset-0 opacity-[0.03]"
                  style={{
                    backgroundImage: 'radial-gradient(circle, oklch(0.96 0 0) 1px, transparent 1px)',
                    backgroundSize: '24px 24px',
                  }}
                />

                <div className="relative p-10 md:p-16 flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
                  <div>
                    <span className="text-[10px] font-black uppercase tracking-[0.2em] text-primary mb-3 block">Get in Touch</span>
                    <h3 className="text-3xl md:text-4xl font-black tracking-tighter text-balance mb-3">
                      Have Questions?
                    </h3>
                    <p className="text-muted-foreground text-sm max-w-md leading-relaxed">
                      Message our administrator on Telegram — we are always available and ready to help at any time of day or night.
                    </p>
                  </div>

                  <a
                    href="https://t.me/ROLF_OTP_ADMIN"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="shrink-0 group inline-flex items-center justify-center gap-3 bg-primary hover:bg-primary/90 text-primary-foreground font-black text-sm uppercase tracking-widest px-8 py-4 transition-all duration-200 hover:scale-105 w-full md:w-auto"
                    style={{ boxShadow: '0 0 32px oklch(0.68 0.07 152 / 0.4)' }}
                  >
                    <MessageSquare className="h-4 w-4" />
                    @ROLF_OTP_ADMIN
                    <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform duration-200" />
                  </a>
                </div>

                <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-primary/30 to-transparent" />
              </div>
            </div>
          </section>

        </main>
      </SidebarLayout>
    </div>
  )
}
