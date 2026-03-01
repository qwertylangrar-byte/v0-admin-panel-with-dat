'use client'

import { useState } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
import { CallModal } from '@/components/call-modal'
import { SidebarLayout } from '@/components/app-sidebar'
import {
  ArrowLeft,
  ArrowRight,
  Phone,
  User,
  PhoneCall,
  Edit3,
  CheckCircle2,
  ChevronRight,
  Globe,
} from 'lucide-react'

/* ─── Data ──────────────────────────────────────────────────── */

const mainRegions = [
  { id: 'usa',          name: 'United States',  code: 'us' },
  { id: 'canada',       name: 'Canada',         code: 'ca' },
  { id: 'mexico',       name: 'Mexico',         code: 'mx' },
  { id: 'eu',           name: 'Europe',         code: 'eu', isGroup: true },
  { id: 'brazil',       name: 'Brazil',         code: 'br' },
  { id: 'australia',    name: 'Australia',      code: 'au' },
  { id: 'japan',        name: 'Japan',          code: 'jp' },
  { id: 'india',        name: 'India',          code: 'in' },
  { id: 'singapore',    name: 'Singapore',      code: 'sg' },
  { id: 'uae',          name: 'UAE',            code: 'ae' },
  { id: 'south-africa', name: 'South Africa',   code: 'za' },
  { id: 'nigeria',      name: 'Nigeria',        code: 'ng' },
  { id: 'argentina',    name: 'Argentina',      code: 'ar' },
  { id: 'chile',        name: 'Chile',          code: 'cl' },
  { id: 'colombia',     name: 'Colombia',       code: 'co' },
  { id: 'turkey',       name: 'Turkey',         code: 'tr' },
  { id: 'new-zealand',  name: 'New Zealand',    code: 'nz' },
  { id: 'south-korea',  name: 'South Korea',    code: 'kr' },
  { id: 'china',        name: 'China',          code: 'cn' },
  { id: 'thailand',     name: 'Thailand',       code: 'th' },
  { id: 'vietnam',      name: 'Vietnam',        code: 'vn' },
  { id: 'malaysia',     name: 'Malaysia',       code: 'my' },
  { id: 'philippines',  name: 'Philippines',    code: 'ph' },
  { id: 'indonesia',    name: 'Indonesia',      code: 'id' },
  { id: 'saudi-arabia', name: 'Saudi Arabia',   code: 'sa' },
  { id: 'egypt',        name: 'Egypt',          code: 'eg' },
  { id: 'israel',       name: 'Israel',         code: 'il' },
]

const europeanCountries = [
  { id: 'uk',           name: 'United Kingdom', code: 'gb' },
  { id: 'germany',      name: 'Germany',        code: 'de' },
  { id: 'france',       name: 'France',         code: 'fr' },
  { id: 'spain',        name: 'Spain',          code: 'es' },
  { id: 'italy',        name: 'Italy',          code: 'it' },
  { id: 'netherlands',  name: 'Netherlands',    code: 'nl' },
  { id: 'poland',       name: 'Poland',         code: 'pl' },
  { id: 'sweden',       name: 'Sweden',         code: 'se' },
  { id: 'norway',       name: 'Norway',         code: 'no' },
  { id: 'denmark',      name: 'Denmark',        code: 'dk' },
  { id: 'finland',      name: 'Finland',        code: 'fi' },
  { id: 'belgium',      name: 'Belgium',        code: 'be' },
  { id: 'austria',      name: 'Austria',        code: 'at' },
  { id: 'switzerland',  name: 'Switzerland',    code: 'ch' },
  { id: 'portugal',     name: 'Portugal',       code: 'pt' },
  { id: 'greece',       name: 'Greece',         code: 'gr' },
  { id: 'czech',        name: 'Czech Republic', code: 'cz' },
  { id: 'romania',      name: 'Romania',        code: 'ro' },
  { id: 'hungary',      name: 'Hungary',        code: 'hu' },
  { id: 'ireland',      name: 'Ireland',        code: 'ie' },
]

function FlagImg({ code, name }: { code: string; name: string }) {
  return (
    <img
      src={`https://flagcdn.com/w40/${code}.png`}
      srcSet={`https://flagcdn.com/w80/${code}.png 2x`}
      width={28}
      height={20}
      alt={name}
      className="rounded-sm object-cover flex-shrink-0"
    />
  )
}

