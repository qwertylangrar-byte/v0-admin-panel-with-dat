'use client'

import { useState } from 'react'
import { Copy, Check, ArrowLeft, Tag, Mail, ShieldCheck, Zap, Clock } from 'lucide-react'
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { cn } from '@/lib/utils'

interface Plan {
  id: string
  name: string
  price: number
  duration: string
  features?: string[]
}

interface CryptoPaymentModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  plan: Plan | null
}

const COINS = [
  { id: 'btc', name: 'Bitcoin',   symbol: 'BTC',  address: '1A1zP1eP5QGefi2DMPTfTL5SLmv7DivfNa',          network: 'Bitcoin Network', color: '#F7931A' },
  { id: 'eth', name: 'Ethereum',  symbol: 'ETH',  address: '0x742d35Cc6634C0532925a3b8D4C9B8A3e4f2d1A',    network: 'ERC-20',          color: '#627EEA' },
  { id: 'usdt',name: 'Tether',    symbol: 'USDT', address: 'TKFLvY3GYTzQbz9Ui3hy6e4BrUUBpN7FwY',          network: 'TRC-20',          color: '#26A17B' },
  { id: 'ltc', name: 'Litecoin',  symbol: 'LTC',  address: 'LXHTTgRx4nxHzFXiFRTiNbp7BkQg6pXnV2',          network: 'Litecoin Network',color: '#A5A5A5' },
  { id: 'trx', name: 'Tron',      symbol: 'TRX',  address: 'TKFLvY3GYTzQbz9Ui3hy6e4BrUUBpN7FwY',          network: 'TRC-20',          color: '#EF0027' },
  { id: 'bnb', name: 'BNB',       symbol: 'BNB',  address: 'bnb1grpf0955h0ykzq3ar5nmum7y6gdfl6lxfn46h2',  network: 'BEP-20',          color: '#F3BA2F' },
]

const PLAN_INFO: Record<string, { description: string; perks: string[] }> = {
  starter: {
    description: 'Perfect for getting started with AI-powered tools.',
    perks: ['Access to basic AI tools', '5 projects/month', 'Email support', 'Standard speed'],
  },
  pro: {
    description: 'Full access to all professional features, ideal for active users and small teams.',
    perks: ['All Pro AI tools', 'Unlimited projects', 'Priority support', 'Fast processing'],
  },
  enterprise: {
    description: 'Enterprise-grade solution with dedicated resources and team collaboration.',
    perks: ['Custom AI models', 'Unlimited everything', 'Dedicated manager', 'SLA guarantee'],
  },
  lifetime: {
    description: 'One-time payment for lifetime access — no recurring fees, no limits, forever.',
    perks: ['Lifetime all-access', 'All future updates', 'VIP support', 'Early feature access'],
  },
}

type Step = 'select-coin' | 'payment-details'

