'use client'

import { useEffect, useState } from 'react'
import { AdminLayout } from '@/components/admin-sidebar'
import {
  Users, Key, TrendingUp, Handshake, ArrowUpRight, BarChart3, Activity,
  Clock, DollarSign, UserPlus, Zap, Crown, ChevronRight,
} from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, AreaChart, Area } from 'recharts'
import Link from 'next/link'

interface Stats {
  totalUsers: number
  activeSubscriptions: number
  activePartners: number
  unusedKeys: number
  recentActivity: { action: string; details: Record<string, unknown>; created_at: string }[]
  revenueByPlan: { name: string; price: number; user_count: number; category: string }[]
  registrationsByDay: { day: string; count: number }[]
  recentUsers: { id: number; username: string; email: string; created_at: string; subscription_type: string | null }[]
  topBalance: { id: number; username: string; balance: number }[]
  keysUsedToday: number
  totalRevenue: number
}

const ACCENT = '#2dd4a0'
const COLORS = ['#2dd4a0', '#3b82f6', '#f59e0b', '#ec4899', '#8b5cf6', '#06b6d4']

function StatCard({ title, value, sub, icon: Icon, color }: {
  title: string; value: string | number; sub?: string; icon: React.ElementType; color: string
}) {
  return (
    <div className="relative overflow-hidden rounded-xl bg-[#0d0d0d] border border-white/[0.06] p-5 flex flex-col gap-4">
      <div className="flex items-start justify-between">
        <div className="w-9 h-9 rounded-lg flex items-center justify-center" style={{ background: `${color}12`, border: `1px solid ${color}20` }}>
          <Icon className="h-4 w-4" style={{ color }} />
        </div>
        <ArrowUpRight className="h-3.5 w-3.5 text-white/8" />
      </div>
      <div>
        <p className="text-2xl font-black text-white tabular-nums tracking-tight">{value}</p>
        <p className="text-[11px] text-white/30 mt-1 font-medium">{title}</p>
        {sub && <p className="text-[10px] text-white/15 mt-0.5">{sub}</p>}
      </div>
      <div className="absolute bottom-0 left-0 right-0 h-[2px]" style={{ background: `linear-gradient(90deg, ${color}40, transparent)` }} />
    </div>
  )
}

function formatAction(a: string) { return a.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase()) }

function timeAgo(d: string) {
  const m = Math.floor((Date.now() - new Date(d).getTime()) / 60000)
  if (m < 1) return 'just now'
  if (m < 60) return `${m}m ago`
  const h = Math.floor(m / 60)
  if (h < 24) return `${h}h ago`
  return `${Math.floor(h / 24)}d ago`
}

const TipBar = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-[#111] border border-white/[0.08] rounded-lg px-3 py-2 text-xs">
      <p className="text-white/40 mb-1">{label}</p>
      <p className="text-white font-semibold">{payload[0].value} users</p>
    </div>
  )
}

