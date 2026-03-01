'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { refreshSession, logoutUser, type AuthUser } from '@/lib/auth-store'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
import { SidebarLayout } from '@/components/app-sidebar'
import {
  User,
  CalendarDays,
  CreditCard,
  ShieldCheck,
  ShieldOff,
  LogOut,
  ArrowLeft,
  Clock,
} from 'lucide-react'

export default function AccountPage() {
  const router = useRouter()
  const [user, setUser] = useState<AuthUser | null>(null)

  useEffect(() => {
    refreshSession().then(session => {
      if (!session) { router.push('/'); return }
      setUser(session)
    })
  }, [router])

  const handleLogout = async () => {
    await logoutUser()
    window.location.href = '/'
  }

  if (!user) return null

  const joinedDate = new Date(user.createdAt).toLocaleDateString('en-US', {
    year: 'numeric', month: 'long', day: 'numeric',
  })

  const expiresDate = user.subscriptionExpiresAt
    ? new Date(user.subscriptionExpiresAt).toLocaleDateString('en-US', {
        year: 'numeric', month: 'long', day: 'numeric',
      })
    : null

  const isExpired =
    user.hasSubscription &&
    user.subscriptionExpiresAt &&
    new Date(user.subscriptionExpiresAt) < new Date()

  const daysLeft =
    user.hasSubscription && user.subscriptionExpiresAt && !isExpired
      ? Math.ceil(
          (new Date(user.subscriptionExpiresAt).getTime() - Date.now()) / (1000 * 60 * 60 * 24)
        )
      : null

  return (
    <div className="min-h-screen bg-background font-sans">
      {/* Background grid */}
      <div className="fixed inset-0 pointer-events-none bg-[linear-gradient(to_right,#80808010_1px,transparent_1px),linear-gradient(to_bottom,#80808010_1px,transparent_1px)] bg-[size:64px_64px]" />

      <SidebarLayout user={user}>
        <main className="relative z-10 mx-auto max-w-2xl px-4 py-6 pt-6 lg:pt-12 pb-24 lg:pb-10">

        {/* Page header */}
        <div className="mb-8">
          <p className="text-xs uppercase tracking-widest text-muted-foreground mb-1 font-semibold">Account</p>
          <h1 className="text-3xl font-extrabold">My Profile</h1>
        </div>

        {/* Profile card */}
        <div className="rounded-2xl border border-border bg-card p-6 mb-4 overflow-hidden relative">
          <div className="absolute top-0 left-0 w-full h-0.5 bg-primary" />
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center flex-shrink-0">
              <User className="h-8 w-8 text-primary" />
            </div>
            <div className="min-w-0">
              <h2 className="text-2xl font-bold truncate">{user.username}</h2>
              <p className="text-sm text-muted-foreground mt-0.5">ROLF OTP Account</p>
              <div className="mt-2">
                {user.hasSubscription && !isExpired ? (
                  <Badge className="bg-green-600/20 text-green-400 border border-green-600/30 gap-1.5 text-xs">
                    <ShieldCheck className="h-3 w-3" />
                    Active Subscription
                  </Badge>
                ) : (
                  <Badge className="gap-1.5 text-xs bg-red-500/12 text-red-400 border border-red-500/30 hover:bg-red-500/20">
                    <ShieldOff className="h-3 w-3" />
                    No Subscription
                  </Badge>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Account details */}
        <div className="rounded-2xl border border-border bg-card mb-4 overflow-hidden">
          <div className="px-6 py-4 border-b border-border">
            <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-widest">Account Details</h3>
          </div>
          <div className="divide-y divide-border">
            <DetailRow
              icon={<User className="h-4 w-4 text-primary" />}
              label="Username"
              value={user.username}
            />
            <DetailRow
              icon={<CalendarDays className="h-4 w-4 text-primary" />}
              label="Member Since"
              value={joinedDate}
            />
            <DetailRow
              icon={<ShieldCheck className="h-4 w-4 text-primary" />}
              label="Account ID"
              value={<span className="font-mono text-xs">{String(user.id).padStart(8, '0').toUpperCase()}</span>}
            />
          </div>
        </div>

        {/* Subscription card */}
        <div className="rounded-2xl border border-border bg-card mb-4 overflow-hidden">
          <div className="px-6 py-4 border-b border-border">
            <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-widest">Subscription</h3>
          </div>
          <div className="divide-y divide-border">
            <DetailRow
              icon={<CreditCard className="h-4 w-4 text-primary" />}
              label="Status"
              value={
                user.hasSubscription && !isExpired ? (
                  <Badge className="bg-green-600/20 text-green-400 border border-green-600/30 text-xs">Active</Badge>
                ) : isExpired ? (
                  <Badge variant="destructive" className="text-xs">Expired</Badge>
                ) : (
                  <Badge className="text-xs bg-red-500/12 text-red-400 border border-red-500/30 hover:bg-red-500/20">None</Badge>
                )
              }
            />
            {user.subscriptionPlan && (
              <DetailRow
                icon={<ShieldCheck className="h-4 w-4 text-primary" />}
                label="Plan"
                value={<span className="capitalize">{user.subscriptionPlan}</span>}
              />
            )}
            {expiresDate && (
              <DetailRow
                icon={<CalendarDays className="h-4 w-4 text-primary" />}
                label={isExpired ? 'Expired On' : 'Expires On'}
                value={
                  <span className={isExpired ? 'text-destructive' : undefined}>
                    {expiresDate}
                  </span>
                }
              />
            )}
            {daysLeft !== null && (
              <DetailRow
                icon={<Clock className="h-4 w-4 text-primary" />}
                label="Days Remaining"
                value={
                  <span className={cn(
                    'font-bold tabular-nums',
                    daysLeft <= 7 ? 'text-amber-400' : 'text-green-400'
                  )}>
                    {daysLeft} {daysLeft === 1 ? 'day' : 'days'}
                  </span>
                }
              />
            )}
          </div>
          {!user.hasSubscription && (
            <div className="px-6 pb-6 pt-4">
              <Link href="/payment">
                <Button className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-semibold gap-2">
                  <CreditCard className="h-4 w-4" />
                  Purchase Subscription
                </Button>
              </Link>
            </div>
          )}
        </div>

        {/* Sign out */}
        <div className="rounded-2xl border border-destructive/20 bg-card p-5">
          <p className="text-sm text-muted-foreground mb-4">
            Signing out will end your current session. You can log back in at any time.
          </p>
          <Button
            variant="outline"
            className="w-full border-destructive/30 text-destructive hover:bg-destructive/10 hover:border-destructive/60 gap-2 font-semibold"
            onClick={handleLogout}
          >
            <LogOut className="h-4 w-4" />
            Sign Out of Account
          </Button>
        </div>

      </main>
      </SidebarLayout>
    </div>
  )
}

/* ─── Helper ─────────────────────────────────────────────────── */

function DetailRow({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode
  label: string
  value: React.ReactNode
}) {
  return (
    <div className="flex items-center justify-between px-6 py-4 gap-4">
      <div className="flex items-center gap-3 text-sm text-muted-foreground flex-shrink-0">
        <div className="w-7 h-7 rounded-lg bg-primary/10 flex items-center justify-center">
          {icon}
        </div>
        {label}
      </div>
      <div className="text-sm font-semibold text-foreground text-right truncate">
        {value}
      </div>
    </div>
  )
}