function BrandLogo({ domain, name }: { domain: string; name: string }) {
  const [failed, setFailed] = useState(false)
  if (failed) {
    return (
      <span className="text-xs font-bold text-zinc-500 select-none leading-none">
        {name.charAt(0)}
      </span>
    )
  }
  return (
    <img
      src={`https://www.google.com/s2/favicons?domain=${domain}&sz=64`}
      alt={name}
      width={28}
      height={28}
      className="object-contain w-7 h-7"
      onError={() => setFailed(true)}
    />
  )
}

const paymentServices = [
  { id: 'paypal',        name: 'PayPal',        domain: 'paypal.com',        regions: ['usa', 'canada', 'uk', 'australia', 'germany', 'france', 'spain', 'italy', 'netherlands', 'all'] },
  { id: 'venmo',         name: 'Venmo',         domain: 'venmo.com',         regions: ['usa'] },
  { id: 'cashapp',       name: 'Cash App',      domain: 'cash.app',          regions: ['usa', 'uk'] },
  { id: 'applepay',      name: 'Apple Pay',     domain: 'apple.com',         regions: ['usa', 'canada', 'uk', 'australia', 'germany', 'france', 'spain', 'italy', 'netherlands', 'sweden', 'norway', 'denmark', 'finland', 'belgium', 'austria', 'switzerland', 'portugal', 'ireland', 'japan', 'singapore', 'uae'] },
  { id: 'googlepay',     name: 'Google Pay',    domain: 'pay.google.com',    regions: ['usa', 'canada', 'uk', 'australia', 'germany', 'france', 'spain', 'italy', 'india', 'singapore', 'japan'] },
  { id: 'zelle',         name: 'Zelle',         domain: 'zellepay.com',      regions: ['usa'] },
  { id: 'stripe',        name: 'Stripe',        domain: 'stripe.com',        regions: ['usa', 'canada', 'uk', 'australia', 'germany', 'france', 'spain', 'italy', 'netherlands', 'sweden', 'norway', 'denmark', 'finland', 'belgium', 'austria', 'switzerland', 'portugal', 'ireland', 'czech', 'romania', 'hungary', 'greece', 'poland', 'japan', 'singapore'] },
  { id: 'payoneer',      name: 'Payoneer',      domain: 'payoneer.com',      regions: ['all'] },
  { id: 'western-union', name: 'Western Union', domain: 'westernunion.com',  regions: ['all'] },
  { id: 'skrill',        name: 'Skrill',        domain: 'skrill.com',        regions: ['uk', 'germany', 'france', 'spain', 'italy', 'netherlands', 'sweden', 'norway', 'denmark', 'finland', 'belgium', 'austria', 'switzerland', 'portugal', 'ireland', 'czech', 'romania', 'hungary', 'greece', 'poland', 'australia'] },
  { id: 'revolut',       name: 'Revolut',       domain: 'revolut.com',       regions: ['uk', 'germany', 'france', 'spain', 'italy', 'netherlands', 'sweden', 'norway', 'denmark', 'finland', 'belgium', 'austria', 'switzerland', 'portugal', 'ireland', 'czech', 'romania', 'hungary', 'greece', 'poland', 'usa', 'australia', 'japan', 'singapore'] },
  { id: 'wise',          name: 'Wise',          domain: 'wise.com',          regions: ['all'] },
  { id: 'chime',         name: 'Chime',         domain: 'chime.com',         regions: ['usa'] },
  { id: 'klarna',        name: 'Klarna',        domain: 'klarna.com',        regions: ['usa', 'uk', 'germany', 'sweden', 'norway', 'denmark', 'finland', 'austria', 'netherlands', 'belgium', 'spain', 'france', 'italy', 'switzerland', 'australia'] },
  { id: 'afterpay',      name: 'Afterpay',      domain: 'afterpay.com',      regions: ['usa', 'uk', 'australia', 'canada', 'new-zealand'] },
  { id: 'affirm',        name: 'Affirm',        domain: 'affirm.com',        regions: ['usa', 'canada'] },
]

