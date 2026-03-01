'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { cn } from '@/lib/utils'
import {
  LayoutDashboard,
  Users,
  Key,
  DollarSign,
  Database,
  Activity,
  Settings,
  LogOut,
  ShieldCheck,
  BarChart3,
} from 'lucide-react'

const NAV_ITEMS = [
  { icon: LayoutDashboard, label: 'Dashboard',  href: '/admin/dashboard' },
  { icon: Users,           label: 'Users',       href: '/admin/users' },
  { icon: Key,             label: 'Keys',        href: '/admin/keys' },
  { icon: DollarSign,      label: 'Plans',       href: '/admin/plans' },
  { icon: BarChart3,       label: 'Activity',    href: '/admin/activity' },
  { icon: Database,        label: 'Database',    href: '/admin/database' },
  { icon: Settings,        label: 'Settings',    href: '/admin/settings' },
]

export function AdminSidebar() {
  const pathname = usePathname()
  const router = useRouter()

  const isActive = (href: string) =>
    pathname === href || pathname.startsWith(href + '/')

  const handleLogout = async () => {
    await fetch('/api/admin/logout', { method: 'POST', credentials: 'same-origin' })
    window.location.href = '/admin/login'
  }

  return (
    <aside
      className="fixed top-0 left-0 z-50 h-full w-56 flex flex-col"
      style={{ background: '#0d0d0d', borderRight: '1px solid #1a1a1a' }}
    >
      {/* Logo */}
      <div className="h-16 flex items-center px-5 border-b border-[#1a1a1a] flex-shrink-0">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
            style={{ background: 'linear-gradient(135deg, oklch(0.55 0.2 280) 0%, oklch(0.45 0.22 290) 100%)' }}>
            <ShieldCheck className="h-4 w-4 text-white" />
          </div>
          <div>
            <p className="text-sm font-bold text-white leading-none">ROLF OTP</p>
            <p className="text-[10px] text-[#555] mt-0.5">Admin Panel</p>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 flex flex-col gap-0.5 overflow-y-auto">
        {NAV_ITEMS.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all',
              isActive(item.href)
                ? 'text-white'
                : 'text-[#555] hover:text-[#aaa] hover:bg-white/5'
            )}
            style={isActive(item.href) ? {
              background: 'linear-gradient(135deg, oklch(0.55 0.2 280 / 0.2) 0%, oklch(0.45 0.22 290 / 0.1) 100%)',
              border: '1px solid oklch(0.55 0.2 280 / 0.3)',
            } : { border: '1px solid transparent' }}
          >
            <item.icon className={cn('h-4 w-4 flex-shrink-0', isActive(item.href) ? 'text-[oklch(0.75_0.2_280)]' : '')} />
            {item.label}
          </Link>
        ))}
      </nav>

      {/* Logout */}
      <div className="px-3 py-4 border-t border-[#1a1a1a] flex-shrink-0">
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-[#ef4444] hover:bg-red-500/10 transition-all w-full"
        >
          <LogOut className="h-4 w-4 flex-shrink-0" />
          Logout
        </button>
      </div>
    </aside>
  )
}

export function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white">
      <AdminSidebar />
      <main className="pl-56 min-h-screen">
        {children}
      </main>
    </div>
  )
}
