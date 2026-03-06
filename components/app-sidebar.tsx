'use client'

import { useState, useCallback } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { cn } from '@/lib/utils'
import { logoutUser, type AuthUser } from '@/lib/auth-store'
import {
  LayoutDashboard,
  Handshake,
  CreditCard,
  User,
  Home,
  Info,
  UserCircle,
  LogOut,
  X,
  MoreHorizontal,
  MessageCircle,
  PhoneCall,
} from 'lucide-react'

const NAV_ITEMS = [
  { icon: LayoutDashboard, label: 'Dashboard', href: '/dashboard' },
  { icon: PhoneCall,        label: 'Call',      href: '/dashboard/call' },
  { icon: Handshake,       label: 'Partners',  href: '/dashboard/partner' },
  { icon: CreditCard,      label: 'Plans',     href: '/payment' },
  { icon: User,            label: 'Account',   href: '/account' },
  { icon: Info,            label: 'About',     href: '/about' },
  { icon: MessageCircle,   label: 'Support',   href: '/support' },
  { icon: Home,            label: 'Home',      href: '/' },
]

const BOTTOM_NAV = [
  { icon: LayoutDashboard, label: 'Dashboard', href: '/dashboard' },
  { icon: PhoneCall,        label: 'Call',      href: '/dashboard/call' },
  { icon: CreditCard,      label: 'Plans',     href: '/payment' },
  { icon: User,            label: 'Account',   href: '/account' },
]

