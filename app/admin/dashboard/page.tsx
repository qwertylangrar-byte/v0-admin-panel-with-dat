'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { AdminLayout } from '@/components/admin-sidebar'
import { Users, Key, Activity, Handshake, TrendingUp, BarChart3 } from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts'

interface Stats {
  totalUsers: number
  activeSubscriptions: number
  activePartners: number
  unusedKeys: number
  recentActivity: { action: string; details: Record<string, unknown>; created_at: string }[]
  revenueByPlan: { name: string; price: number; user_count: number; category: string }[]
}

function StatCard({
  title,
  value,
  sub,
  icon: Icon,
  accent,
}: {
  title: string
  value: string | number
  sub?: string
  icon: React.ElementType
  accent: string
}) {
  return (
    <div className="rounded-xl border border-[#1e1e1e] bg-[#111] p-5 flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-[#555]">{title}</span>
        <Icon className="h-4 w-4" style={{ color: accent }} />
      </div>
      <div>
        <p className="text-3xl font-black text-white tabular-nums">{value}</p>
        {sub && <p className="text-xs text-[#444] mt-1">{sub}</p>}
      </div>
    </div>
  )
}

export default function AdminDashboardPage() {
  const router = useRouter()
  const [stats, setStats] = useState<Stats | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/admin/stats', { credentials: 'same-origin' })
      .then(async r => {
        console.log('[v0] Admin stats response status:', r.status)
        if (r.status === 401) {
          console.log('[v0] Admin not authenticated, redirecting to login')
          window.location.href = '/admin/login'
          return null
        }
        return r.json()
      })
      .then(data => {
        if (data) {
          console.log('[v0] Admin stats loaded:', data)
          setStats(data)
        }
      })
      .catch(err => console.error('[v0] Admin stats error:', err))
      .finally(() => setLoading(false))
  }, [router])

  const chartData = stats?.revenueByPlan?.map(p => ({
    name: p.name,
    users: Number(p.user_count),
  })) ?? []

  const COLORS = ['oklch(0.75 0.2 280)', 'oklch(0.65 0.2 200)', 'oklch(0.72 0.18 158)', 'oklch(0.75 0.18 78)', 'oklch(0.70 0.2 30)']

  return (
    <AdminLayout>
      <div className="p-8">
        <div className="mb-8">
          <h1 className="text-2xl font-black text-white">Dashboard</h1>
          <p className="text-sm text-[#555] mt-1">Welcome back, Admin</p>
        </div>

        {loading ? (
          <div className="flex items-center justify-center h-64">
            <div className="h-8 w-8 border-2 border-[#333] border-t-[oklch(0.55_0.2_280)] rounded-full animate-spin" />
          </div>
        ) : (
          <>
            {/* Stat cards */}
            <div className="grid grid-cols-2 xl:grid-cols-4 gap-4 mb-8">
              <StatCard title="Total Users" value={stats?.totalUsers ?? 0} sub="Registered accounts" icon={Users} accent="oklch(0.75 0.2 280)" />
              <StatCard title="Active Subs" value={stats?.activeSubscriptions ?? 0} sub="Current subscriptions" icon={TrendingUp} accent="oklch(0.72 0.18 158)" />
              <StatCard title="Active Partners" value={stats?.activePartners ?? 0} sub="Partnership accounts" icon={Handshake} accent="oklch(0.75 0.18 78)" />
              <StatCard title="Unused Keys" value={stats?.unusedKeys ?? 0} sub="Available activation keys" icon={Key} accent="oklch(0.65 0.2 200)" />
            </div>

            {/* Charts */}
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 mb-8">
              {/* Plan distribution */}
              <div className="rounded-xl border border-[#1e1e1e] bg-[#111] p-5">
                <div className="flex items-center gap-2 mb-4">
                  <BarChart3 className="h-4 w-4 text-[oklch(0.75_0.2_280)]" />
                  <h3 className="text-sm font-semibold text-white">Plan Distribution</h3>
                </div>
                <p className="text-xs text-[#444] mb-4">Active subscriptions by plan</p>
                {chartData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={200}>
                    <BarChart data={chartData} barSize={28}>
                      <XAxis dataKey="name" tick={{ fill: '#555', fontSize: 11 }} axisLine={false} tickLine={false} />
                      <YAxis tick={{ fill: '#555', fontSize: 11 }} axisLine={false} tickLine={false} />
                      <Tooltip
                        contentStyle={{ background: '#1a1a1a', border: '1px solid #2a2a2a', borderRadius: 8, color: '#fff' }}
                        labelStyle={{ color: '#aaa' }}
                      />
                      <Bar dataKey="users" radius={[4, 4, 0, 0]}>
                        {chartData.map((_, i) => (
                          <Cell key={i} fill={COLORS[i % COLORS.length]} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-[200px] flex items-center justify-center text-sm text-[#333]">No data yet</div>
                )}
              </div>

              {/* Recent activity */}
              <div className="rounded-xl border border-[#1e1e1e] bg-[#111] p-5">
                <div className="flex items-center gap-2 mb-4">
                  <Activity className="h-4 w-4 text-[oklch(0.72_0.18_158)]" />
                  <h3 className="text-sm font-semibold text-white">Recent Activity</h3>
                </div>
                <div className="space-y-2 max-h-[220px] overflow-y-auto">
                  {stats?.recentActivity?.length ? (
                    stats.recentActivity.map((log, i) => (
                      <div key={i} className="flex items-center justify-between py-2 border-b border-[#1a1a1a] last:border-0">
                        <div>
                          <p className="text-xs font-medium text-[#ccc]">{log.action.replace(/_/g, ' ')}</p>
                          <p className="text-[10px] text-[#444] mt-0.5">
                            {new Date(log.created_at).toLocaleString()}
                          </p>
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="text-sm text-[#333] text-center py-8">No activity yet</p>
                  )}
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </AdminLayout>
  )
}
