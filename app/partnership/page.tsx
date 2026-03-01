'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { SidebarLayout } from '@/components/app-sidebar'
import { useUser } from '@/hooks/use-user'
import {
  ArrowLeft,
  ArrowRight,
  Code2,
  PhoneCall,
  MessageSquare,
  Fingerprint,
  ShieldCheck,
  Globe,
  Zap,
  BadgeDollarSign,
  Check,
  ExternalLink,
  CreditCard,
} from 'lucide-react'

const advantages = [
  {
    icon: Fingerprint,
    title: 'CallerID Spoofing',
    description:
      'Our API supports CallerID substitution — your users will receive a call from any number you specify. Perfect for legitimate verification services.',
  },
  {
    icon: Globe,
    title: 'Global Coverage',
    description:
      'Calls and SMS are delivered worldwide. All major carriers and regions supported without any additional configuration.',
  },
  {
    icon: Zap,
    title: 'Instant Delivery',
    description:
      'Average call delivery time is under 5 seconds. Our infrastructure ensures stable 24/7 operation with 99.9% uptime.',
  },
  {
    icon: ShieldCheck,
    title: 'Security & Privacy',
    description:
      'All requests are encrypted via TLS 1.3. Logs are retained for a minimum period and your users\' data is fully protected.',
  },
  {
    icon: Code2,
    title: 'Simple Integration',
    description:
      'REST API with detailed documentation and examples in Python, Node.js, PHP and Go. Integration takes just a few hours.',
  },
  {
    icon: PhoneCall,
    title: 'Voice Scenarios',
    description:
      'Create custom TTS call scenarios with support for English and other languages. Flexible text, voice and script configuration.',
  },
  {
    icon: MessageSquare,
    title: 'SMS Spoofing',
    description:
      'Send SMS from any sender name. Unicode support, long messages, and real-time delivery status updates included.',
  },
  {
    icon: BadgeDollarSign,
    title: 'Transparent Pricing',
    description:
      'No hidden fees. Top up your balance and pay only for calls and messages actually made.',
  },
]

const pricingItems = [
  { label: 'Call without spoofing', price: '$0.18', unit: 'per minute' },
  { label: 'Call with spoofing',    price: '$0.30', unit: 'per minute' },
  { label: 'SMS with spoofing',     price: '$0.10', unit: 'per message' },
]

const entryBenefits = [
  'The $210 is transferred to your profile balance — funds never expire',
  'Full access to REST API with documentation and code examples',
  'Webhook support for receiving real-time status updates',
  'A dedicated account manager for technical support',
  'Branding options — your CallerID and SMS sender name',
]