export function AppSidebar({ user }: { user: AuthUser | null }) {
  const pathname = usePathname()
  const router = useRouter()
  const [drawerOpen, setDrawerOpen] = useState(false)

  const isActive = (href: string) =>
    href === '/'
      ? pathname === '/'
      : href === '/dashboard'
      ? pathname === '/dashboard'
      : pathname === href || pathname.startsWith(href + '/')

  const statusLabel = user?.hasSubscription ? 'Active plan' : 'No active plan'

  const prefetch = useCallback((href: string) => {
    router.prefetch(href)
  }, [router])

  const handleNavTouch = useCallback((href: string) => {
    router.push(href)
  }, [router])

  return (
    <>
      {/* DESKTOP SIDEBAR */}
      <aside
        className="hidden lg:flex fixed top-0 left-0 z-[53] h-full w-64 border-r flex-col"
        style={{
          background: 'linear-gradient(180deg, oklch(0.10 0.005 240) 0%, oklch(0.095 0.004 240) 100%)',
          borderColor: 'oklch(0.19 0.006 240 / 0.60)',
        }}
      >
        <div
          className="h-20 flex items-center px-5 border-b border-border/40 flex-shrink-0"
          style={{ borderBottomColor: 'oklch(0.19 0.006 240 / 0.60)' }}
        >
          <Link href="/" className="flex items-center gap-3">
            <img src="/images/logo.jpeg" alt="ROLF OTP" width={52} height={52} loading="eager" fetchPriority="high" className="rounded-2xl" />
            <span className="text-lg font-bold tracking-tight">
              ROLF{' '}
              <span style={{
                background: 'linear-gradient(135deg, oklch(0.76 0.19 158) 0%, oklch(0.68 0.18 248) 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
              }}>OTP</span>
            </span>
          </Link>
        </div>

        <nav className="flex-1 px-3 py-4 flex flex-col gap-1 overflow-y-auto">
          <p className="px-3 mb-2 text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Menu</p>
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              onMouseEnter={() => router.prefetch(item.href)}
              className={cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all',
                isActive(item.href)
                  ? 'text-white border border-primary/20'
                  : 'text-muted-foreground hover:text-white hover:bg-muted/50'
              )}
              style={isActive(item.href) ? {
                background: 'linear-gradient(135deg, oklch(0.72 0.17 158 / 0.18) 0%, oklch(0.65 0.18 248 / 0.10) 100%)',
                borderColor: 'oklch(0.72 0.17 158 / 0.30)',
              } : undefined}
            >
              <item.icon className={cn('h-4 w-4 flex-shrink-0', isActive(item.href) ? 'text-primary' : '')} />
              {item.label}
              {isActive(item.href) && <span className="ml-auto w-1.5 h-1.5 rounded-full bg-primary" />}
            </Link>
          ))}
        </nav>

        <div
          className="px-3 py-4 border-t border-border/40 flex-shrink-0"
          style={{ borderTopColor: 'oklch(0.19 0.006 240 / 0.60)' }}
        >
          <div className="flex items-center gap-3 px-3 py-2 mb-2">
            <div
              className="w-8 h-8 rounded-lg border flex items-center justify-center flex-shrink-0"
              style={{
                background: 'linear-gradient(135deg, oklch(0.72 0.17 158 / 0.15) 0%, oklch(0.65 0.18 248 / 0.10) 100%)',
                borderColor: 'oklch(0.72 0.17 158 / 0.30)',
              }}
            >
              <UserCircle className="h-4 w-4 text-primary" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-foreground truncate">{user?.username || 'Guest'}</p>
              <p className="text-[10px] text-muted-foreground">{statusLabel}</p>
            </div>
          </div>
          {user && (
            <button
              onClick={async () => { await logoutUser(); window.location.href = '/' }}
              className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-all w-full"
            >
              <LogOut className="h-4 w-4 flex-shrink-0" />
              Sign Out
            </button>
          )}
        </div>
      </aside>

      {/* MOBILE: BOTTOM NAV BAR */}
      <nav
        className="lg:hidden fixed bottom-0 left-0 right-0 z-[53] flex items-stretch border-t border-border/60"
        style={{
          background: 'oklch(0.10 0.005 240 / 0.97)',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
          /* Safe area for home indicator on iPhone */
          paddingBottom: 'env(safe-area-inset-bottom)',
          paddingLeft: 'env(safe-area-inset-left)',
          paddingRight: 'env(safe-area-inset-right)',
        }}
      >
        {BOTTOM_NAV.map((item) => (
          <button
            key={item.label}
            onTouchStart={() => prefetch(item.href)}
            onTouchEnd={(e) => { e.preventDefault(); handleNavTouch(item.href) }}
            onClick={() => handleNavTouch(item.href)}
            className={cn(
              /* min-h ensures 44px tap target per Apple HIG */
              'flex-1 flex flex-col items-center justify-center gap-1 py-3 min-h-[52px] relative transition-colors duration-150',
              isActive(item.href) ? 'text-primary' : 'text-muted-foreground/60 active:text-foreground'
            )}
          >
            <item.icon className="h-5 w-5 flex-shrink-0" />
            <span className="text-[9px] font-bold uppercase tracking-wider leading-none">{item.label}</span>
            {isActive(item.href) && (
              <span className="absolute top-0 left-1/2 -translate-x-1/2 h-[2px] w-8 bg-primary rounded-full" />
            )}
          </button>
        ))}

        <button
          onTouchEnd={(e) => { e.preventDefault(); setDrawerOpen(true) }}
          onClick={() => setDrawerOpen(true)}
          className="flex-1 flex flex-col items-center justify-center gap-1 py-3 min-h-[52px] text-muted-foreground/60 active:text-foreground transition-colors duration-150"
        >
          <MoreHorizontal className="h-5 w-5 flex-shrink-0" />
          <span className="text-[9px] font-bold uppercase tracking-wider leading-none">More</span>
        </button>
      </nav>

      {/* MOBILE: SLIDE-UP DRAWER */}
      {drawerOpen && (
        <div className="lg:hidden fixed inset-0 z-[60] flex flex-col justify-end">
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onTouchEnd={(e) => { e.preventDefault(); setDrawerOpen(false) }}
            onClick={() => setDrawerOpen(false)}
          />
          <div
            className="relative rounded-t-3xl overflow-hidden animate-slide-up"
            style={{
              background: 'linear-gradient(180deg, oklch(0.155 0.006 240) 0%, oklch(0.12 0.007 230) 100%)',
              borderTop: '1px solid oklch(0.28 0.007 240 / 0.70)',
              /* Bottom nav height (52px) + safe area so content sits above the nav */
              paddingBottom: 'calc(52px + env(safe-area-inset-bottom, 0px) + 1rem)',
            }}
          >
            <div className="flex justify-center pt-3 pb-2">
              <div className="w-10 h-1 rounded-full bg-border/60" />
            </div>
            <button
              onTouchEnd={(e) => { e.preventDefault(); setDrawerOpen(false) }}
              onClick={() => setDrawerOpen(false)}
              className="absolute top-3 right-4 w-8 h-8 flex items-center justify-center rounded-full bg-muted/60 text-muted-foreground"
              aria-label="Close"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="px-5 pb-2">
              {/* Logo + user info header */}
              <div className="flex items-center gap-4 px-3 py-4 mb-3 rounded-2xl border border-border/40 bg-muted/20">
                <img src="/images/logo.jpeg" alt="ROLF OTP" width={56} height={56} loading="eager" className="rounded-2xl flex-shrink-0" />
                <div className="min-w-0 flex-1">
                  <p className="text-base font-bold tracking-tight">
                    ROLF{' '}
                    <span style={{
                      background: 'linear-gradient(135deg, oklch(0.76 0.19 158) 0%, oklch(0.68 0.18 248) 100%)',
                      WebkitBackgroundClip: 'text',
                      WebkitTextFillColor: 'transparent',
                      backgroundClip: 'text',
                    }}>OTP</span>
                  </p>
                  <p className="text-sm font-semibold text-foreground truncate mt-0.5">{user?.username || 'Guest'}</p>
                  <p className="text-[11px] text-muted-foreground">{statusLabel}</p>
                </div>
              </div>

              <div className="space-y-1">
                {NAV_ITEMS.map((item) => (
                  <button
                    key={item.label}
                    onTouchStart={() => prefetch(item.href)}
                    onTouchEnd={(e) => { e.preventDefault(); setDrawerOpen(false); handleNavTouch(item.href) }}
                    onClick={() => { setDrawerOpen(false); handleNavTouch(item.href) }}
                    className={cn(
                      'flex items-center gap-3 px-4 py-3.5 rounded-xl text-sm font-medium transition-colors w-full tap-target',
                      isActive(item.href)
                        ? 'text-white border border-primary/20'
                        : 'text-muted-foreground border border-transparent'
                    )}
                    style={isActive(item.href) ? {
                      background: 'linear-gradient(135deg, oklch(0.72 0.17 158 / 0.18) 0%, oklch(0.65 0.18 248 / 0.10) 100%)',
                      borderColor: 'oklch(0.72 0.17 158 / 0.30)',
                    } : undefined}
                  >
                    <item.icon className={cn('h-5 w-5 flex-shrink-0', isActive(item.href) ? 'text-primary' : '')} />
                    {item.label}
                    {isActive(item.href) && <span className="ml-auto w-2 h-2 rounded-full bg-primary" />}
                  </button>
                ))}

                {user && (
                  <button
                    onTouchEnd={async (e) => { e.preventDefault(); await logoutUser(); window.location.href = '/' }}
                    onClick={async () => { await logoutUser(); window.location.href = '/' }}
                    className="flex items-center gap-3 px-4 py-3.5 rounded-xl text-sm font-medium text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors w-full tap-target"
                  >
                    <LogOut className="h-5 w-5 flex-shrink-0" />
                    Sign Out
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  )
}

export function SidebarLayout({ user, children }: { user: AuthUser | null; children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-background">
      <AppSidebar user={user} />
      {/* On mobile, reserve space for the bottom navigation bar */}
      <div
        className="lg:pl-64"
        style={{ paddingBottom: 'calc(52px + env(safe-area-inset-bottom, 0px))' }}
      >
        <div className="lg:pb-0">
          {children}
        </div>
      </div>
    </div>
  )
}
