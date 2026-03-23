'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import { useParams } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { cn } from '@/lib/utils'
import { SidebarLayout } from '@/components/app-sidebar'
import { useUser } from '@/hooks/use-user'
import {
  ArrowLeft, Check, Copy, Tag, Mail, ShieldCheck,
  Zap, Clock, Crown, Star, ChevronRight, Sparkles,
  Loader2, RefreshCw, AlertTriangle,
} from 'lucide-react'

/* ─── Data ─────────────────────────────────────────────────── */

const PLANS: Record<string, {
  id: string; name: string; price: number; duration: string
  badge?: string; description: string; features: string[]
}> = {
  '3days': {
    id: '3days', name: '3 Days', price: 39, duration: '3 days',
    description: 'Perfect for a quick trial. Full access to all features.',
    features: ['Fast activation', 'Email support', 'Secure payment', 'Basic features'],
  },
  '7days': {
    id: '7days', name: '7 Days', price: 59, duration: '7 days', badge: 'Popular',
    description: 'Most popular choice. Great balance of price and access period.',
    features: ['Instant activation', 'Priority support', 'Secure payment', 'Extended access', 'Premium features'],
  },
  '15days': {
    id: '15days', name: '15 Days', price: 89, duration: '15 days',
    description: 'Great value for extended use with all premium features included.',
    features: ['Instant activation', 'Priority support', 'Secure payment', 'Extended warranty', 'All premium features'],
  },
  '30days': {
    id: '30days', name: '30 Days', price: 149, duration: '30 days',
    description: 'Best for power users who need maximum uptime and full feature access.',
    features: ['Instant activation', 'VIP support', 'Secure payment', 'Extended warranty', 'All premium features', 'Extra benefits'],
  },
  '6months': {
    id: '6months', name: '6 Months', price: 499, duration: '6 months', badge: 'Best Value',
    description: 'Half a year of uninterrupted access. All features, all updates, all support.',
    features: ['Instant activation', 'VIP support 24/7', 'Secure payment', 'All premium features', 'Exclusive updates', 'Priority access', 'Advanced analytics', 'Custom settings'],
  },
  'partnership': {
    id: 'partnership', name: 'Partnership', price: 210, duration: 'API Access', badge: 'Partner',
    description: 'Full REST API access. Voice calls, SMS, CallerID spoofing, webhooks. The $210 entry fee is credited to your balance.',
    features: ['Full REST API access', 'Voice calls & SMS', 'CallerID spoofing', 'Webhooks & callbacks', 'Dedicated API key', 'Balance system', 'Priority support 24/7'],
  },
}

const COINS = [
  { id: 'btc',  name: 'Bitcoin',  symbol: 'BTC',  address: 'bc1qfdtx08z75z6kjjjw5g5kqafy30dayqxr5646z4',  network: 'Bitcoin Network', color: '#F7931A', logo: 'https://cdn.jsdelivr.net/gh/spothq/cryptocurrency-icons@master/128/color/btc.png',  networks: null },
  { id: 'eth',  name: 'Ethereum', symbol: 'ETH',  address: '0xe4718aB7Da45aE6CBbf4Be2E21644890acb928F7',   network: 'ERC-20',          color: '#627EEA', logo: 'https://cdn.jsdelivr.net/gh/spothq/cryptocurrency-icons@master/128/color/eth.png',  networks: null },
  { id: 'ltc',  name: 'Litecoin', symbol: 'LTC',  address: 'ltc1qc83lh7zn2ez0x0sd5lsvc2yhxax56vpf80dkqx', network: 'Litecoin Network', color: '#A5A5A5', logo: 'https://cdn.jsdelivr.net/gh/spothq/cryptocurrency-icons@master/128/color/ltc.png',  networks: null },
  {
    id: 'usdt', name: 'Tether', symbol: 'USDT', address: '', network: '', color: '#26A17B',
    logo: 'https://cdn.jsdelivr.net/gh/spothq/cryptocurrency-icons@master/128/color/usdt.png',
    networks: [
      { id: 'trc20', label: 'TRC-20', sublabel: 'Tron Network',     address: 'TTqmJp1TNs6ZxBfEfi2Zfr1h9DGeT4TEt8' },
      { id: 'bep20', label: 'BEP-20', sublabel: 'BNB Smart Chain',  address: '0xe4718aB7Da45aE6CBbf4Be2E21644890acb928F7' },
      { id: 'erc20', label: 'ERC-20', sublabel: 'Ethereum Network', address: '0xe4718aB7Da45aE6CBbf4Be2E21644890acb928F7' },
    ],
  },
]



type Step = 'coin' | 'network' | 'details'
type SelectedCoin = { id: string; name: string; symbol: string; address: string; network: string; color: string }

/* ─── Animated step indicator ──────────────────────────────── */