const TipArea = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-[#111] border border-white/[0.08] rounded-lg px-3 py-2 text-xs">
      <p className="text-white/40 mb-1">{label}</p>
      <p className="text-white font-semibold">{payload[0].value} registrations</p>
    </div>
  )
}

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<Stats | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/admin/stats', { credentials: 'include' })
      .then(r => { if (r.status === 401) { window.location.href = '/admin/login'; return null } return r.json() })
      .then(d => { if (d) setStats(d) })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const chartData = stats?.revenueByPlan?.map(p => ({ name: p.name, users: Number(p.user_count) })) ?? []
  const regData = stats?.registrationsByDay?.map(d => ({
    day: new Date(d.day).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    count: Number(d.count),
  })) ?? []

  return (
    <AdminLayout>
      <div className="p-6 lg:p-8 max-w-[1280px]">

        {/* Header */}
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-white tracking-tight">Dashboard</h1>
            <p className="text-[13px] text-white/30 mt-0.5">System overview and analytics</p>
          </div>
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#2dd4a0]/10 border border-[#2dd4a0]/20">
            <span className="relative flex h-1.5 w-1.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#2dd4a0] opacity-75" />
              <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-[#2dd4a0]" />
            </span>
            <span className="text-[11px] font-medium text-[#2dd4a0]">Live</span>
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center h-64">
            <div className="h-6 w-6 border-2 border-white/10 border-t-[#2dd4a0] rounded-full animate-spin" />
          </div>
        ) : (
          <div className="space-y-5">

            {/* Row 1 — Stat Cards */}
            <div className="grid grid-cols-2 xl:grid-cols-4 gap-3">
              <StatCard title="Total Users"      value={stats?.totalUsers ?? 0}          sub="Registered"          icon={Users}      color="#2dd4a0" />
              <StatCard title="Active Subs"      value={stats?.activeSubscriptions ?? 0} sub="Subscriptions"       icon={TrendingUp} color="#3b82f6" />
              <StatCard title="Partners"         value={stats?.activePartners ?? 0}      sub="Active partnerships" icon={Handshake}  color="#f59e0b" />
              <StatCard title="Revenue"          value={`$${(stats?.totalRevenue ?? 0).toLocaleString('en-US')}`} sub="Active subscriptions" icon={DollarSign} color="#ec4899" />
            </div>

            {/* Row 2 — Mini stats */}
            <div className="grid grid-cols-3 gap-3">
              <div className="rounded-xl bg-[#0d0d0d] border border-white/[0.06] p-4 flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-[#8b5cf6]/10 border border-[#8b5cf6]/20">
                  <Key className="h-3.5 w-3.5 text-[#8b5cf6]" />
                </div>
                <div>
                  <p className="text-lg font-black text-white tabular-nums">{stats?.unusedKeys ?? 0}</p>
                  <p className="text-[10px] text-white/25">Unused Keys</p>
                </div>
              </div>
              <div className="rounded-xl bg-[#0d0d0d] border border-white/[0.06] p-4 flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-[#06b6d4]/10 border border-[#06b6d4]/20">
                  <Zap className="h-3.5 w-3.5 text-[#06b6d4]" />
                </div>
                <div>
                  <p className="text-lg font-black text-white tabular-nums">{stats?.keysUsedToday ?? 0}</p>
                  <p className="text-[10px] text-white/25">Keys Used Today</p>
                </div>
              </div>
              <div className="rounded-xl bg-[#0d0d0d] border border-white/[0.06] p-4 flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-[#f59e0b]/10 border border-[#f59e0b]/20">
                  <UserPlus className="h-3.5 w-3.5 text-[#f59e0b]" />
                </div>
                <div>
                  <p className="text-lg font-black text-white tabular-nums">{regData.length > 0 ? regData[regData.length - 1].count : 0}</p>
                  <p className="text-[10px] text-white/25">Registrations Today</p>
                </div>
              </div>
            </div>

            {/* Row 3 — Charts */}
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-3">

              {/* Registrations area chart */}
              <div className="rounded-xl bg-[#0d0d0d] border border-white/[0.06] p-5">
                <div className="flex items-center gap-2 mb-4">
                  <UserPlus className="h-4 w-4 text-[#2dd4a0]" />
                  <h3 className="text-[13px] font-semibold text-white">Registrations (14d)</h3>
                </div>
                {regData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={180}>
                    <AreaChart data={regData}>
                      <defs>
                        <linearGradient id="regGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor={ACCENT} stopOpacity={0.3} />
                          <stop offset="100%" stopColor={ACCENT} stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <XAxis dataKey="day" tick={{ fill: 'rgba(255,255,255,0.2)', fontSize: 10 }} axisLine={false} tickLine={false} />
                      <YAxis tick={{ fill: 'rgba(255,255,255,0.2)', fontSize: 10 }} axisLine={false} tickLine={false} width={24} allowDecimals={false} />
                      <Tooltip content={<TipArea />} cursor={{ stroke: 'rgba(255,255,255,0.05)' }} />
                      <Area type="monotone" dataKey="count" stroke={ACCENT} strokeWidth={2} fill="url(#regGrad)" />
                    </AreaChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-[180px] flex flex-col items-center justify-center gap-2">
                    <UserPlus className="h-8 w-8 text-white/5" />
                    <p className="text-[12px] text-white/20">No registration data</p>
                  </div>
                )}
              </div>

              {/* Plan distribution bar chart */}
              <div className="rounded-xl bg-[#0d0d0d] border border-white/[0.06] p-5">
                <div className="flex items-center gap-2 mb-4">
                  <BarChart3 className="h-4 w-4 text-[#3b82f6]" />
                  <h3 className="text-[13px] font-semibold text-white">Plan Distribution</h3>
                </div>
                {chartData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={180}>
                    <BarChart data={chartData} barSize={28}>
                      <XAxis dataKey="name" tick={{ fill: 'rgba(255,255,255,0.2)', fontSize: 10 }} axisLine={false} tickLine={false} />
                      <YAxis tick={{ fill: 'rgba(255,255,255,0.2)', fontSize: 10 }} axisLine={false} tickLine={false} width={24} allowDecimals={false} />
                      <Tooltip content={<TipBar />} cursor={{ fill: 'rgba(255,255,255,0.03)' }} />
                      <Bar dataKey="users" radius={[4, 4, 0, 0]}>
                        {chartData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} opacity={0.8} />)}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-[180px] flex flex-col items-center justify-center gap-2">
                    <BarChart3 className="h-8 w-8 text-white/5" />
                    <p className="text-[12px] text-white/20">No subscription data</p>
                  </div>
                )}
              </div>
            </div>

            {/* Row 4 — Recent Users + Top Balance + Activity */}
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-3">

              {/* Recent Users */}
              <div className="rounded-xl bg-[#0d0d0d] border border-white/[0.06] p-5">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <UserPlus className="h-4 w-4 text-[#2dd4a0]" />
                    <h3 className="text-[13px] font-semibold text-white">New Users</h3>
                  </div>
                  <Link href="/admin/users" className="text-[10px] text-white/20 hover:text-white/40 flex items-center gap-0.5 transition-colors">
                    View All <ChevronRight className="h-3 w-3" />
                  </Link>
                </div>
                <div className="space-y-0">
                  {stats?.recentUsers?.map(u => (
                    <Link key={u.id} href={`/admin/users/${u.id}`} className="flex items-center gap-3 py-2.5 border-b border-white/[0.04] last:border-0 group hover:bg-white/[0.02] -mx-2 px-2 rounded-lg transition-colors">
                      <div className="w-7 h-7 rounded-full bg-white/[0.06] flex items-center justify-center flex-shrink-0">
                        <span className="text-[10px] font-bold text-white/40">{u.username[0].toUpperCase()}</span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-[12px] font-medium text-white/70 truncate group-hover:text-white transition-colors">{u.username}</p>
                        <p className="text-[10px] text-white/20 truncate">{u.email}</p>
                      </div>
                      {u.subscription_type && (
                        <span className="text-[9px] px-1.5 py-0.5 rounded bg-[#2dd4a0]/10 text-[#2dd4a0] font-medium flex-shrink-0">{u.subscription_type}</span>
                      )}
                    </Link>
                  ))}
                  {!stats?.recentUsers?.length && (
                    <p className="text-[12px] text-white/20 text-center py-6">No users yet</p>
                  )}
                </div>
              </div>

              {/* Top Balance */}
              <div className="rounded-xl bg-[#0d0d0d] border border-white/[0.06] p-5">
                <div className="flex items-center gap-2 mb-4">
                  <Crown className="h-4 w-4 text-[#f59e0b]" />
                  <h3 className="text-[13px] font-semibold text-white">Top Balance</h3>
                </div>
                <div className="space-y-0">
                  {stats?.topBalance?.map((u, i) => (
                    <Link key={u.id} href={`/admin/users/${u.id}`} className="flex items-center gap-3 py-2.5 border-b border-white/[0.04] last:border-0 group hover:bg-white/[0.02] -mx-2 px-2 rounded-lg transition-colors">
                      <div className="w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0" style={{
                        background: i === 0 ? '#f59e0b15' : i === 1 ? '#94a3b810' : '#78716c10',
                        border: `1px solid ${i === 0 ? '#f59e0b30' : i === 1 ? '#94a3b820' : '#78716c15'}`,
                      }}>
                        <span className="text-[9px] font-black" style={{ color: i === 0 ? '#f59e0b' : i === 1 ? '#94a3b8' : '#78716c' }}>#{i + 1}</span>
                      </div>
                      <span className="text-[12px] font-medium text-white/60 flex-1 truncate group-hover:text-white transition-colors">{u.username}</span>
                      <span className="text-[12px] font-bold text-[#2dd4a0] tabular-nums">${Number(u.balance).toFixed(2)}</span>
                    </Link>
                  ))}
                  {!stats?.topBalance?.length && (
                    <p className="text-[12px] text-white/20 text-center py-6">No balances yet</p>
                  )}
                </div>
              </div>

              {/* Activity */}
              <div className="rounded-xl bg-[#0d0d0d] border border-white/[0.06] p-5 flex flex-col">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <Activity className="h-4 w-4 text-[#3b82f6]" />
                    <h3 className="text-[13px] font-semibold text-white">Activity</h3>
                  </div>
                  <Link href="/admin/activity" className="text-[10px] text-white/20 hover:text-white/40 flex items-center gap-0.5 transition-colors">
                    View All <ChevronRight className="h-3 w-3" />
                  </Link>
                </div>
                <div className="flex-1 space-y-0 overflow-y-auto max-h-[260px] pr-1">
                  {stats?.recentActivity?.slice(0, 10).map((log, i) => (
                    <div key={i} className="flex items-start gap-2.5 py-2.5 border-b border-white/[0.04] last:border-0">
                      <div className="w-1.5 h-1.5 rounded-full bg-[#2dd4a0]/50 mt-1.5 flex-shrink-0" />
                      <div className="min-w-0 flex-1">
                        <p className="text-[12px] font-medium text-white/60 truncate">{formatAction(log.action)}</p>
                        <div className="flex items-center gap-1 mt-0.5">
                          <Clock className="h-2.5 w-2.5 text-white/15" />
                          <p className="text-[10px] text-white/20">{timeAgo(log.created_at)}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                  {!stats?.recentActivity?.length && (
                    <div className="flex flex-col items-center justify-center h-full py-8 gap-2">
                      <Activity className="h-7 w-7 text-white/5" />
                      <p className="text-[12px] text-white/20">No activity yet</p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="rounded-xl bg-[#0d0d0d] border border-white/[0.06] p-5">
              <h3 className="text-[13px] font-semibold text-white mb-4">Quick Actions</h3>
              <div className="flex flex-wrap gap-2">
                {[
                  { label: 'Generate Keys', href: '/admin/keys', icon: Key, color: '#8b5cf6' },
                  { label: 'Manage Users', href: '/admin/users', icon: Users, color: '#2dd4a0' },
                  { label: 'Edit Plans', href: '/admin/plans', icon: DollarSign, color: '#3b82f6' },
                  { label: 'View Activity', href: '/admin/activity', icon: Activity, color: '#f59e0b' },
                  { label: 'Promo Codes', href: '/admin/promos', icon: Zap, color: '#ec4899' },
                  { label: 'Database', href: '/admin/database', icon: BarChart3, color: '#06b6d4' },
                ].map(a => (
                  <Link key={a.label} href={a.href}
                    className="flex items-center gap-2 px-3.5 py-2 rounded-lg border border-white/[0.06] hover:border-white/[0.12] bg-white/[0.02] hover:bg-white/[0.04] transition-all text-[12px] font-medium text-white/50 hover:text-white/80">
                    <a.icon className="h-3.5 w-3.5" style={{ color: a.color }} />
                    {a.label}
                  </Link>
                ))}
              </div>
            </div>

          </div>
        )}
      </div>
    </AdminLayout>
  )
}