export function CryptoPaymentModal({ open, onOpenChange, plan }: CryptoPaymentModalProps) {
  const [step, setStep] = useState<Step>('select-coin')
  const [selectedCoin, setSelectedCoin] = useState<typeof COINS[0] | null>(null)
  const [copied, setCopied] = useState(false)
  const [promoCode, setPromoCode] = useState('')
  const [promoApplied, setPromoApplied] = useState(false)
  const [promoDiscount, setPromoDiscount] = useState(0) // computed $ amount off
  const [promoError, setPromoError] = useState('')
  const [promoLoading, setPromoLoading] = useState(false)
  const [email, setEmail] = useState('')

  const handleCoinSelect = (coin: typeof COINS[0]) => {
    setSelectedCoin(coin)
    setStep('payment-details')
  }

  const handleCopy = () => {
    if (!selectedCoin) return
    navigator.clipboard.writeText(selectedCoin.address)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handleApplyPromo = async () => {
    const code = promoCode.trim().toUpperCase()
    if (!code) { setPromoError('Enter a promo code'); return }
    setPromoLoading(true); setPromoError('')
    try {
      const res = await fetch('/api/promo/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code }),
      })
      const data = await res.json()
      if (!res.ok) { setPromoError(data.error ?? 'Invalid promo code'); setPromoApplied(false); setPromoDiscount(0); return }
      const off = data.discount_type === 'flat'
        ? data.discount_amount
        : Math.round(basePrice * data.discount_amount / 100 * 100) / 100
      setPromoDiscount(off); setPromoApplied(true); setPromoError('')
    } catch {
      setPromoError('Failed to validate promo code')
    } finally { setPromoLoading(false) }
  }

  const handleClose = (val: boolean) => {
    onOpenChange(val)
    if (!val) {
      setTimeout(() => {
        setStep('select-coin')
        setSelectedCoin(null)
        setCopied(false)
        setPromoCode('')
        setPromoApplied(false)
        setPromoDiscount(0)
        setPromoError('')
        setEmail('')
      }, 300)
    }
  }

  const basePrice = plan?.price ?? 0
  const finalPrice = promoApplied
    ? Math.max(0, basePrice - promoDiscount).toFixed(2)
    : basePrice.toFixed(2)

  const planInfo = plan ? (PLAN_INFO[plan.id] ?? PLAN_INFO['pro']) : null

  const qrUrl = selectedCoin
    ? `https://api.qrserver.com/v1/create-qr-code/?size=140x140&data=${encodeURIComponent(selectedCoin.address)}`
    : ''

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      {/* Fixed wide rectangle — no border-radius override needed, DialogContent has rounded-xl */}
      <DialogContent className="max-w-[780px] w-[calc(100vw-32px)] p-0 overflow-hidden rounded-xl bg-card border-border/70 gap-0 [&>button]:top-4 [&>button]:right-4">

        {/* ── Header ── */}
        <div className="flex items-center gap-3 px-6 py-4 border-b border-border/60 bg-muted/20">
          {step === 'payment-details' && (
            <button
              onClick={() => setStep('select-coin')}
              className="p-1.5 rounded-md hover:bg-primary/10 text-muted-foreground hover:text-primary transition-colors flex-shrink-0"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
          )}
          <DialogTitle className="flex-1 text-sm font-bold">
            {step === 'select-coin' ? 'Choose payment currency' : 'Complete your payment'}
          </DialogTitle>
          {plan && (
            <div className="flex items-baseline gap-2 flex-shrink-0">
              {promoApplied && (
                <span className="text-xs line-through text-muted-foreground">${basePrice.toFixed(2)}</span>
              )}
              <span className="text-xl font-extrabold text-primary">${finalPrice}</span>
            </div>
          )}
        </div>

        {/* ── Body: left panel + right content ── */}
        <div className="flex min-h-0">

          {/* Left panel — plan info */}
          <div className="w-56 flex-shrink-0 border-r border-border/50 bg-muted/10 p-5 flex flex-col gap-3 overflow-y-auto">
            {plan && planInfo ? (
              <>
                <div>
                  <p className="text-[10px] uppercase tracking-widest text-muted-foreground font-semibold mb-1">You are buying</p>
                  <h3 className="text-base font-extrabold leading-tight">{plan.name}</h3>
                  <p className="text-[11px] text-muted-foreground mt-0.5">{plan.duration}</p>
                </div>
                <p className="text-[11px] text-muted-foreground leading-relaxed">{planInfo.description}</p>
                <ul className="space-y-1.5 flex-1">
                  {planInfo.perks.map((perk) => (
                    <li key={perk} className="flex items-start gap-2 text-[11px] text-foreground">
                      <Check className="h-3.5 w-3.5 text-primary mt-[1px] flex-shrink-0" />
                      {perk}
                    </li>
                  ))}
                </ul>
                <div className="pt-3 border-t border-border/40 space-y-1.5">
                  <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                    <ShieldCheck className="h-3.5 w-3.5 text-green-500 flex-shrink-0" />
                    Secure crypto payment
                  </div>
                  <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                    <Zap className="h-3.5 w-3.5 text-yellow-500 flex-shrink-0" />
                    Instant activation
                  </div>
                  <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                    <Clock className="h-3.5 w-3.5 text-blue-400 flex-shrink-0" />
                    24/7 support
                  </div>
                </div>
              </>
            ) : null}
          </div>

          {/* Right content */}
          <div className="flex-1 min-w-0 p-5 flex flex-col gap-4 overflow-y-auto max-h-[80vh]">

            {/* ── Step 1: Select coin ── */}
            {step === 'select-coin' && (
              <>
                <p className="text-xs text-muted-foreground">Select the cryptocurrency you want to pay with:</p>

                <div className="grid grid-cols-3 gap-2">
                  {COINS.map((coin) => (
                    <button
                      key={coin.id}
                      onClick={() => handleCoinSelect(coin)}
                      className="flex flex-col items-center gap-2 p-3 rounded-lg border border-border/70 hover:border-primary/50 hover:bg-primary/5 transition-all group"
                    >
                      <div
                        className="w-8 h-8 rounded-full flex items-center justify-center text-white text-[10px] font-bold flex-shrink-0"
                        style={{ backgroundColor: coin.color }}
                      >
                        {coin.symbol.slice(0, 2)}
                      </div>
                      <div className="text-center">
                        <div className="text-xs font-semibold group-hover:text-primary transition-colors">{coin.symbol}</div>
                        <div className="text-[10px] text-muted-foreground leading-tight">{coin.network}</div>
                      </div>
                    </button>
                  ))}
                </div>

                {/* Promo */}
                <div>
                  <Label className="text-xs font-semibold flex items-center gap-1.5 mb-1.5">
                    <Tag className="h-3.5 w-3.5 text-primary" />
                    Promo code
                  </Label>
                  <div className="flex gap-2">
                    <Input
                      placeholder="Enter promo code"
                      value={promoCode}
                      onChange={(e) => { setPromoCode(e.target.value); setPromoError('') }}
                      className={cn(
                        'flex-1 h-9 text-sm',
                        promoApplied && 'border-green-500/60 bg-green-500/5',
                        promoError && 'border-destructive/60'
                      )}
                    />
                    <Button
                      size="sm"
                      variant="outline"
  onClick={handleApplyPromo}
  disabled={promoApplied || promoLoading}

                      className={cn('h-9 px-4 text-xs font-semibold flex-shrink-0', promoApplied && 'border-green-500/60 text-green-600')}
                    >
                      {promoApplied ? <Check className="h-3.5 w-3.5" /> : 'Apply'}
                    </Button>
                  </div>
                  {promoApplied && (
                    <p className="text-xs text-green-600 mt-1 flex items-center gap-1">
                      <Check className="h-3 w-3" />{promoDiscount}% discount applied!
                    </p>
                  )}
                  {promoError && <p className="text-xs text-destructive mt-1">{promoError}</p>}
                </div>

                {/* Email */}
                <div className="mt-auto pt-3 border-t border-border/40">
                  <Label className="text-xs font-semibold flex items-center gap-1.5 mb-1.5">
                    <Mail className="h-3.5 w-3.5 text-primary" />
                    Email address
                  </Label>
                  <Input
                    type="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="h-9 text-sm"
                  />
                  <p className="text-[10px] text-muted-foreground mt-1">Your email will not be used for any purposes.</p>
                </div>
              </>
            )}

            {/* ── Step 2: Payment details ── */}
            {step === 'payment-details' && selectedCoin && (
              <>
                {/* Coin + amount pill */}
                <div className="flex items-center gap-3 px-3 py-2.5 rounded-lg bg-primary/5 border border-primary/20">
                  <div
                    className="w-8 h-8 rounded-full flex items-center justify-center text-white text-[10px] font-bold flex-shrink-0"
                    style={{ backgroundColor: selectedCoin.color }}
                  >
                    {selectedCoin.symbol.slice(0, 2)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-semibold truncate">{selectedCoin.name} ({selectedCoin.symbol})</div>
                    <div className="text-[11px] text-muted-foreground">{selectedCoin.network}</div>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <div className="text-lg font-extrabold text-primary">${finalPrice}</div>
                    {promoApplied && <div className="text-[10px] text-green-600">-{promoDiscount}% off</div>}
                  </div>
                </div>

                {/* QR + address row */}
                <div className="flex gap-4 items-start">
                  {/* QR */}
                  <div className="p-2 bg-white rounded-lg border border-border/50 flex-shrink-0">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={qrUrl} alt="Payment QR code" width={140} height={140} className="block" />
                  </div>
                  {/* Address */}
                  <div className="flex-1 min-w-0 flex flex-col gap-2 pt-0.5">
                    <Label className="text-[10px] text-muted-foreground uppercase tracking-wider">
                      {selectedCoin.symbol} Address
                    </Label>
                    <div className="px-3 py-2 rounded-lg border border-border bg-muted/40 font-mono text-[11px] break-all leading-relaxed text-foreground select-all">
                      {selectedCoin.address}
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={handleCopy}
                      className={cn(
                        'h-8 text-xs w-full transition-all',
                        copied && 'border-green-500/60 text-green-600 bg-green-500/5'
                      )}
                    >
                      {copied
                        ? <><Check className="h-3.5 w-3.5 mr-1.5" />Copied!</>
                        : <><Copy className="h-3.5 w-3.5 mr-1.5" />Copy address</>
                      }
                    </Button>
                  </div>
                </div>

                {/* Warning */}
                <div className="px-3 py-2.5 rounded-lg bg-amber-500/10 border border-amber-500/20 text-[11px] leading-relaxed text-amber-700 dark:text-amber-400">
                  <p className="font-bold mb-0.5">Important</p>
                  <p>Send exactly <strong>${finalPrice}</strong> worth of <strong>{selectedCoin.symbol}</strong> via <strong>{selectedCoin.network}</strong> only. Wrong network = loss of funds. After payment, contact support with your TX ID.</p>
                </div>

                {/* Promo (if not yet applied) */}
                {!promoApplied && (
                  <div>
                    <Label className="text-xs font-semibold flex items-center gap-1.5 mb-1.5">
                      <Tag className="h-3.5 w-3.5 text-primary" />
                      Promo code
                    </Label>
                    <div className="flex gap-2">
                      <Input
                        placeholder="Enter promo code"
                        value={promoCode}
                        onChange={(e) => { setPromoCode(e.target.value); setPromoError('') }}
                        className={cn('flex-1 h-9 text-sm', promoError && 'border-destructive/60')}
                      />
                      <Button size="sm" variant="outline" onClick={handleApplyPromo} disabled={promoApplied || promoLoading} className="h-9 px-4 text-xs font-semibold flex-shrink-0">
                        Apply
                      </Button>
                    </div>
                    {promoError && <p className="text-xs text-destructive mt-1">{promoError}</p>}
                  </div>
                )}

                {/* Email */}
                <div className="mt-auto pt-3 border-t border-border/40">
                  <Label className="text-xs font-semibold flex items-center gap-1.5 mb-1.5">
                    <Mail className="h-3.5 w-3.5 text-primary" />
                    Email address
                  </Label>
                  <Input
                    type="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="h-9 text-sm"
                  />
                  <p className="text-[10px] text-muted-foreground mt-1">Your email will not be used for any purposes.</p>
                </div>
              </>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