function StepIndicator({ step }: { step: Step }) {
  const steps = [
    { key: 'coin',    num: 1, label: 'Choose coin' },
    { key: 'network', num: 2, label: 'Select network' },
    { key: 'details', num: 3, label: 'Send payment' },
  ]
  const activeIdx = steps.findIndex(s => s.key === step)

  return (
    <div className="flex items-center gap-0">
      {steps.map((s, i) => {
        const done    = i < activeIdx
        const active  = i === activeIdx
        const pending = i > activeIdx
        return (
          <div key={s.key} className="flex items-center gap-0 flex-1 last:flex-none">
            <div className="flex items-center gap-2.5 flex-shrink-0">
              {/* Circle */}
              <div className={cn(
                'w-8 h-8 rounded-full flex items-center justify-center text-xs font-black transition-all duration-500 relative',
                done    && 'text-primary-foreground',
                active  && 'text-white scale-110',
                pending && 'text-muted-foreground bg-muted border border-border',
              )}
                style={done ? {
                  background: 'linear-gradient(135deg, oklch(0.72 0.17 158), oklch(0.65 0.18 248))',
                  boxShadow: '0 0 12px oklch(0.72 0.17 158 / 0.4)',
                } : active ? {
                  background: 'linear-gradient(135deg, oklch(0.72 0.17 158), oklch(0.65 0.18 248))',
                  boxShadow: '0 0 20px oklch(0.72 0.17 158 / 0.55)',
                } : undefined}
              >
                {done ? <Check className="h-3.5 w-3.5" /> : s.num}
                {active && (
                  <span className="absolute inset-0 rounded-full animate-ping opacity-30" style={{ background: 'oklch(0.72 0.17 158)' }} />
                )}
              </div>
              {/* Label */}
              <span className={cn(
                'text-sm font-bold hidden sm:block transition-all duration-300',
                active  ? 'text-foreground' : 'text-muted-foreground',
              )}>{s.label}</span>
            </div>
            {/* Connector */}
            {i < steps.length - 1 && (
              <div className="flex-1 mx-3 h-[2px] rounded-full overflow-hidden bg-border/40">
                <div
                  className="h-full rounded-full transition-all duration-700 ease-out"
                  style={{
                    width: i < activeIdx ? '100%' : '0%',
                    background: 'linear-gradient(to right, oklch(0.72 0.17 158), oklch(0.65 0.18 248))',
                  }}
                />
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}

/* ─── Page ──────────────────────────────────────────────────── */

interface CheckoutClientProps {
  initialPrices: Record<string, number>
}

export default function CheckoutClient({ initialPrices }: CheckoutClientProps) {
  const params  = useParams()
  const planId  = (params?.planId as string) ?? ''
  const currentUser = useUser()

  // Apply server-loaded prices over the static PLANS map
  const plans = Object.fromEntries(
    Object.entries(PLANS).map(([key, p]) => [
      key,
      { ...p, price: initialPrices[key] ?? p.price },
    ])
  )

  const plan = plans[planId] ?? plans['7days']

  const [step,         setStep]         = useState<Step>('coin')
  const [coin,         setCoin]         = useState<SelectedCoin | null>(null)
  const [pendingCoin,  setPendingCoin]  = useState<typeof COINS[0] | null>(null)
  const [copied,       setCopied]       = useState(false)
  const [promo,        setPromo]        = useState('')
  const [promoApplied, setPromoApplied] = useState(false)
  const [discount,     setDiscount]     = useState(0) // computed $ amount off
  const [promoError,   setPromoError]   = useState('')
  const [promoLoading, setPromoLoading] = useState(false)
  const [email,        setEmail]        = useState('')
  const [emailError,   setEmailError]   = useState('')
  const [mounted,      setMounted]      = useState(false)

  // Payment tracking
  const [orderId,         setOrderId]         = useState<string | null>(null)
  const [payAddress,      setPayAddress]       = useState<string | null>(null)
  const [payStatus,       setPayStatus]        = useState<'WAIT' | 'PARTIAL' | 'PAID' | 'EXPIRED' | null>(null)
  const [paymentCount,    setPaymentCount]     = useState(0)
  const [payLoading,      setPayLoading]       = useState(false)
  const [payError,        setPayError]         = useState('')
  const [originalAddress, setOriginalAddress]  = useState<string | null>(null)
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null)

  useEffect(() => { setTimeout(() => setMounted(true), 60) }, [])

  const finalPrice = promoApplied
    ? Math.max(0, plan.price - discount).toFixed(2)
    : plan.price.toFixed(2)

  const COINGECKO_IDS: Record<string, string> = {
    btc: 'bitcoin', eth: 'ethereum', ltc: 'litecoin', usdt: 'tether',
  }

  const [cryptoPrices,  setCryptoPrices]  = useState<Record<string, number>>({})
  const [pricesLoading, setPricesLoading] = useState(false)

  const fetchPrices = useCallback(async () => {
    setPricesLoading(true)
    try {
      const ids = Object.values(COINGECKO_IDS).join(',')
      const res  = await fetch(`https://api.coingecko.com/api/v3/simple/price?ids=${ids}&vs_currencies=usd`)
      const data = await res.json()
      const prices: Record<string, number> = {}
      for (const [symbol, geckoId] of Object.entries(COINGECKO_IDS)) {
        if (data[geckoId]?.usd) prices[symbol] = data[geckoId].usd
      }
      setCryptoPrices(prices)
    } catch { /* silent */ } finally { setPricesLoading(false) }
  }, [])

  useEffect(() => { fetchPrices(); const t = setInterval(fetchPrices, 60_000); return () => clearInterval(t) }, [fetchPrices])

  function getCryptoAmount(coinId: string): string | null {
    const price = cryptoPrices[coinId]
    if (!price) return null
    const usd = parseFloat(finalPrice)
    if (coinId === 'usdt') return usd.toFixed(2)
    const amount = usd / price
    if (amount < 0.0001) return amount.toFixed(8)
    if (amount < 0.01)   return amount.toFixed(6)
    if (amount < 1)      return amount.toFixed(5)
    return amount.toFixed(4)
  }

  const validateEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)

  // Create payment in DB and start polling
  const createPayment = useCallback(async (selectedCoin: SelectedCoin) => {
    setPayLoading(true); setPayError('')
    try {
      const res = await fetch('/api/create-payment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          planId: plan.id,
          planName: plan.name,
          amount: parseFloat(finalPrice),
          coin: selectedCoin.id,
          network: selectedCoin.id === 'usdt' ? selectedCoin.network.match(/(trc20|bep20|erc20)/i)?.[0]?.toLowerCase() ?? null : null,
          email,
          promoCode: promoApplied ? promo : null,
          discountAmount: promoApplied ? discount : 0,
        }),
      })
      const data = await res.json()
      if (!res.ok) { setPayError(data.error ?? 'Failed to create payment'); return }
      setOrderId(data.orderId)
      setPayAddress(data.address)
      setOriginalAddress(data.address)
      setPayStatus('WAIT')
      setPaymentCount(0)
    } catch {
      setPayError('Network error. Please try again.')
    } finally {
      setPayLoading(false)
    }
  }, [plan, finalPrice, email, promo, promoApplied, discount])

  // Poll payment status every 5s
  const pollStatus = useCallback(async (oid: string) => {
    try {
      const res = await fetch(`/api/payment-status?orderId=${oid}`)
      if (!res.ok) return
      const data = await res.json()
      setPayStatus(data.status)
      setPaymentCount(data.paymentCount ?? 0)
      if (data.status === 'PARTIAL' && data.address) setPayAddress(data.address)
      if (data.status === 'PAID' || data.status === 'EXPIRED') {
        if (pollRef.current) clearInterval(pollRef.current)
      }
    } catch {}
  }, [])

  // Start/stop polling when orderId changes
  useEffect(() => {
    if (!orderId) return
    pollRef.current = setInterval(() => pollStatus(orderId), 5000)
    return () => { if (pollRef.current) clearInterval(pollRef.current) }
  }, [orderId, pollStatus])

  // Stop polling on unmount
  useEffect(() => {
    return () => { if (pollRef.current) clearInterval(pollRef.current) }
  }, [])

  const handleSelectCoin = (c: typeof COINS[0]) => {
    if (!email.trim() || !validateEmail(email)) {
      setEmailError('Please enter a valid email address before proceeding')
      document.getElementById('checkout-email')?.focus()
      return
    }
    setEmailError('')
    if (c.networks) { setPendingCoin(c); setStep('network') }
    else {
      const selected: SelectedCoin = { id: c.id, name: c.name, symbol: c.symbol, address: c.address, network: c.network, color: c.color }
      setCoin(selected)
      setStep('details')
      createPayment(selected)
    }
  }

  const handleSelectNetwork = (net: { id: string; label: string; sublabel: string; address: string }) => {
    if (!pendingCoin) return
    const selected: SelectedCoin = { id: pendingCoin.id, name: pendingCoin.name, symbol: pendingCoin.symbol, address: net.address, network: `${pendingCoin.symbol} ${net.label} (${net.sublabel})`, color: pendingCoin.color }
    setCoin(selected)
    setStep('details')
    createPayment(selected)
  }

  const handleCopy = () => {
    const addr = payAddress ?? coin?.address
    if (!addr) return
    navigator.clipboard.writeText(addr)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handleApplyPromo = async () => {
    const code = promo.trim().toUpperCase()
    if (!code) { setPromoError('Enter a promo code'); return }
    setPromoLoading(true); setPromoError('')
    try {
      const res = await fetch('/api/promo/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code }),
      })
      const data = await res.json()
      if (!res.ok) { setPromoError(data.error ?? 'Invalid promo code'); setPromoApplied(false); setDiscount(0); return }
      const off = data.discount_type === 'flat'
        ? data.discount_amount
        : Math.round(plan.price * data.discount_amount / 100 * 100) / 100
      setDiscount(off); setPromoApplied(true); setPromoError('')
    } catch {
      setPromoError('Failed to validate promo code')
    } finally { setPromoLoading(false) }
  }

  return (
    <div className="min-h-screen bg-background font-sans">
      {/* Grid bg */}
      <div className="fixed inset-0 pointer-events-none bg-[linear-gradient(to_right,oklch(0.3_0_0/0.04)_1px,transparent_1px),linear-gradient(to_bottom,oklch(0.3_0_0/0.04)_1px,transparent_1px)] bg-[size:44px_44px]" />
      {/* Ambient glows */}
      <div className="fixed top-[-100px] right-[-60px] w-[380px] h-[380px] rounded-full pointer-events-none" style={{ background: 'oklch(0.72 0.17 158 / 0.07)', filter: 'blur(110px)' }} />
      <div className="fixed bottom-[-80px] left-[100px] w-[300px] h-[300px] rounded-full pointer-events-none" style={{ background: 'oklch(0.65 0.18 248 / 0.05)', filter: 'blur(90px)' }} />

      <SidebarLayout user={currentUser}>
        {/* Extra bottom padding on mobile so QR and payment details clear the bottom nav */}
        <main className="relative z-10 mx-auto max-w-6xl px-4 py-6 sm:py-12 pt-6 lg:pt-12 pb-32 lg:pb-12">

          {/* Back button */}
          <button
            onClick={() => window.history.back()}
            className={cn('inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-all mb-6 group', mounted ? 'opacity-100' : 'opacity-0')}
          >
            <ArrowLeft className="h-4 w-4 group-hover:-translate-x-0.5 transition-transform" />
            Back
          </button>

          {/* Page title */}
          <div className={cn('mb-6 sm:mb-10 text-center transition-all duration-700', mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4')}>
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border mb-4" style={{ background: 'oklch(0.72 0.17 158 / 0.10)', borderColor: 'oklch(0.72 0.17 158 / 0.30)' }}>
              <Sparkles className="h-3 w-3 text-primary" />
              <span className="text-[10px] font-black uppercase tracking-widest text-primary">Checkout</span>
            </div>
            <h1 className="text-2xl sm:text-4xl md:text-5xl font-extrabold text-balance tracking-tight">
              Complete your{' '}
              <span style={{ background: 'linear-gradient(135deg, oklch(0.76 0.19 158) 0%, oklch(0.68 0.18 248) 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
                purchase
              </span>
            </h1>
          </div>

          <div className="grid lg:grid-cols-[360px_1fr] gap-6 items-start">

            {/* ── LEFT: Plan summary — sticky on desktop, shown below on mobile ── */}
            <div
              className={cn(
                'rounded-2xl border overflow-hidden order-2 lg:order-1 lg:sticky lg:top-24 transition-all duration-700',
                mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6',
              )}
              style={{
                transitionDelay: '100ms',
                borderColor: 'oklch(0.72 0.17 158 / 0.25)',
                background: 'linear-gradient(145deg, oklch(0.135 0.008 240) 0%, oklch(0.12 0.006 240) 100%)',
              }}
            >
              {/* Top gradient line */}
              <div className="h-[2px]" style={{ background: 'linear-gradient(to right, oklch(0.72 0.17 158), oklch(0.68 0.16 192), oklch(0.65 0.18 248))' }} />

              <div className="p-7 flex flex-col gap-5">
                {/* Badge */}
                {plan.badge && (
                  <div className="inline-flex w-fit items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider text-primary"
                    style={{ background: 'oklch(0.72 0.17 158 / 0.12)', border: '1px solid oklch(0.72 0.17 158 / 0.30)' }}>
                    {plan.id === 'partnership' ? <Crown className="h-3 w-3" /> : <Star className="h-3 w-3" />}
                    {plan.badge}
                  </div>
                )}

                {/* Plan name */}
                <div>
                  <p className="text-[9px] text-muted-foreground uppercase tracking-[0.2em] mb-1 font-black">You are purchasing</p>
                  <h2 className="text-3xl font-extrabold mb-0.5">{plan.name}</h2>
                  <p className="text-sm text-muted-foreground">{plan.duration}</p>
                </div>

                <p className="text-sm text-muted-foreground leading-relaxed">{plan.description}</p>

                {/* Features */}
                <ul className="space-y-2">
                  {plan.features.map((f, i) => (
                    <li key={f} className="flex items-center gap-2.5 text-sm text-foreground/80"
                      style={{ animationDelay: `${i * 60}ms` }}>
                      <div className="w-4 h-4 rounded-full flex items-center justify-center flex-shrink-0"
                        style={{ background: 'oklch(0.72 0.17 158 / 0.15)', border: '1px solid oklch(0.72 0.17 158 / 0.40)' }}>
                        <Check className="h-2.5 w-2.5 text-primary" />
                      </div>
                      {f}
                    </li>
                  ))}
                </ul>

                {/* Price summary */}
                <div className="pt-4 border-t" style={{ borderColor: 'oklch(0.22 0.007 240 / 0.50)' }}>
                  <div className="flex items-center justify-between text-sm text-muted-foreground mb-1.5">
                    <span>Subtotal</span>
                    <span>${plan.price.toFixed(2)}</span>
                  </div>
                  {promoApplied && (
                    <div className="flex items-center justify-between text-sm text-primary mb-1.5">
                      <span className="flex items-center gap-1.5">
                        <Tag className="h-3 w-3" />
                        Promo discount
                      </span>
                      <span>-${discount.toFixed(2)}</span>
                    </div>
                  )}
                  <div className="flex items-center justify-between mt-3 p-3 rounded-xl"
                    style={{ background: 'oklch(0.72 0.17 158 / 0.08)', border: '1px solid oklch(0.72 0.17 158 / 0.20)' }}>
                    <span className="font-black text-base">Total</span>
                    <span className="text-2xl font-black" style={{ background: 'linear-gradient(135deg, oklch(0.76 0.19 158), oklch(0.68 0.18 248))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
                      ${finalPrice}
                    </span>
                  </div>
                </div>

                {/* Trust badges */}
                <div className="pt-3 border-t flex flex-col gap-2" style={{ borderColor: 'oklch(0.22 0.007 240 / 0.50)' }}>
                  {[
                    { icon: ShieldCheck, label: 'Secure crypto payment',               color: 'oklch(0.72 0.17 158)' },
                    { icon: Zap,         label: 'Instant activation after confirmation', color: 'oklch(0.78 0.18 78)'  },
                    { icon: Clock,       label: '24/7 support via Telegram',            color: 'oklch(0.65 0.18 248)' },
                  ].map(({ icon: Icon, label, color }) => (
                    <div key={label} className="flex items-center gap-2 text-xs text-muted-foreground">
                      <Icon className="h-3.5 w-3.5 flex-shrink-0" style={{ color }} />
                      {label}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* ── RIGHT: Payment steps ── */}
            <div className="flex flex-col gap-5 order-1 lg:order-2">

              {/* Step indicator */}
              <div className={cn(
                'rounded-2xl border p-5 transition-all duration-700',
                mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6',
              )}
                style={{
                  transitionDelay: '180ms',
                  borderColor: 'oklch(0.22 0.007 240 / 0.50)',
                  background: 'oklch(0.135 0.006 240)',
                }}>
                <StepIndicator step={step} />
              </div>

              {/* ── STEP 1: Select coin ── */}
              {step === 'coin' && (
                <div
                  className={cn(
                    'rounded-2xl border overflow-hidden transition-all duration-500',
                    mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6',
                  )}
                  style={{
                    transitionDelay: '240ms',
                    borderColor: 'oklch(0.22 0.007 240 / 0.50)',
                    background: 'linear-gradient(145deg, oklch(0.135 0.006 240) 0%, oklch(0.12 0.004 240) 100%)',
                  }}
                >
                  <div className="h-[2px]" style={{ background: 'linear-gradient(to right, transparent, oklch(0.65 0.18 248 / 0.6), oklch(0.68 0.16 192 / 0.4), transparent)' }} />
                  <div className="p-7 flex flex-col gap-6">
                    <div>
                      <h3 className="text-xl font-black mb-1">Select a cryptocurrency</h3>
                      <p className="text-sm text-muted-foreground">
                        Choose which coin to pay{' '}
                        <span className="font-bold text-foreground">${finalPrice}</span>
                      </p>
                    </div>

                    {/* Email (required, before coins) */}
                    <div className="p-4 rounded-xl border" style={{ borderColor: emailError ? 'oklch(0.65 0.25 25 / 0.50)' : 'oklch(0.22 0.007 240 / 0.50)', background: emailError ? 'oklch(0.65 0.25 25 / 0.05)' : 'oklch(0.115 0.005 240)' }}>
                      <Label className="flex items-center gap-2 text-sm font-black mb-2.5">
                        <div className="w-6 h-6 rounded-lg flex items-center justify-center" style={{ background: 'oklch(0.65 0.18 248 / 0.12)', border: '1px solid oklch(0.65 0.18 248 / 0.30)' }}>
                          <Mail className="h-3 w-3" style={{ color: 'oklch(0.68 0.18 248)' }} />
                        </div>
                        Email address
                        <span className="text-destructive">*</span>
                      </Label>
                      <Input
                        id="checkout-email"
                        type="email"
                        inputMode="email"
                        autoComplete="email"
                        placeholder="you@example.com"
                        value={email}
                        onChange={(e) => { setEmail(e.target.value); setEmailError('') }}
                        className={cn('bg-secondary border-border focus:border-primary h-12 text-base', emailError && 'border-destructive/60')}
                      />
                      {emailError
                        ? <p className="text-xs text-destructive mt-1.5">{emailError}</p>
                        : <p className="text-xs text-muted-foreground mt-1.5">Required. Your receipt will be sent to this email.</p>
                      }
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      {COINS.map((c, i) => {
                        const cryptoAmt = getCryptoAmount(c.id)
                        return (
                          <button
                            key={c.id}
                            onClick={() => handleSelectCoin(c)}
                            className="group relative flex flex-col items-center gap-3 p-5 rounded-2xl border transition-all duration-300 overflow-hidden"
                            style={{
                              borderColor: 'oklch(0.22 0.007 240 / 0.60)',
                              background: 'oklch(0.115 0.005 240)',
                              animationDelay: `${i * 60}ms`,
                            }}
                            onMouseEnter={e => {
                              (e.currentTarget as HTMLElement).style.borderColor = `${c.color}55`
                              ;(e.currentTarget as HTMLElement).style.background = `${c.color}0A`
                              ;(e.currentTarget as HTMLElement).style.transform = 'translateY(-3px)'
                              ;(e.currentTarget as HTMLElement).style.boxShadow = `0 8px 32px ${c.color}20`
                            }}
                            onMouseLeave={e => {
                              (e.currentTarget as HTMLElement).style.borderColor = 'oklch(0.22 0.007 240 / 0.60)'
                              ;(e.currentTarget as HTMLElement).style.background = 'oklch(0.115 0.005 240)'
                              ;(e.currentTarget as HTMLElement).style.transform = 'translateY(0)'
                              ;(e.currentTarget as HTMLElement).style.boxShadow = 'none'
                            }}
                          >
                            {/* Glow behind logo */}
                            <div className="absolute top-3 left-1/2 -translate-x-1/2 w-10 h-10 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300 blur-xl" style={{ background: c.color }} />
                            <img src={c.logo} alt={c.name} width={52} height={52} className="w-13 h-13 rounded-full object-contain relative z-10 transition-transform duration-300 group-hover:scale-110 drop-shadow-lg" />
                            <div className="text-center relative z-10">
                              <div className="text-sm font-black transition-colors duration-200">{c.symbol}</div>
                              <div className="text-[11px] text-muted-foreground leading-tight">{c.name}</div>
                              {pricesLoading ? (
                                <div className="text-[10px] text-muted-foreground/60 mt-1 animate-pulse">Loading...</div>
                              ) : cryptoAmt ? (
                                <div className="text-[11px] font-bold mt-1.5 tabular-nums" style={{ color: c.color }}>{cryptoAmt} {c.symbol}</div>
                              ) : (
                                <div className="text-[10px] text-muted-foreground/60 mt-1">{c.networks ? 'Select network' : c.network}</div>
                              )}
                            </div>
                            {/* Arrow hint */}
                            <ChevronRight className="absolute right-2 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground/30 opacity-0 group-hover:opacity-100 transition-opacity duration-200" />
                          </button>
                        )
                      })}
                    </div>

                    {/* Promo code */}
                    <div className="pt-5 border-t" style={{ borderColor: 'oklch(0.22 0.007 240 / 0.50)' }}>
                      <Label className="flex items-center gap-2 text-sm font-black mb-2.5">
                        <div className="w-6 h-6 rounded-lg flex items-center justify-center" style={{ background: 'oklch(0.72 0.17 158 / 0.12)', border: '1px solid oklch(0.72 0.17 158 / 0.30)' }}>
                          <Tag className="h-3 w-3 text-primary" />
                        </div>
                        Promo code
                      </Label>
                      <div className="flex gap-2">
                        <Input
                          placeholder="Enter promo code"
                          value={promo}
                          onChange={(e) => { setPromo(e.target.value); setPromoError('') }}
                          className={cn('flex-1 bg-secondary border-border focus:border-primary h-12 text-base uppercase', promoApplied && 'border-primary/50 bg-primary/5', promoError && 'border-destructive/60')}
                          disabled={promoApplied}
                          autoCapitalize="characters"
                          autoCorrect="off"
                          spellCheck={false}
                        />
                        <Button onClick={handleApplyPromo} disabled={promoApplied}
                          className={cn('px-5 font-black flex-shrink-0 border-0 text-primary-foreground', promoApplied ? '' : '')}
                          style={promoApplied
                            ? { background: 'linear-gradient(135deg, oklch(0.72 0.17 158), oklch(0.68 0.16 192))' }
                            : { background: 'linear-gradient(135deg, oklch(0.72 0.17 158), oklch(0.65 0.18 248))', boxShadow: '0 0 14px oklch(0.72 0.17 158 / 0.30)' }
                          }>
                          {promoApplied ? <Check className="h-4 w-4" /> : 'Apply'}
                        </Button>
                      </div>
                      {promoApplied && (
                        <p className="text-xs text-primary mt-1.5 flex items-center gap-1.5">
                          <Check className="h-3 w-3" />${discount.toFixed(2)} discount applied!
                        </p>
                      )}
                      {promoError && <p className="text-xs text-destructive mt-1.5">{promoError}</p>}
                    </div>


                  </div>
                </div>
              )}

              {/* ── STEP 2: Select network ── */}
              {step === 'network' && pendingCoin && (
                <div
                  className="rounded-2xl border overflow-hidden animate-fade-in-up"
                  style={{ borderColor: 'oklch(0.22 0.007 240 / 0.50)', background: 'linear-gradient(145deg, oklch(0.135 0.006 240) 0%, oklch(0.12 0.004 240) 100%)' }}
                >
                  <div className="h-[2px]" style={{ background: `linear-gradient(to right, transparent, ${pendingCoin.color}99, ${pendingCoin.color}66, transparent)` }} />
                  <div className="p-7 flex flex-col gap-6">
                    <button onClick={() => setStep('coin')} className="flex items-center gap-2 text-sm text-muted-foreground hover:text-white transition-colors w-fit group">
                      <ArrowLeft className="h-4 w-4 group-hover:-translate-x-0.5 transition-transform" />
                      Back to coins
                    </button>

                    <div className="flex items-center gap-4">
                      <div className="relative">
                        <div className="absolute inset-0 rounded-full blur-md opacity-40" style={{ background: pendingCoin.color }} />
                        <img src={pendingCoin.logo} alt={pendingCoin.name} width={48} height={48} className="w-12 h-12 rounded-full object-contain relative z-10 drop-shadow-lg" />
                      </div>
                      <div>
                        <h3 className="text-xl font-black">Select {pendingCoin.symbol} network</h3>
                        <p className="text-sm text-muted-foreground">Choose the network your exchange supports.</p>
                      </div>
                    </div>

                    <div className="flex flex-col gap-2.5">
                      {pendingCoin.networks!.map((net, i) => (
                        <button
                          key={net.id}
                          onClick={() => handleSelectNetwork(net)}
                          className="group flex items-center justify-between p-4 rounded-xl border transition-all duration-300 text-left"
                          style={{ borderColor: 'oklch(0.22 0.007 240 / 0.60)', background: 'oklch(0.115 0.005 240)', animationDelay: `${i * 80}ms` }}
                          onMouseEnter={e => {
                            (e.currentTarget as HTMLElement).style.borderColor = `${pendingCoin.color}55`
                            ;(e.currentTarget as HTMLElement).style.background = `${pendingCoin.color}0A`
                            ;(e.currentTarget as HTMLElement).style.transform = 'translateX(4px)'
                          }}
                          onMouseLeave={e => {
                            (e.currentTarget as HTMLElement).style.borderColor = 'oklch(0.22 0.007 240 / 0.60)'
                            ;(e.currentTarget as HTMLElement).style.background = 'oklch(0.115 0.005 240)'
                            ;(e.currentTarget as HTMLElement).style.transform = 'translateX(0)'
                          }}
                        >
                          <div>
                            <div className="font-black text-base flex items-center gap-2">
                              {pendingCoin.symbol}
                              <span className="px-2 py-0.5 rounded-md text-[11px] font-black" style={{ background: `${pendingCoin.color}18`, color: pendingCoin.color }}>
                                {net.label}
                              </span>
                            </div>
                            <div className="text-sm text-muted-foreground mt-0.5">{net.sublabel}</div>
                          </div>
                          <div className="flex items-center gap-3">
                            <div className="text-xs font-mono text-muted-foreground truncate max-w-[120px] hidden sm:block">
                              {net.address.slice(0, 8)}…{net.address.slice(-6)}
                            </div>
                            <ChevronRight className="h-4 w-4 text-muted-foreground group-hover:text-white transition-colors" />
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* ── STEP 3: Payment details ── */}
              {step === 'details' && coin && (
                <div
                  className="rounded-2xl border overflow-hidden animate-fade-in-up"
                  style={{ borderColor: 'oklch(0.22 0.007 240 / 0.50)', background: 'linear-gradient(145deg, oklch(0.135 0.006 240) 0%, oklch(0.12 0.004 240) 100%)' }}
                >
                  <div className="h-[2px]" style={{ background: `linear-gradient(to right, transparent, ${coin.color}99, ${coin.color}55, transparent)` }} />
                  <div className="p-7 flex flex-col gap-6">
                    <button
                      onClick={() => coin.id === 'usdt' ? setStep('network') : setStep('coin')}
                      className="flex items-center gap-2 text-sm text-muted-foreground hover:text-white transition-colors w-fit group"
                    >
                      <ArrowLeft className="h-4 w-4 group-hover:-translate-x-0.5 transition-transform" />
                      {coin.id === 'usdt' ? 'Change network' : 'Change currency'}
                    </button>

                    {/* Coin + amount banner */}
                    <div className="rounded-2xl border overflow-hidden"
                      style={{ borderColor: `${coin.color}33`, background: `${coin.color}0A` }}>
                      {/* Top row: logo + name + network */}
                      <div className="flex items-center gap-3 p-4 pb-3">
                        <div className="relative flex-shrink-0">
                          <div className="absolute inset-0 rounded-full blur-lg opacity-50" style={{ background: coin.color }} />
                          <img src={COINS.find(c => c.id === coin.id)?.logo ?? ''} alt={coin.name} width={48} height={48} className="w-12 h-12 rounded-full object-contain relative z-10 drop-shadow-xl" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="font-black text-base leading-tight">{coin.name}</div>
                          <div className="text-xs text-muted-foreground mt-0.5 truncate">{coin.network}</div>
                        </div>
                      </div>
                      {/* Bottom row: crypto amount — full width, no overflow risk */}
                      <div className="px-4 pb-4 border-t" style={{ borderColor: `${coin.color}22` }}>
                        {getCryptoAmount(coin.id) ? (
                          <div className="flex items-baseline justify-between gap-2 pt-3 flex-wrap">
                            <div className="text-xl sm:text-2xl font-black tabular-nums leading-none" style={{ color: coin.color }}>
                              {getCryptoAmount(coin.id)}&nbsp;{coin.symbol}
                            </div>
                            <div className="text-sm text-muted-foreground tabular-nums flex-shrink-0">
                              ${finalPrice} USD
                              {promoApplied && <span className="text-primary ml-2">(-${discount.toFixed(2)})</span>}
                            </div>
                          </div>
                        ) : (
                          <div className="pt-3 text-xl font-black tabular-nums" style={{ color: coin.color }}>${finalPrice}</div>
                        )}
                      </div>
                    </div>

                    {/* Payment status tracker */}
                    {payLoading && (
                      <div className="flex items-center gap-3 p-4 rounded-xl border" style={{ background: 'oklch(0.12 0.005 240)', borderColor: 'oklch(0.22 0.007 240 / 0.50)' }}>
                        <Loader2 className="h-4 w-4 animate-spin text-primary flex-shrink-0" />
                        <span className="text-sm text-muted-foreground">Creating secure payment address...</span>
                      </div>
                    )}
                    {payError && (
                      <div className="flex items-center gap-3 p-4 rounded-xl border" style={{ background: 'oklch(0.65 0.25 25 / 0.06)', borderColor: 'oklch(0.65 0.25 25 / 0.40)' }}>
                        <AlertTriangle className="h-4 w-4 text-destructive flex-shrink-0" />
                        <span className="text-sm text-destructive">{payError}</span>
                        <button onClick={() => coin && createPayment(coin)} className="ml-auto text-xs text-primary underline flex items-center gap-1">
                          <RefreshCw className="h-3 w-3" /> Retry
                        </button>
                      </div>
                    )}

                    {/* Status badges */}
                    {payStatus && (
                      <div className="flex items-center gap-2 flex-wrap">
                        <div className={cn('flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-black')}
                          style={payStatus === 'PAID'
                            ? { background: 'oklch(0.72 0.17 158 / 0.12)', border: '1px solid oklch(0.72 0.17 158 / 0.35)', color: 'oklch(0.72 0.17 158)' }
                            : payStatus === 'PARTIAL'
                            ? { background: 'oklch(0.78 0.18 78 / 0.10)', border: '1px solid oklch(0.78 0.18 78 / 0.35)', color: 'oklch(0.78 0.18 78)' }
                            : payStatus === 'EXPIRED'
                            ? { background: 'oklch(0.65 0.25 25 / 0.08)', border: '1px solid oklch(0.65 0.25 25 / 0.35)', color: 'oklch(0.65 0.25 25)' }
                            : { background: 'oklch(0.65 0.18 248 / 0.10)', border: '1px solid oklch(0.65 0.18 248 / 0.35)', color: 'oklch(0.68 0.18 248)' }}>
                          <span className="w-1.5 h-1.5 rounded-full animate-pulse flex-shrink-0" style={{
                            background: payStatus === 'PAID' ? 'oklch(0.72 0.17 158)' : payStatus === 'PARTIAL' ? 'oklch(0.78 0.18 78)' : payStatus === 'EXPIRED' ? 'oklch(0.65 0.25 25)' : 'oklch(0.68 0.18 248)',
                          }} />
                          {payStatus === 'WAIT' && 'Awaiting payment'}
                          {payStatus === 'PARTIAL' && '1st payment received — send again to same address'}
                          {payStatus === 'PAID' && 'Payment confirmed!'}
                          {payStatus === 'EXPIRED' && 'Payment expired'}
                        </div>
                        {payStatus !== 'WAIT' && payStatus !== 'EXPIRED' && (
                          <span className="text-xs text-muted-foreground">Step {paymentCount}/2</span>
                        )}
                      </div>
                    )}

                    {/* PAID screen */}
                    {payStatus === 'PAID' && (
                      <div className="p-6 rounded-2xl border text-center flex flex-col items-center gap-4"
                        style={{ background: 'oklch(0.72 0.17 158 / 0.06)', borderColor: 'oklch(0.72 0.17 158 / 0.30)' }}>
                        <div className="w-16 h-16 rounded-full flex items-center justify-center" style={{ background: 'oklch(0.72 0.17 158 / 0.15)', border: '2px solid oklch(0.72 0.17 158 / 0.40)' }}>
                          <Check className="h-8 w-8 text-primary" />
                        </div>
                        <div>
                          <p className="text-xl font-black text-primary">Payment Complete</p>
                          <p className="text-sm text-muted-foreground mt-1">Your subscription is being activated. Check your email for confirmation.</p>
                        </div>
                      </div>
                    )}

                    {/* QR + Address (show while not paid) */}
                    {payStatus !== 'PAID' && !payLoading && (payAddress || coin.address) && (
                    <div>
                      <p className="text-sm font-semibold mb-4 text-muted-foreground">
                        Send exactly{' '}
                        {getCryptoAmount(coin.id)
                          ? <><span className="font-black text-foreground">{getCryptoAmount(coin.id)} {coin.symbol}</span> <span className="text-muted-foreground">(${finalPrice})</span></>
                          : <><span className="font-black text-foreground">${finalPrice}</span> worth of <span style={{ color: coin.color }}>{coin.symbol}</span></>
                        }
                        {' '}to this address:
                      </p>

                      <div className="flex flex-col sm:flex-row gap-5 items-start">
                        {/* QR */}
                        <div className="p-2.5 bg-white rounded-2xl border-2 flex-shrink-0 shadow-xl self-center sm:self-start" style={{ borderColor: `${coin.color}33` }}>
                          <img
                            src={(() => {
                              const addr = payAddress ?? coin.address
                              const amt = getCryptoAmount(coin.id)
                              const uriSchemes: Record<string, string> = { btc: 'bitcoin', eth: 'ethereum', ltc: 'litecoin' }
                              const scheme = uriSchemes[coin.id]
                              const qrData = scheme && amt ? `${scheme}:${addr}?amount=${amt}` : addr
                              return `https://api.qrserver.com/v1/create-qr-code/?size=160x160&data=${encodeURIComponent(qrData)}`
                            })()}
                            alt={`${coin.symbol} QR`}
                            width={160} height={160}
                            className="block rounded-lg"
                          />
                        </div>

                        {/* Address */}
                        <div className="flex-1 min-w-0 flex flex-col gap-3">
                          <div>
                            <Label className="text-[9px] uppercase tracking-[0.18em] text-muted-foreground mb-2 block font-black">{coin.symbol} Address</Label>
                            <div className="p-3.5 rounded-xl border font-mono text-sm break-all leading-relaxed select-all"
                              style={{ background: 'oklch(0.115 0.005 240)', borderColor: `${coin.color}33`, color: 'oklch(0.85 0.005 240)' }}>
                              {payAddress ?? coin.address}
                            </div>
                            {payStatus === 'PARTIAL' && originalAddress && payAddress !== originalAddress && (
                              <p className="text-[10px] text-muted-foreground mt-1.5 flex items-center gap-1">
                                <RefreshCw className="h-3 w-3" />
                                Address updated after 1st payment
                              </p>
                            )}
                          </div>
                          <Button
                            onClick={handleCopy}
                            className={cn('w-full font-black border-0 transition-all duration-300 text-primary-foreground')}
                            style={copied
                              ? { background: 'linear-gradient(135deg, oklch(0.72 0.17 158), oklch(0.68 0.16 192))', boxShadow: '0 0 20px oklch(0.72 0.17 158 / 0.40)' }
                              : { background: 'linear-gradient(135deg, oklch(0.65 0.18 248), oklch(0.68 0.16 192))', boxShadow: '0 0 16px oklch(0.65 0.18 248 / 0.30)' }
                            }>
                            {copied
                              ? <><Check className="h-4 w-4 mr-2" />Copied!</>
                              : <><Copy className="h-4 w-4 mr-2" />Copy address</>}
                          </Button>
                        </div>
                      </div>
                    </div>
                    )}

                    {/* Warning */}
                    {payStatus !== 'PAID' && (
                    <div className="p-4 rounded-xl border text-sm leading-relaxed"
                      style={{ background: 'oklch(0.78 0.18 78 / 0.06)', borderColor: 'oklch(0.78 0.18 78 / 0.25)', color: 'oklch(0.80 0.14 78)' }}>
                      <p className="font-black mb-1 flex items-center gap-2">
                        <Zap className="h-3.5 w-3.5" />
                        Important
                      </p>
                      <p className="text-muted-foreground text-xs">
                        Send exactly{' '}
                        {getCryptoAmount(coin.id)
                          ? <><strong className="text-foreground">{getCryptoAmount(coin.id)} {coin.symbol}</strong> (${finalPrice})</>
                          : <><strong className="text-foreground">${finalPrice}</strong> worth of <strong className="text-foreground">{coin.symbol}</strong></>
                        }{' '}
                        via <strong className="text-foreground">{coin.network}</strong> only. Wrong network = permanent loss. After sending, contact support with your TX ID.
                      </p>
                    </div>
                    )}

                    {/* Promo (if not yet applied) */}
                    {!promoApplied && (
                      <div className="pt-4 border-t" style={{ borderColor: 'oklch(0.22 0.007 240 / 0.50)' }}>
                        <Label className="flex items-center gap-2 text-sm font-black mb-2.5">
                          <Tag className="h-3.5 w-3.5 text-primary" />
                          Have a promo code?
                        </Label>
                        <div className="flex gap-2">
                          <Input placeholder="Enter promo code" value={promo} onChange={(e) => { setPromo(e.target.value); setPromoError('') }}
                            className={cn('flex-1 bg-secondary border-border focus:border-primary', promoError && 'border-destructive/60')} />
                          <Button onClick={handleApplyPromo} className="px-5 font-black flex-shrink-0 border-0 text-primary-foreground"
                            style={{ background: 'linear-gradient(135deg, oklch(0.72 0.17 158), oklch(0.65 0.18 248))' }}>
                            Apply
                          </Button>
                        </div>
                        {promoError && <p className="text-xs text-destructive mt-1.5">{promoError}</p>}
                      </div>
                    )}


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