const regionDialPrefix: Record<string, string> = {
  'usa': '+1', 'canada': '+1', 'mexico': '+52', 'brazil': '+55', 'argentina': '+54',
  'chile': '+56', 'colombia': '+57', 'australia': '+61', 'new-zealand': '+64',
  'japan': '+81', 'india': '+91', 'singapore': '+65', 'uae': '+971',
  'south-africa': '+27', 'nigeria': '+234', 'turkey': '+90', 'egypt': '+20',
  'israel': '+972', 'saudi-arabia': '+966', 'south-korea': '+82', 'china': '+86',
  'thailand': '+66', 'vietnam': '+84', 'malaysia': '+60', 'philippines': '+63',
  'indonesia': '+62', 'uk': '+44', 'germany': '+49', 'france': '+33',
  'spain': '+34', 'italy': '+39', 'netherlands': '+31', 'poland': '+48',
  'sweden': '+46', 'norway': '+47', 'denmark': '+45', 'finland': '+358',
  'belgium': '+32', 'austria': '+43', 'switzerland': '+41', 'portugal': '+351',
  'greece': '+30', 'czech': '+420', 'romania': '+40', 'hungary': '+36', 'ireland': '+353',
}

const serviceCallerIds: Record<string, string> = {
  'paypal':        '+1 (888) 221-1161',
  'venmo':         '+1 (855) 812-4430',
  'cashapp':       '+1 (800) 969-1940',
  'applepay':      '+1 (800) 275-2273',
  'googlepay':     '+1 (650) 253-0000',
  'zelle':         '+1 (844) 428-8542',
  'stripe':        '+1 (888) 926-2289',
  'payoneer':      '+1 (646) 386-5777',
  'western-union': '+1 (800) 448-1492',
  'skrill':        '+44 (203) 308-2520',
  'revolut':       '+44 (203) 322-8352',
  'wise':          '+1 (855) 294-8908',
  'chime':         '+1 (844) 244-6363',
  'klarna':        '+1 (844) 552-7621',
  'afterpay':      '+1 (855) 289-6014',
  'affirm':        '+1 (855) 423-3729',
}

const scriptTypes = [
  { id: 'otp',      name: 'OTP Code',          description: 'One-time password interception' },
  { id: 'cvv',      name: 'CVV',               description: 'Card verification code' },
  { id: 'email',    name: 'Email Code',         description: 'Email verification code' },
  { id: 'password', name: 'Password',           description: 'Account password recovery' },
  { id: 'security', name: 'Security Question',  description: 'Security question verification' },
  { id: 'balance',  name: 'Balance Check',      description: 'Account balance inquiry' },
]

type Step = 'region' | 'service' | 'script' | 'phone' | 'name' | 'confirm'

const STEPS: { step: Step; label: string }[] = [
  { step: 'region',  label: 'Region' },
  { step: 'service', label: 'Service' },
  { step: 'script',  label: 'Script' },
  { step: 'phone',   label: 'Phone' },
  { step: 'name',    label: 'Name' },
  { step: 'confirm', label: 'Confirm' },
]

/* ─── Step progress bar ──────────────────────────────────────── */
function StepProgress({ current }: { current: Step }) {
  const idx = STEPS.findIndex(s => s.step === current)
  const pct = ((idx) / (STEPS.length - 1)) * 100

  return (
    <div className="space-y-2.5">
      {/* Bar */}
      <div className="h-1 bg-border rounded-full overflow-hidden">
        <div
          className="h-full bg-primary rounded-full transition-all duration-500 ease-out"
          style={{ width: `${pct}%` }}
        />
      </div>
      {/* Labels */}
      <div className="flex items-center justify-between">
        <span className="text-xs font-bold text-foreground">{STEPS[idx]?.label}</span>
        <span className="text-xs text-muted-foreground tabular-nums">{idx + 1} / {STEPS.length}</span>
      </div>
    </div>
  )
}

/* ─── Page ──────────────────────────────────────────────────── */

