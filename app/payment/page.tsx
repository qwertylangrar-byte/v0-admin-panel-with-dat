'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { SidebarLayout } from '@/components/app-sidebar'
import { Input } from '@/components/ui/input'
import { activatePromoCode } from '@/lib/auth-store'
import { useUser } from '@/hooks/use-user'
import {
  Check,
  ArrowRight,
  Tag,
  Loader2,
  Shield,
  Zap,
  Lock,
  Crown,
  Sparkles,
  Key,
} from 'lucide-react'

// ─── Plan data ────────────────────────────────────────────────────────────────

const defaultPlans = [
  {
    id: '3days',
    label: 'Starter',
    period: '3 Days',
    price: 39,
    popular: false,
    color: 'neutral',
    description: 'Perfect for a quick test drive.',
    features: [
      'Instant activation',
      'All base features',
      'Email support',
      'Secure checkout',
    ],
  },
  {
    id: '7days',
    label: 'Popular',
    period: '7 Days',
    price: 59,
    popular: true,
    color: 'red',
    description: 'Most chosen by active users.',
    features: [
      'Instant activation',
      'All premium features',
      'Priority support',
      'Extended access',
      'Bonus perks',
    ],
  },
  {
    id: '15days',
    label: 'Pro',
    period: '15 Days',
    price: 89,
    popular: false,
    color: 'neutral',
    description: 'Full power for two weeks.',
    features: [
      'Instant activation',
      'All premium features',
      'Priority support',
      'Extended warranty',
      'Advanced analytics',
    ],
  },
  {
    id: '30days',
    label: 'Max',
    period: '30 Days',
    price: 149,
    popular: false,
    color: 'neutral',
    description: 'A full month of full control.',
    features: [
      'Instant activation',
      'All features unlocked',
      'VIP support',
      'Dedicated manager',
      'Custom settings',
      'Extra benefits',
    ],
  },
]

// runtime prices override defaultPlans prices
function applyPrices(base: typeof defaultPlans, live: Record<string, number>) {
  return base.map(p => ({ ...p, price: live[p.id] ?? p.price }))
}

const halfYearFeatures = [
  'Instant activation',
  'All premium features',
  'VIP support 24/7',
  'Dedicated account manager',
  'Priority access',
  'Exclusive updates',
  'Advanced analytics',
  'Custom settings',
]

// ─── Plan Card ────────────────────────────────────────────────────────────────

