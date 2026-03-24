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
  BarChart3,
  ChevronRight,
  Tag,
  Megaphone,
  Wallet,
} from 'lucide-react'

const NAV_GROUPS = [
  {
    label: 'Overview',
    items: [
      { icon: LayoutDashboard, label: 'Dashboard', href: '/admin/dashboard' },
      { icon: Activity,        label: 'Activity',  href: '/admin/activity' },
    ],
  },
  {
    label: 'Management',
    items: [
      { icon: Users,      label: 'Users',    href: '/admin/users' },
      { icon: Key,        label: 'Keys',     href: '/admin/keys' },
      { icon: DollarSign, label: 'Plans',    href: '/admin/plans' },
      { icon: Tag,        label: 'Promo Codes',    href: '/admin/promos' },
      { icon: Megaphone,  label: 'Announcements', href: '/admin/announcements' },
      { icon: Wallet,     label: 'Addresses',     href: '/admin/addresses' },
      { icon: BarChart3,  label: 'Database',      href: '/admin/database' },
    ],
  },
  {
    label: 'System',
    items: [
      { icon: Settings, label: 'Settings', href: '/admin/settings' },
    ],
  },
]

export function AdminSidebar() {
  const pathname = usePathname()
  const router   = useRouter()

  const isActive = (href: string) =>
    pathname === href || pathname.startsWith(href + '/')

  const handleLogout = async () => {
    await fetch('/api/admin/logout', { method: 'POST', credentials: 'include' })
    window.location.href = '/admin/login'
  }

  return (
    <aside className="fixed top-0 left-0 z-50 h-full w-60 flex flex-col bg-[#080808] border-r border-white/[0.06]">
      {/* Logo */}
      <div className="h-[60px] flex items-center px-4 border-b border-white/[0.06] flex-shrink-0 gap-3">
        <div className="w-8 h-8 rounded-lg overflow-hidden flex-shrink-0 ring-1 ring-white/10">
          <img src="/images/logo.jpeg" alt="ROLF OTP" width={32} height={32} className="w-full h-full object-cover" />
        </div>
        <div className="min-w-0">
          <p className="text-[13px] font-bold text-white leading-none tracking-tight">ROLF OTP</p>
          <p className="text-[10px] text-white/25 mt-[3px] tracking-wide uppercase font-medium">Admin Panel</p>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-2 py-4 flex flex-col gap-5 overflow-y-auto">
        {NAV_GROUPS.map((group) => (
          <div key={group.label}>
            <p className="text-[9px] font-semibold text-white/20 uppercase tracking-widest px-3 mb-1.5">{group.label}</p>
            <div className="flex flex-col gap-0.5">
              {group.items.map((item) => {
                const active = isActive(item.href)
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      'group flex items-center gap-2.5 px-3 py-2 rounded-lg text-[13px] font-medium transition-all duration-150',
                      active
                        ? 'text-white bg-white/[0.08]'
                        : 'text-white/35 hover:text-white/70 hover:bg-white/[0.04]'
                    )}
                  >
                    <item.icon className={cn('h-[15px] w-[15px] flex-shrink-0 transition-colors', active ? 'text-[#2dd4a0]' : 'text-white/25 group-hover:text-white/50')} />
                    <span className="flex-1">{item.label}</span>
                    {active && <div className="w-1 h-1 rounded-full bg-[#2dd4a0]" />}
                  </Link>
                )
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Bottom */}
      <div className="px-2 py-3 border-t border-white/[0.06] flex-shrink-0">
        <button
          onClick={handleLogout}
          className="group flex items-center gap-2.5 px-3 py-2 rounded-lg text-[13px] font-medium text-white/30 hover:text-red-400 hover:bg-red-500/[0.07] transition-all duration-150 w-full"
        >
          <LogOut className="h-[15px] w-[15px] flex-shrink-0 transition-colors group-hover:text-red-400" />
          Sign Out
        </button>
      </div>
    </aside>
  )
}

export function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-[#050505] text-white">
      <AdminSidebar />
      <main className="pl-60 min-h-screen">
        {children}
      </main>
    </div>
  )
}