export default function ServiceFlowPage() {
  const params = useParams()
  const [step, setStep] = useState<Step>('region')
  const [selectedRegion, setSelectedRegion] = useState('')
  const [selectedService, setSelectedService] = useState('')
  const [selectedScript, setSelectedScript] = useState('')
  const [phoneNumber, setPhoneNumber] = useState('')
  const [victimName, setVictimName] = useState('')
  const [showEU, setShowEU] = useState(false)
  const [callerId, setCallerId] = useState('')
  const [showCallModal, setShowCallModal] = useState(false)

  const handleRegionSelect = (id: string) => {
    if (id === 'eu') { setShowEU(true); return }
    setSelectedRegion(id)
    const prefix = regionDialPrefix[id] ?? ''
    setPhoneNumber(prefix)
    setStep('service')
  }

  const handleServiceSelect = (id: string) => {
    setSelectedService(id)
    setCallerId(serviceCallerIds[id] ?? '')
    setStep('script')
  }
  const handleScriptSelect  = (id: string) => { setSelectedScript(id); setStep('phone') }
  const handlePhoneSubmit = () => { if (phoneNumber) setStep('name') }
  const handleNameSubmit  = () => setStep('confirm')
  const handleSkipName    = () => { setVictimName('Unknown'); setStep('confirm') }
  const handleCall        = () => setShowCallModal(true)

  const getRegion  = () => [...mainRegions, ...europeanCountries].find(r => r.id === selectedRegion)
  const getService = () => paymentServices.find(s => s.id === selectedService)
  const getScript  = () => scriptTypes.find(s => s.id === selectedScript)
  const getFilteredServices = () => paymentServices.filter(s =>
    s.regions.includes('all') || s.regions.includes(selectedRegion)
  )

  return (
    <div className="min-h-screen bg-background font-sans">
      {/* Background grid */}
      <div className="fixed inset-0 pointer-events-none bg-[linear-gradient(to_right,#80808010_1px,transparent_1px),linear-gradient(to_bottom,#80808010_1px,transparent_1px)] bg-[size:64px_64px]" />

      <SidebarLayout user={null}>
        {/* form-scroll-container ensures keyboard doesn't hide inputs */}
        <main className="relative z-10 mx-auto max-w-3xl px-4 py-5 sm:py-10 pt-5 lg:pt-10 pb-nav-safe form-scroll-container">

          {/* Back + progress */}
          <div className="mb-5 sm:mb-8 space-y-4">
            <Link href="/dashboard">
              <Button variant="ghost" size="sm" className="gap-2 text-muted-foreground hover:text-foreground -ml-2 h-9">
                <ArrowLeft className="h-4 w-4" />
                <span className="text-sm">Dashboard</span>
              </Button>
            </Link>
            <StepProgress current={step} />
          </div>

          {/* ── STEP: Region ── */}
          {step === 'region' && (
            <div className="rounded-2xl border border-border bg-card overflow-hidden">
              <div className="px-4 sm:px-6 py-4 sm:py-5 border-b border-border">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center flex-shrink-0">
                    <Globe className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <h2 className="text-lg sm:text-xl font-bold leading-tight">
                      {showEU ? 'Select European Country' : 'Select Region'}
                    </h2>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {showEU ? 'Pick a country within Europe' : 'Choose the target region for the call'}
                    </p>
                  </div>
                </div>
              </div>

              <div className="p-4 sm:p-6">
                {showEU ? (
                  <>
                    <button
                      onClick={() => setShowEU(false)}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground transition-colors mb-4 group tap-target -ml-1"
                    >
                      <ArrowLeft className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-0.5" />
                      Back to all regions
                    </button>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 max-h-[58dvh] sm:max-h-[420px] overflow-y-auto keyboard-scroll pr-1">
                      {europeanCountries.map(c => (
                        <button
                          key={c.id}
                          onClick={() => handleRegionSelect(c.id)}
                          className="group flex items-center gap-3 px-3.5 py-3 sm:py-2.5 rounded-xl border border-border bg-background hover:border-primary/50 hover:bg-primary/5 active:bg-primary/10 transition-all duration-150 text-left tap-target"
                        >
                          <div className="flex-shrink-0 rounded overflow-hidden shadow-sm">
                            <FlagImg code={c.code} name={c.name} />
                          </div>
                          <span className="text-sm font-medium text-foreground group-hover:text-primary transition-colors leading-tight">
                            {c.name}
                          </span>
                        </button>
                      ))}
                    </div>
                  </>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 max-h-[58dvh] sm:max-h-[420px] overflow-y-auto keyboard-scroll pr-1">
                    {mainRegions.map(r => (
                      <button
                        key={r.id}
                        onClick={() => handleRegionSelect(r.id)}
                        className={cn(
                          'group flex items-center gap-3 px-3.5 py-3 sm:py-2.5 rounded-xl border transition-all duration-150 text-left tap-target',
                          r.isGroup
                            ? 'border-primary/30 bg-primary/5 hover:border-primary/60 hover:bg-primary/10 active:bg-primary/15'
                            : 'border-border bg-background hover:border-primary/50 hover:bg-primary/5 active:bg-primary/10'
                        )}
                      >
                        <div className="flex-shrink-0 rounded overflow-hidden shadow-sm">
                          <FlagImg code={r.code} name={r.name} />
                        </div>
                        <span className={cn(
                          'text-sm font-medium transition-colors leading-tight flex-1 text-left',
                          r.isGroup ? 'text-primary font-semibold' : 'text-foreground group-hover:text-primary'
                        )}>
                          {r.name}
                        </span>
                        {r.isGroup && <ChevronRight className="h-3.5 w-3.5 text-primary flex-shrink-0" />}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ── STEP: Service ── */}
          {step === 'service' && (
            <div className="rounded-2xl border border-border bg-card overflow-hidden">
              <div className="px-4 sm:px-6 py-4 sm:py-5 border-b border-border">
                <button
                  onClick={() => setStep('region')}
                  className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors mb-3 tap-target -ml-1"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Back to regions
                </button>
                <div className="flex items-center gap-3">
                  {getRegion() && <FlagImg code={getRegion()!.code} name={getRegion()!.name} />}
                  <div>
                    <h2 className="text-lg sm:text-xl font-bold leading-tight">{getRegion()?.name}</h2>
                    <p className="text-xs text-muted-foreground mt-0.5">Select the payment platform</p>
                  </div>
                </div>
              </div>

              <div className="p-4 sm:p-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {getFilteredServices().map(s => (
                    <button
                      key={s.id}
                      onClick={() => handleServiceSelect(s.id)}
                      className="group flex items-center gap-3 px-4 py-3.5 rounded-xl border border-border bg-background hover:border-primary/50 hover:bg-primary/5 active:bg-primary/10 transition-all duration-150 text-left tap-target"
                    >
                      <div className="w-9 h-9 rounded-xl bg-white flex items-center justify-center flex-shrink-0 overflow-hidden shadow-sm border border-black/5">
                        <BrandLogo domain={s.domain} name={s.name} />
                      </div>
                      <span className="text-sm font-semibold text-foreground group-hover:text-primary transition-colors flex-1 text-left">
                        {s.name}
                      </span>
                      <ArrowRight className="h-3.5 w-3.5 text-muted-foreground/40 flex-shrink-0 transition-all duration-150 group-hover:text-primary group-hover:translate-x-0.5" />
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ── STEP: Script ── */}
          {step === 'script' && (
            <div className="rounded-2xl border border-border bg-card overflow-hidden">
              <div className="px-4 sm:px-6 py-4 sm:py-5 border-b border-border">
                <button
                  onClick={() => setStep('service')}
                  className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors mb-3 tap-target -ml-1"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Back to services
                </button>
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-white flex items-center justify-center flex-shrink-0 overflow-hidden shadow-sm border border-black/5">
                    {getService() && <BrandLogo domain={getService()!.domain} name={getService()!.name} />}
                  </div>
                  <div>
                    <h2 className="text-lg sm:text-xl font-bold leading-tight">{getService()?.name}</h2>
                    <p className="text-xs text-muted-foreground mt-0.5">Choose verification script type</p>
                  </div>
                </div>
              </div>

              <div className="p-4 sm:p-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {scriptTypes.map(s => (
                    <button
                      key={s.id}
                      onClick={() => handleScriptSelect(s.id)}
                      className="flex items-center justify-between gap-3 px-4 py-4 rounded-xl border border-border hover:border-primary/60 hover:bg-primary/5 active:bg-primary/10 transition-all text-left group tap-target"
                    >
                      <div>
                        <span className="block text-sm font-bold group-hover:text-primary transition-colors">{s.name}</span>
                        <span className="block text-xs text-muted-foreground mt-0.5 leading-tight">{s.description}</span>
                      </div>
                      <ChevronRight className="h-4 w-4 text-muted-foreground/40 group-hover:text-primary flex-shrink-0 transition-colors" />
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ── STEP: Phone ── */}
          {step === 'phone' && (
            <div className="rounded-2xl border border-border bg-card overflow-hidden">
              <div className="px-4 sm:px-6 py-4 border-b border-border">
                <button
                  onClick={() => setStep('script')}
                  className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors mb-3 tap-target -ml-1"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Back to scripts
                </button>
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center flex-shrink-0">
                    <Phone className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <h2 className="text-lg font-bold leading-tight">Phone Number</h2>
                    <p className="text-xs text-muted-foreground mt-0.5">Enter target number with country code</p>
                  </div>
                </div>
              </div>

              <div className="p-4 flex flex-col gap-4">
                <div>
                  <Label htmlFor="phone" className="text-sm font-semibold mb-2 block">Target Phone Number</Label>
                  <Input
                    id="phone"
                    type="tel"
                    inputMode="tel"
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    onKeyDown={(e) => { if (e.key === 'Enter') handlePhoneSubmit() }}
                    placeholder="+1 234 567 8900"
                    className="h-14 text-base font-mono rounded-xl"
                    autoComplete="tel"
                    autoFocus
                    enterKeyHint="next"
                  />
                  <p className="text-xs text-muted-foreground mt-1.5">
                    Prefilled: <span className="font-mono text-foreground">{regionDialPrefix[selectedRegion] ?? '+1'}</span>
                  </p>
                </div>

                <div>
                  <Label htmlFor="callerid" className="text-sm font-semibold mb-2 flex items-center gap-2">
                    Caller ID
                    <span className="text-[10px] font-bold text-primary bg-primary/10 px-1.5 py-0.5 rounded uppercase tracking-wider">Spoof</span>
                  </Label>
                  <Input
                    id="callerid"
                    type="tel"
                    inputMode="tel"
                    value={callerId}
                    onChange={(e) => setCallerId(e.target.value)}
                    placeholder="+1 (888) 221-1161"
                    className="h-14 text-base font-mono rounded-xl"
                    enterKeyHint="done"
                  />
                  <p className="text-xs text-muted-foreground mt-1.5">
                    Pre-filled with {getService()?.name ?? 'service'} official number.
                  </p>
                </div>

                <button
                  onClick={handlePhoneSubmit}
                  disabled={!phoneNumber}
                  className="w-full h-14 rounded-2xl disabled:opacity-40 disabled:cursor-not-allowed text-primary-foreground font-bold text-base flex items-center justify-center gap-2 transition-all tap-target-lg"
                  style={{
                    background: phoneNumber
                      ? 'linear-gradient(135deg, oklch(0.72 0.17 158) 0%, oklch(0.68 0.16 192) 50%, oklch(0.65 0.18 248) 100%)'
                      : 'oklch(0.25 0.007 240)',
                    boxShadow: phoneNumber ? '0 4px 24px oklch(0.72 0.17 158 / 0.35)' : 'none',
                  }}
                >
                  Continue
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}

          {/* ── STEP: Name ── */}
          {step === 'name' && (
            <div className="rounded-2xl border border-border bg-card overflow-hidden">
              <div className="px-4 sm:px-6 py-4 border-b border-border">
                <button
                  onClick={() => setStep('phone')}
                  className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors mb-3 tap-target -ml-1"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Back
                </button>
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center flex-shrink-0">
                    <User className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <h2 className="text-lg font-bold leading-tight">Target Name</h2>
                    <p className="text-xs text-muted-foreground mt-0.5">Optional — personalizes the script</p>
                  </div>
                </div>
              </div>

              <div className="p-4 flex flex-col gap-4">
                <div>
                  <Label htmlFor="name" className="text-sm font-semibold mb-2 block">
                    Full Name <span className="text-muted-foreground font-normal text-xs">(optional)</span>
                  </Label>
                  <Input
                    id="name"
                    type="text"
                    value={victimName}
                    onChange={(e) => setVictimName(e.target.value)}
                    onKeyDown={(e) => { if (e.key === 'Enter') handleNameSubmit() }}
                    placeholder="Enter name or skip"
                    className="h-14 text-base rounded-xl"
                    autoComplete="off"
                    autoCapitalize="words"
                    autoFocus
                    enterKeyHint="done"
                  />
                  <p className="text-xs text-muted-foreground mt-1.5">
                    Leave blank and skip if unknown.
                  </p>
                </div>

                <div className="flex gap-2.5">
                  <button
                    onClick={handleSkipName}
                    className="flex-1 h-14 rounded-2xl border border-border bg-muted/20 hover:bg-muted/40 active:bg-muted/60 font-semibold text-sm transition-colors tap-target-lg"
                  >
                    Skip
                  </button>
                  <button
                    onClick={handleNameSubmit}
                    disabled={!victimName}
                    className="flex-1 h-14 rounded-2xl disabled:opacity-40 disabled:cursor-not-allowed text-primary-foreground font-bold text-base flex items-center justify-center gap-2 transition-all tap-target-lg"
                    style={{
                      background: victimName
                        ? 'linear-gradient(135deg, oklch(0.72 0.17 158) 0%, oklch(0.68 0.16 192) 50%, oklch(0.65 0.18 248) 100%)'
                        : 'oklch(0.25 0.007 240)',
                      boxShadow: victimName ? '0 4px 24px oklch(0.72 0.17 158 / 0.35)' : 'none',
                    }}
                  >
                    Continue
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* ── STEP: Confirm ── */}
          {step === 'confirm' && (
            <div className="rounded-2xl border border-border bg-card overflow-hidden">
              <div className="px-4 sm:px-6 py-4 border-b border-border">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center flex-shrink-0">
                    <CheckCircle2 className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <h2 className="text-lg font-bold leading-tight">Confirm &amp; Call</h2>
                    <p className="text-xs text-muted-foreground mt-0.5">Review before initiating</p>
                  </div>
                </div>
              </div>

              <div className="p-4 flex flex-col gap-4">
                {/* Summary */}
                <div className="rounded-xl bg-muted/30 border border-border divide-y divide-border overflow-hidden">
                  {[
                    { label: 'Region',    value: getRegion()?.name ?? '',    extra: getRegion() ? <FlagImg code={getRegion()!.code} name={getRegion()!.name} /> : null },
                    { label: 'Service',   value: getService()?.name ?? '' },
                    { label: 'Script',    value: getScript()?.name ?? '' },
                    { label: 'Phone',     value: phoneNumber, mono: true },
                    { label: 'Caller ID', value: callerId, mono: true },
                    { label: 'Name',      value: victimName || 'Unknown' },
                    { label: 'Language',  value: 'English' },
                  ].map(row => (
                    <div key={row.label} className="flex items-center justify-between px-4 py-3 gap-3">
                      <span className="text-xs text-muted-foreground flex-shrink-0 w-16 sm:w-20">{row.label}</span>
                      <div className="flex items-center gap-2 min-w-0 justify-end flex-1">
                        {'extra' in row && row.extra}
                        <span className={cn(
                          'text-sm font-semibold text-right truncate',
                          row.mono ? 'font-mono text-primary text-xs' : 'text-foreground'
                        )}>
                          {row.value}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Actions */}
                <div className="flex gap-2.5">
                  <button
                    onClick={() => setStep('phone')}
                    className="flex-shrink-0 h-14 px-5 rounded-2xl border border-border bg-muted/20 hover:bg-muted/40 active:bg-muted/60 font-semibold text-sm flex items-center gap-2 transition-colors tap-target-lg"
                  >
                    <Edit3 className="h-4 w-4" />
                    Edit
                  </button>
                  <button
                    onClick={handleCall}
                    className="flex-1 h-14 rounded-2xl text-primary-foreground font-bold text-base flex items-center justify-center gap-2.5 transition-all tap-target-lg"
                    style={{
                      background: 'linear-gradient(135deg, oklch(0.72 0.17 158) 0%, oklch(0.68 0.16 192) 50%, oklch(0.65 0.18 248) 100%)',
                      boxShadow: '0 4px 24px oklch(0.72 0.17 158 / 0.35)',
                    }}
                  >
                    <PhoneCall className="h-5 w-5" />
                    Initiate Call
                  </button>
                </div>
              </div>
            </div>
          )}

        </main>
      </SidebarLayout>

      {showCallModal && (
        <CallModal
          phone={phoneNumber}
          victimName={victimName}
          service={getService()?.name}
          script={getScript()?.name}
          onClose={() => setShowCallModal(false)}
        />
      )}
    </div>
  )
}
