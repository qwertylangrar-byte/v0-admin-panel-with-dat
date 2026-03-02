'use client'

import { useEffect, useState } from 'react'
import { AdminLayout } from '@/components/admin-sidebar'
import { Users, Key, TrendingUp, Handshake, ArrowUpRight, BarChart3, Activity, Clock } from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts'

interface Stats {
  totalUsers: number
  activeSubscriptions: number
  activePartners: number
  unusedKeys: number
  recentActivity: { action: string; details: Record<string, unknown>; created_at: string }[]
  revenueByPlan: { name: string; price: number; user_count: number; category: string }[]
}

const ACCENT_COLORS = ['#2dd4a0', '#3b82f6', '#f59e0b', '#ec4899', '#8b5cf6']

function StatCard({
  title, value, sub, icon: Icon, color,
}: {
  title: string; value: string | number; sub?: string; icon: React.ElementType; color: string
}) {
  return (
    <div className="relative overflow-hidden rounded-xl bg-[#0d0d0d] border border-white/[0.06] p-5 flex flex-col gap-4">
      <div className="flex items-start justify-between">
        <div
          className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0"
          style={{ background: `${color}15`, border: `1px solid ${color}25` }}
        >
          <Icon className="h-4 w-4" style={{ color }} />
        </div>
        <ArrowUpRight className="h-3.5 w-3.5 text-white/10" />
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

function formatAction(action: string) {
  return action.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase())
}

function timeAgo(dateStr: string) {
  const diff = Date.now() - new Date(dateStr).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins}m ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}h ago`
  return `${Math.floor(hrs / 24)}d ago`
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-[#111] border border-white/[0.08] rounded-lg px-3 py-2 text-xs">
      <p className="text-white/50 mb-1">{label}</p>
      <p className="text-white font-semibold">{payload[0].value} users</p>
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

  return (
    <AdminLayout>
      <div className="p-8 max-w-[1200px]">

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
          <div className="space-y-6">
            {/* Stat Cards */}
            <div className="grid grid-cols-2 xl:grid-cols-4 gap-3">
              <StatCard title="Total Users"     value={stats?.totalUsers ?? 0}           sub="Registered accounts"      icon={Users}     color="#2dd4a0" />
              <StatCard title="Active Subs"     value={stats?.activeSubscriptions ?? 0}  sub="Current subscriptions"    icon={TrendingUp} color="#3b82f6" />
              <StatCard title="Active Partners" value={stats?.activePartners ?? 0}       sub="Partnership accounts"     icon={Handshake} color="#f59e0b" />
              <StatCard title="Unused Keys"     value={stats?.unusedKeys ?? 0}           sub="Available keys"           icon={Key}       color="#8b5cf6" />
            </div>

            {/* Charts Row */}
            <div className="grid grid-cols-1 xl:grid-cols-5 gap-3">

              {/* Bar chart — takes 3 cols */}
              <div className="xl:col-span-3 rounded-xl bg-[#0d0d0d] border border-white/[0.06] p-5">
                <div className="flex items-center justify-between mb-5">
                  <div>
                    <div className="flex items-center gap-2">
                      <BarChart3 className="h-4 w-4 text-[#2dd4a0]" />
                      <h3 className="text-[13px] font-semibold text-white">Plan Distribution</h3>
                    </div>
                    <p className="text-[11px] text-white/25 mt-1">Active subscriptions by plan type</p>
                  </div>
                </div>
                {chartData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={200}>
                    <BarChart data={chartData} barSize={32} barGap={4}>
                      <XAxis dataKey="name" tick={{ fill: 'rgba(255,255,255,0.25)', fontSize: 11 }} axisLine={false} tickLine={false} />
                      <YAxis tick={{ fill: 'rgba(255,255,255,0.25)', fontSize: 11 }} axisLine={false} tickLine={false} width={28} />
                      <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.03)' }} />
                      <Bar dataKey="users" radius={[4, 4, 0, 0]}>
                        {chartData.map((_, i) => (
                          <Cell key={i} fill={ACCENT_COLORS[i % ACCENT_COLORS.length]} opacity={0.85} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-[200px] flex flex-col items-center justify-center gap-2">
                    <BarChart3 className="h-8 w-8 text-white/5" />
                    <p className="text-[12px] text-white/20">No subscription data yet</p>
                  </div>
                )}
              </div>

              {/* Activity — takes 2 cols */}
              <div className="xl:col-span-2 rounded-xl bg-[#0d0d0d] border border-white/[0.06] p-5 flex flex-col">
                <div className="flex items-center gap-2 mb-4">
                  <Activity className="h-4 w-4 text-[#3b82f6]" />
                  <h3 className="text-[13px] font-semibold text-white">Recent Activity</h3>
                </div>
                <div className="flex-1 space-y-0 overflow-y-auto max-h-[220px] pr-1">
                  {stats?.recentActivity?.length ? (
                    stats.recentActivity.slice(0, 8).map((log, i) => (
                      <div key={i} className="flex items-start gap-2.5 py-2.5 border-b border-white/[0.04] last:border-0">
                        <div className="w-1.5 h-1.5 rounded-full bg-[#2dd4a0]/60 mt-1.5 flex-shrink-0" />
                        <div className="min-w-0 flex-1">
                          <p className="text-[12px] font-medium text-white/70 truncate">{formatAction(log.action)}</p>
                          <div className="flex items-center gap-1 mt-0.5">
                            <Clock className="h-2.5 w-2.5 text-white/20" />
                            <p className="text-[10px] text-white/25">{timeAgo(log.created_at)}</p>
                          </div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="flex flex-col items-center justify-center h-full py-8 gap-2">
                      <Activity className="h-7 w-7 text-white/5" />
                      <p className="text-[12px] text-white/20">No activity yet</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  )
}
