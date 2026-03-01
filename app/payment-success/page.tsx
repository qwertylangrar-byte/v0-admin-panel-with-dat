'use client'

import { Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { SidebarLayout } from '@/components/app-sidebar'
import { CheckCircle2, ArrowRight, Zap, ShieldCheck, MessageCircle } from 'lucide-react'
import { useUser } from '@/hooks/use-user'

function PaymentSuccessContent() {
  const searchParams = useSearchParams()
  const plan = searchParams.get('plan')
  const user = useUser()

  return (
    <div className="min-h-screen bg-background font-sans">
      <div className="fixed inset-0 pointer-events-none bg-[linear-gradient(to_right,#80808010_1px,transparent_1px),linear-gradient(to_bottom,#80808010_1px,transparent_1px)] bg-[size:64px_64px]" />

      <SidebarLayout user={user}>
        <div className="flex items-center justify-center min-h-screen p-4 pt-20 lg:pt-4">
          <div className="relative z-10 w-full max-w-lg">

        {/* Logo */}
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-3">
            <Image
              src="/images/logo.jpeg"
              alt="ROLF OTP"
              width={48}
              height={48}
              className="rounded-xl animate-fade-in"
            />
            <span className="text-2xl font-extrabold">
              ROLF <span className="text-primary">OTP</span>
            </span>
          </Link>
        </div>

        {/* Card */}
        <div className="rounded-2xl border border-border bg-card p-8 md:p-10 animate-fade-in-up text-center">

          {/* Success icon */}
          <div className="w-20 h-20 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center mx-auto mb-6 animate-scale-in">
            <CheckCircle2 className="h-10 w-10 text-primary" />
          </div>

          <h1 className="text-3xl font-extrabold mb-3">Payment Received</h1>
          <p className="text-muted-foreground leading-relaxed mb-8 text-balance">
            Thank you for your purchase. Your{' '}
            <span className="text-foreground font-semibold">{plan || 'selected'}</span> plan has been activated successfully.
          </p>

          {/* Trust badges */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-8 text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-green-500 flex-shrink-0" />
              Secure & verified
            </div>
            <div className="hidden sm:block w-px h-4 bg-border" />
            <div className="flex items-center gap-2">
              <Zap className="h-4 w-4 text-yellow-500 flex-shrink-0" />
              Instantly activated
            </div>
            <div className="hidden sm:block w-px h-4 bg-border" />
            <div className="flex items-center gap-2">
              <MessageCircle className="h-4 w-4 text-primary flex-shrink-0" />
              24/7 support
            </div>
          </div>

          {/* CTA buttons */}
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link href="/dashboard">
              <Button className="bg-primary hover:bg-primary/90 text-primary-foreground font-bold px-8 gap-2 group w-full sm:w-auto">
                Go to Dashboard
                <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
              </Button>
            </Link>
            <Link href="/">
              <Button variant="outline" className="font-semibold w-full sm:w-auto">
                Back to Home
              </Button>
            </Link>
          </div>
        </div>

        <p className="text-center text-xs text-muted-foreground mt-6">
          Questions? Contact support via Telegram 24/7
        </p>
      </div>
      </div>
      </SidebarLayout>
    </div>
  )
}

export default function PaymentSuccessPage() {
  return (
    <Suspense fallback={null}>
      <PaymentSuccessContent />
    </Suspense>
  )
}