function PlanCard({
  plan,
  onClick,
}: {
  plan: (typeof defaultPlans)[0]
  onClick: () => void
}) {
  const isPopular = plan.popular

  return (
    <div className="relative flex flex-col">
      {/* Popular badge floats above */}
      {isPopular && (
        <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 z-10">
          <div className="flex items-center gap-1.5 text-primary-foreground text-[10px] font-black uppercase tracking-[0.18em] px-3 py-1 rounded-full" style={{ background: 'linear-gradient(135deg, oklch(0.72 0.17 158) 0%, oklch(0.68 0.16 192) 100%)', boxShadow: '0 0 20px oklch(0.72 0.17 158 / 0.55)' }}>
            <Sparkles className="h-2.5 w-2.5" />
            Most Popular
          </div>
        </div>
      )}

        <button
        onClick={onClick}
        className={[
          'group relative flex flex-col flex-1 text-left rounded-2xl border p-6 transition-all duration-300 focus:outline-none overflow-hidden',
          isPopular
            ? 'border-primary/40 bg-[oklch(0.13_0.006_240)]'
            : 'border-border bg-[oklch(0.13_0.006_240)] hover:border-border/80 hover:bg-[oklch(0.16_0.006_240)]',
        ].join(' ')}
        style={isPopular ? { boxShadow: '0 0 0 1px oklch(0.72 0.17 158 / 0.3), 0 0 40px oklch(0.72 0.17 158 / 0.12)' } : undefined}
      >
        {/* Top glow line for popular */}
        {isPopular && (
          <div className="absolute inset-x-0 top-0 h-[2px]" style={{ background: 'linear-gradient(to right, oklch(0.72 0.17 158), oklch(0.68 0.16 192), oklch(0.65 0.18 248))' }} />
        )}

        {/* Label tag */}
        <div className="flex items-center justify-between mb-6">
          <span
            className={[
              'text-[10px] font-black uppercase tracking-[0.2em] px-2.5 py-1 rounded-md',
              isPopular
                ? 'bg-primary/15 text-primary border border-primary/25'
                : 'bg-secondary text-muted-foreground border border-border',
            ].join(' ')}
          >
            {plan.label}
          </span>
          <div
            className={[
              'flex items-center justify-center w-8 h-8 rounded-full border transition-all duration-300',
              isPopular
                ? 'border-primary/40 bg-primary/10 text-primary group-hover:bg-primary group-hover:text-primary-foreground'
                : 'border-border bg-transparent text-muted-foreground group-hover:border-foreground/30 group-hover:text-foreground',
            ].join(' ')}
          >
            <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
          </div>
        </div>

        {/* Period */}
        <h2
          className={[
            'text-4xl font-black tracking-tighter leading-none mb-1 transition-colors duration-300',
            isPopular ? 'text-foreground' : 'text-foreground/90 group-hover:text-foreground',
          ].join(' ')}
        >
          {plan.period}
        </h2>
        <p className="text-xs text-muted-foreground mb-6 leading-relaxed">{plan.description}</p>

        {/* Divider */}
        <div className={['h-px mb-6', isPopular ? 'bg-primary/20' : 'bg-border'].join(' ')} />

        {/* Price */}
        <div className="flex items-baseline gap-1 mb-6">
          <span className={['text-lg font-bold', isPopular ? 'text-primary/70' : 'text-muted-foreground'].join(' ')}>$</span>
          <span
            className={[
              'text-5xl font-black tracking-tighter tabular-nums leading-none',
              isPopular ? 'text-primary' : 'text-foreground',
            ].join(' ')}
          >
            {plan.price}
          </span>
          <span className="text-xs text-muted-foreground ml-1 mb-0.5 self-end">USD</span>
        </div>

        {/* CTA button */}
        <div
          className={[
            'mt-8 w-full flex items-center justify-center gap-2 font-black text-[11px] uppercase tracking-widest py-3 rounded-xl transition-all duration-300',
            isPopular
              ? 'text-primary-foreground'
              : 'bg-secondary text-foreground/70 border border-border group-hover:border-foreground/20 group-hover:text-foreground',
          ].join(' ')}
          style={isPopular ? { background: 'linear-gradient(135deg, oklch(0.72 0.17 158) 0%, oklch(0.68 0.16 192) 50%, oklch(0.65 0.18 248) 100%)', boxShadow: '0 0 20px oklch(0.72 0.17 158 / 0.35)' } : undefined}
        >
          Get {plan.period}
          <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
        </div>
      </button>
    </div>
  )
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function PaymentPage() {
  const router = useRouter()
  const user = useUser()
  const [promoCode, setPromoCode] = useState('')
  const [promoError, setPromoError] = useState('')
  const [promoLoading, setPromoLoading] = useState(false)
  const [promoSuccess, setPromoSuccess] = useState(false)
  const [livePrices, setLivePrices] = useState<Record<string, number>>({})
  const [sixMonthPrice, setSixMonthPrice] = useState(499)

  useEffect(() => {
    fetch('/api/plans')
      .then(r => r.json())
      .then((rows: { plan_id: string; price: number }[]) => {
        const map: Record<string, number> = {}
        for (const row of rows) map[row.plan_id] = Number(row.price)
        setLivePrices(map)
        if (map['6months']) setSixMonthPrice(map['6months'])
      })
      .catch(() => {})
  }, [])

  const plans = applyPrices(defaultPlans, livePrices)

  const go = (id: string) => router.push(`/checkout/${id}`)

  const handlePromo = async () => {
    if (!promoCode.trim()) return
    setPromoLoading(true)
    setPromoError('')
    const result = await activatePromoCode(promoCode)
    setPromoLoading(false)
    if (result.success) {
      setPromoSuccess(true)
      setTimeout(() => {
        if (result.isPartnership) {
          router.push('/dashboard/partner')
        } else {
          router.push('/dashboard')
        }
      }, 600)
    } else {
      setPromoError(result.error || 'Invalid promo code')
    }
  }

  return (
    <SidebarLayout user={user}>
        <main className="min-h-screen font-sans pb-24 lg:pb-0">

        {/* ══════ HERO ══════ */}
        <section className="px-4 sm:px-8 pt-6 sm:pt-14 pb-6 sm:pb-12 text-center">
          <div className="inline-flex items-center gap-2 border text-[10px] font-black uppercase tracking-[0.2em] px-3 py-1.5 rounded-full mb-6" style={{ background: 'linear-gradient(135deg, oklch(0.72 0.17 158 / 0.12), oklch(0.65 0.18 248 / 0.08))', borderColor: 'oklch(0.72 0.17 158 / 0.30)', color: 'oklch(0.76 0.17 158)' }}>
            <Zap className="h-3 w-3" />
            Instant Activation · No Hidden Fees
          </div>
          <h1 className="text-balance text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-black tracking-tighter leading-[1.0] mb-4">
            Simple, Transparent
            <br />
            <span style={{ background: 'linear-gradient(135deg, oklch(0.76 0.19 158) 0%, oklch(0.72 0.17 192) 40%, oklch(0.68 0.18 248) 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>Pricing</span>
          </h1>
          <p className="text-sm text-muted-foreground max-w-md mx-auto leading-relaxed">
            Choose the plan that fits your workflow. Pay once, activate instantly — full access from the first second.
          </p>
        </section>

        {/* ══════ PLAN CARDS ══════ */}
        <section className="px-4 sm:px-8 pb-10">
          <div className="max-w-6xl mx-auto">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-stretch pt-2 sm:pt-4">
              {plans.map((plan) => (
                <PlanCard key={plan.id} plan={plan} onClick={() => go(plan.id)} />
              ))}
            </div>
          </div>
        </section>

        {/* ══════ LIFETIME ══════ */}
        <section className="px-4 sm:px-8 pb-10">
          <div className="max-w-6xl mx-auto">

            {/* Divider with label */}
            <div className="flex items-center gap-4 mb-6">
              <div className="h-px flex-1 bg-border" />
              <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.22em] text-muted-foreground/50">
                <Crown className="h-3 w-3 text-primary/60" />
                Best Value Plan
              </div>
              <div className="h-px flex-1 bg-border" />
            </div>

            <button
              onClick={() => go('6months')}
              className="group relative w-full text-left rounded-2xl border border-primary/30 bg-[oklch(0.13_0.004_240)] overflow-hidden focus:outline-none hover:border-primary/60 transition-all duration-300 shadow-[0_0_0_1px_oklch(0.65_0.22_142_/_0.1)] hover:shadow-[0_0_60px_oklch(0.65_0.22_142_/_0.15)]"
            >
              {/* Top line */}
              <div className="absolute inset-x-0 top-0 h-[2px]" style={{ background: 'linear-gradient(to right, oklch(0.72 0.17 158), oklch(0.68 0.16 192), oklch(0.65 0.18 248))' }} />

              {/* Subtle dot grid */}
              <div
                className="absolute inset-0 opacity-[0.03] pointer-events-none"
                style={{
                  backgroundImage:
                    'radial-gradient(circle, oklch(0.68 0.07 152) 1px, transparent 1px)',
                  backgroundSize: '28px 28px',
                }}
              />

              <div className="relative p-6 sm:p-8 md:p-10">
                <div className="flex flex-col lg:flex-row lg:items-center gap-6 lg:gap-12">

                  {/* Left: headline + price */}
                  <div className="flex-shrink-0">
                    <div className="flex items-center gap-2 mb-4">
                      <span className="text-[10px] font-black uppercase tracking-[0.2em] bg-primary/15 border border-primary/25 text-primary px-2.5 py-1 rounded-md">
                        Best Value
                      </span>
                      <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/40 bg-secondary border border-border px-2.5 py-1 rounded-md">
                        6 months
                      </span>
                    </div>
                    <h2 className="text-4xl sm:text-5xl font-black tracking-tighter leading-none mb-2">
                      6 Months
                    </h2>
                    <p className="text-sm text-muted-foreground max-w-xs leading-relaxed mb-6">
                      Half a year of uninterrupted access. All features, all updates, all support — included.
                    </p>
                    {/* Price */}
                    <div className="flex items-baseline gap-2">
                      <span className="text-2xl font-bold text-primary/60">$</span>
                      <span className="text-5xl sm:text-6xl md:text-7xl font-black text-primary tracking-tighter tabular-nums leading-none">
                        {sixMonthPrice}
                      </span>
                      <div className="flex flex-col self-end mb-2 ml-1">
                        <span className="text-[10px] font-black uppercase tracking-wider text-primary/50">~${Math.round(sixMonthPrice/6)}/mo</span>
                        <span className="text-[10px] text-muted-foreground">save 44%</span>
                      </div>
                    </div>
                  </div>

                  {/* Center: features */}
                  <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-3">
                    {halfYearFeatures.map((f) => (
                      <div key={f} className="flex items-center gap-3">
                        <div className="flex items-center justify-center w-5 h-5 rounded-full bg-primary/15 shrink-0">
                          <Check className="h-3 w-3 text-primary" />
                        </div>
                        <span className="text-[12px] text-muted-foreground">{f}</span>
                      </div>
                    ))}
                  </div>

                  {/* Right: CTA */}
                  <div className="lg:flex-shrink-0 lg:w-52 w-full sm:max-w-xs">
                    <div className="flex flex-col gap-3">
              <div className="w-full flex items-center justify-center gap-2 text-primary-foreground font-black text-[11px] uppercase tracking-widest py-4 rounded-xl transition-all duration-300" style={{ background: 'linear-gradient(135deg, oklch(0.72 0.17 158) 0%, oklch(0.68 0.16 192) 50%, oklch(0.65 0.18 248) 100%)', boxShadow: '0 0 28px oklch(0.72 0.17 158 / 0.35)' }}>
                        Get 6 Months
                        <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                      </div>
                      <p className="text-center text-[10px] text-muted-foreground/60 leading-snug">
                        Secure checkout. Instant delivery.
                      </p>
                    </div>
                  </div>

                </div>
              </div>
            </button>
          </div>
        </section>

        {/* ══════ STATS BAR ══════ */}
        <section className="px-4 sm:px-8 pb-10">
          <div className="max-w-6xl mx-auto">
            <div className="relative rounded-2xl border border-border bg-[oklch(0.13_0.004_240)] overflow-hidden">
              {/* subtle top glow */}
              <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/40 to-transparent" />

              <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-border">
                {[
                  { value: '99.9%', label: 'Uptime',    sub: 'guaranteed SLA',      hue: 158 },
                  { value: '24/7',  label: 'Support',   sub: 'via Telegram',         hue: 248 },
                  { value: '50+',   label: 'Countries', sub: 'worldwide coverage',   hue: 192 },
                ].map(({ value, label, sub, hue }, i) => (
                  <div
                    key={label}
                    className="flex flex-col items-center justify-center gap-1 px-4 sm:px-6 py-5 sm:py-8 text-center"
                  >
                    <span className="text-4xl sm:text-5xl font-black tracking-tighter leading-none tabular-nums"
                      style={{
                        background: `linear-gradient(135deg, oklch(0.76 0.19 ${hue}) 0%, oklch(0.68 0.16 ${hue + 20}) 100%)`,
                        WebkitBackgroundClip: 'text',
                        WebkitTextFillColor: 'transparent',
                        backgroundClip: 'text',
                        filter: `drop-shadow(0 0 16px oklch(0.72 0.17 ${hue} / 0.4))`,
                      }}
                    >
                      {value}
                    </span>
                    <span className="text-[11px] font-black uppercase tracking-[0.18em] text-foreground/80 mt-1">
                      {label}
                    </span>
                    <span className="text-[10px] text-muted-foreground/50 leading-snug">{sub}</span>
                  </div>
                ))}
              </div>

              <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-primary/20 to-transparent" />
            </div>
          </div>
        </section>

        {/* ══════ TRUST BAR ══════ */}
        <section className="px-4 sm:px-8 pb-6">
          <div className="max-w-6xl mx-auto border-t border-border pt-8">
            <div className="flex flex-wrap gap-x-8 gap-y-4">
              {[
                { icon: Lock,  label: '256-bit SSL Encrypted' },
                { icon: Zap,   label: 'Instant Activation' },
                { icon: Shield, label: 'Zero-Risk Payment' },
                { icon: Crown, label: 'VIP Support 24/7' },
              ].map(({ icon: Icon, label }) => (
                <div key={label} className="flex items-center gap-2.5">
                  <Icon className="h-4 w-4 text-primary/70 shrink-0" />
                  <span className="text-[11px] font-semibold text-muted-foreground">{label}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ══════ ACTIVATE KEY ══════ */}
        <section className="px-4 sm:px-8 pb-20 lg:pb-16">
          <div className="max-w-6xl mx-auto">
            <div
              className="relative rounded-2xl border overflow-hidden"
              style={{
                borderColor: 'oklch(0.72 0.17 158 / 0.25)',
                background: 'linear-gradient(145deg, oklch(0.135 0.008 240) 0%, oklch(0.12 0.006 240) 100%)',
              }}
            >
              {/* Top accent line */}
              <div className="h-[2px]" style={{ background: 'linear-gradient(to right, oklch(0.72 0.17 158), oklch(0.68 0.16 192), oklch(0.65 0.18 248))' }} />

              <div className="p-6 sm:p-8 flex flex-col sm:flex-row sm:items-start gap-6 sm:gap-10">
                {/* Left: info */}
                <div className="flex-1">
                  <div
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-widest mb-4"
                    style={{ background: 'oklch(0.72 0.17 158 / 0.12)', border: '1px solid oklch(0.72 0.17 158 / 0.30)', color: 'oklch(0.76 0.17 158)' }}
                  >
                    <Zap className="h-2.5 w-2.5" />
                    Key Activation
                  </div>
                  <h3 className="text-lg font-black mb-1">Have an access key?</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed max-w-sm">
                    Enter your activation key to instantly unlock a 7-day subscription and partnership access with $500 balance — no payment required.
                  </p>
                  <ul className="mt-4 flex flex-col gap-2">
                    {[
                      '7-day subscription, instant activation',
                      'Partnership dashboard with $500 balance',
                      'Full API access & dedicated key',
                    ].map((f) => (
                      <li key={f} className="flex items-center gap-2 text-xs text-muted-foreground">
                        <div
                          className="w-4 h-4 rounded-full flex items-center justify-center flex-shrink-0"
                          style={{ background: 'oklch(0.72 0.17 158 / 0.15)', border: '1px solid oklch(0.72 0.17 158 / 0.40)' }}
                        >
                          <Check className="h-2.5 w-2.5 text-primary" />
                        </div>
                        {f}
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Right: input */}
                <div className="flex flex-col gap-2 sm:w-72 w-full flex-shrink-0">
                  <p className="text-[10px] font-black uppercase tracking-[0.18em] text-muted-foreground/60">
                    Enter activation key
                  </p>
                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <Tag className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground/40 pointer-events-none" />
                      <Input
                        placeholder="ENTER KEY"
                        value={promoCode}
                        onChange={(e) => {
                          setPromoCode(e.target.value.toUpperCase())
                          setPromoError('')
                        }}
                        onKeyDown={(e) => e.key === 'Enter' && handlePromo()}
                        autoCapitalize="characters"
                        autoCorrect="off"
                        spellCheck={false}
                        enterKeyHint="done"
                        className={[
                          'pl-9 h-12 w-full bg-background/60 border font-mono text-xs uppercase tracking-widest rounded-xl',
                          promoError ? 'border-destructive/60 focus:border-destructive' : 'border-border',
                          promoSuccess ? 'border-green-500/60' : '',
                        ].join(' ')}
                      />
                    </div>
                    <button
                      onClick={handlePromo}
                      disabled={promoLoading || !promoCode.trim()}
                      className="h-12 px-5 flex items-center gap-1.5 disabled:opacity-40 text-primary-foreground font-black text-[10px] uppercase tracking-widest rounded-xl transition-all duration-200 flex-shrink-0"
                      style={{
                        background: 'linear-gradient(135deg, oklch(0.72 0.17 158) 0%, oklch(0.65 0.18 248) 100%)',
                        boxShadow: '0 0 20px oklch(0.72 0.17 158 / 0.30)',
                      }}
                    >
                      {promoLoading ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : promoSuccess ? (
                        <Check className="h-3.5 w-3.5" />
                      ) : (
                        'Activate'
                      )}
                    </button>
                  </div>
                  {promoError && (
                    <p className="text-[10px] text-destructive font-semibold">{promoError}</p>
                  )}
                  {promoSuccess && (
                    <p className="text-[10px] text-green-400 font-semibold">Key activated! Redirecting to dashboard...</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>

      </main>
    </SidebarLayout>
  )
}