export default function PartnershipPage() {
  const router = useRouter()
  const user = useUser()

  function handlePartnershipPayment() {
    router.push('/checkout/partnership')
  }

  return (
    <div className="min-h-screen bg-background font-sans">
      {/* Background */}
      <div className="fixed inset-0 pointer-events-none bg-[linear-gradient(to_right,#80808010_1px,transparent_1px),linear-gradient(to_bottom,#80808010_1px,transparent_1px)] bg-[size:64px_64px]" />

      <SidebarLayout user={user}>
        <main className="relative z-10 mx-auto max-w-7xl px-4 py-16 pt-20 lg:pt-16">

        {/* Hero */}
        <div className="text-center mb-20 animate-fade-in">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-primary/10 border border-primary/30 rounded-full mb-8">
            <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
            <span className="text-xs font-semibold text-primary uppercase tracking-widest">Partnership Program</span>
          </div>
          <h1 className="text-5xl md:text-7xl font-extrabold leading-tight mb-6 text-balance">
            Build Your Own Service
            <br />
            <span className="text-primary">with Our API</span>
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground max-w-3xl mx-auto leading-relaxed text-balance">
            Connect the ROLF OTP infrastructure and launch your own product powered by our voice call, spoofing, and SMS verification technologies.
          </p>
        </div>

        {/* Advantages Grid */}
        <section className="mb-24">
          <div className="text-center mb-12">
            <p className="text-xs uppercase tracking-widest text-muted-foreground mb-3 font-semibold">Why Partners Choose Us</p>
            <h2 className="text-3xl md:text-4xl font-extrabold text-balance">
              Built for <span className="text-primary">Developers</span>
            </h2>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {advantages.map((item, idx) => (
              <div
                key={idx}
                className="group relative p-6 rounded-2xl bg-card border border-border hover:border-primary/50 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg hover:shadow-primary/10 animate-fade-in-up"
                style={{ animationDelay: `${idx * 0.06}s` }}
              >
                <div className="absolute top-0 left-0 w-full h-0.5 rounded-t-2xl bg-primary opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                <div className="mb-4 w-10 h-10 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center transition-transform group-hover:scale-110 duration-300">
                  <item.icon className="h-5 w-5 text-primary" />
                </div>
                <h3 className="text-base font-bold mb-2">{item.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{item.description}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Entry terms */}
        <section className="mb-24">
          <div className="rounded-2xl border-2 border-primary/40 bg-card overflow-hidden">
            <div className="absolute-like relative p-8 md:p-12">
              <div className="absolute top-0 left-0 w-full h-1 bg-primary" />
              <div className="max-w-3xl">
                <div className="inline-flex items-center gap-2 px-3 py-1 bg-primary/10 border border-primary/30 rounded-full mb-6 text-xs font-semibold text-primary uppercase tracking-widest">
                  Entry Terms
                </div>
                <h2 className="text-3xl md:text-4xl font-extrabold mb-4 text-balance">
                  Entry Fee — <span className="text-primary">$210</span>
                </h2>
                <p className="text-base text-muted-foreground leading-relaxed mb-6">
                  To gain access to the API partnership program, an initial deposit of{' '}
                  <span className="text-foreground font-semibold">$210</span> is required. This amount is credited in
                  full to your account balance and is available to spend on calls and SMS.
                </p>
                <ul className="space-y-3 mb-8">
                  {entryBenefits.map((benefit, i) => (
                    <li key={i} className="flex items-start gap-3 text-sm">
                      <div className="w-5 h-5 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                        <Check className="h-3 w-3 text-primary" />
                      </div>
                      <span className="text-muted-foreground leading-relaxed">{benefit}</span>
                    </li>
                  ))}
                </ul>
                <Button
                  onClick={handlePartnershipPayment}
                  className="bg-primary hover:bg-primary/90 text-primary-foreground font-bold px-8 gap-2 group"
                >
                  <CreditCard className="h-4 w-4" />
                  Pay $210 & Get Access
                  <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                </Button>
              </div>
            </div>
          </div>
        </section>

        {/* API Pricing */}
        <section className="mb-24">
          <div className="text-center mb-10">
            <p className="text-xs uppercase tracking-widest text-muted-foreground mb-3 font-semibold">Pricing</p>
            <h2 className="text-3xl md:text-4xl font-extrabold mb-3 text-balance">
              <span className="text-primary">API</span> Usage Rates
            </h2>
            <p className="text-muted-foreground">Transparent rates — pay only for operations actually performed</p>
          </div>
          <div className="grid sm:grid-cols-3 gap-5 max-w-3xl mx-auto">
            {pricingItems.map((item, idx) => (
              <div
                key={idx}
                className="p-6 rounded-2xl bg-card border border-border hover:border-primary/50 transition-all duration-300 text-center hover:-translate-y-1 hover:shadow-lg hover:shadow-primary/10 animate-fade-in-up"
                style={{ animationDelay: `${idx * 0.1}s` }}
              >
                <div className="text-4xl font-extrabold text-primary mb-1">{item.price}</div>
                <div className="text-xs text-muted-foreground mb-4 uppercase tracking-wider">{item.unit}</div>
                <div className="text-sm font-semibold text-balance">{item.label}</div>
              </div>
            ))}
          </div>
        </section>

        {/* CTA */}
        <section className="text-center animate-fade-in">
          <div className="max-w-2xl mx-auto p-10 rounded-2xl bg-card border border-border">
            <div className="w-12 h-12 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center mx-auto mb-6">
              <ExternalLink className="h-6 w-6 text-primary" />
            </div>
            <h3 className="text-2xl font-extrabold mb-3 text-balance">Ready to Get Started?</h3>
            <p className="text-muted-foreground mb-8 leading-relaxed">
              Pay the $210 entry fee and get instant access to the full API with your balance credited immediately.
            </p>
            <Button
              onClick={handlePartnershipPayment}
              className="bg-primary hover:bg-primary/90 text-primary-foreground font-bold px-10 gap-2 group"
            >
              <CreditCard className="h-4 w-4" />
              Pay $210 Now
              <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
            </Button>
          </div>
        </section>
      </main>
      </SidebarLayout>
    </div>
  )
}
