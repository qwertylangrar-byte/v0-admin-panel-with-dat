'use client'

import { useEffect, useState, useCallback } from 'react'
import { AdminLayout } from '@/components/admin-sidebar'
import { Activity, ChevronLeft, ChevronRight, Clock } from 'lucide-react'

interface Log {
  id: number
  actor_type: string
  actor_id: number
  actor_name: string | null
  action: string
  details: Record<string, unknown>
  created_at: string
}

const ACTION_META: Record<string, { color: string; bg: string }> = {
  register:            { color: '#2dd4a0', bg: '#2dd4a015' },
  login:               { color: '#3b82f6', bg: '#3b82f615' },
  logout:              { color: '#6b7280', bg: '#6b728015' },
  activate_key:        { color: '#8b5cf6', bg: '#8b5cf615' },
  generate_keys:       { color: '#f59e0b', bg: '#f59e0b15' },
  grant_subscription:  { color: '#2dd4a0', bg: '#2dd4a015' },
  revoke_subscription: { color: '#ef4444', bg: '#ef444415' },
  grant_partnership:   { color: '#f59e0b', bg: '#f59e0b15' },
  revoke_partnership:  { color: '#ef4444', bg: '#ef444415' },
  add_balance:         { color: '#2dd4a0', bg: '#2dd4a015' },
  update_plan:         { color: '#f59e0b', bg: '#f59e0b15' },
  db_query:            { color: '#6b7280', bg: '#6b728015' },
  toggle_active:       { color: '#ef4444', bg: '#ef444415' },
}

const DEFAULT_META = { color: '#6b7280', bg: '#6b728015' }

function timeAgo(dateStr: string) {
  const diff = Date.now() - new Date(dateStr).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins}m ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}h ago`
  return new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

export default function AdminActivityPage() {
  const [logs,    setLogs]    = useState<Log[]>([])
  const [total,   setTotal]   = useState(0)
  const [page,    setPage]    = useState(1)
  const [pages,   setPages]   = useState(1)
  const [loading, setLoading] = useState(true)

  const fetchLogs = useCallback(async (p = 1) => {
    setLoading(true)
    const res  = await fetch(`/api/admin/activity?page=${p}`, { credentials: 'include' })
    if (res.status === 401) { window.location.href = '/admin/login'; return }
    const data = await res.json()
    setLogs(data.logs ?? [])
    setTotal(data.total ?? 0)
    setPage(data.page ?? 1)
    setPages(data.pages ?? 1)
    setLoading(false)
  }, [])

  useEffect(() => { fetchLogs() }, [fetchLogs])

  return (
    <AdminLayout>
      <div className="p-8 max-w-[1100px]">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-xl font-bold text-white tracking-tight">Activity Log</h1>
            <p className="text-[13px] text-white/30 mt-0.5">{total.toLocaleString('en-US')} total events recorded</p>
          </div>
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/[0.04] border border-white/[0.06]">
            <Activity className="h-3.5 w-3.5 text-white/30" />
            <span className="text-[12px] text-white/35 font-medium">{total} events</span>
          </div>
        </div>

        <div className="rounded-xl bg-[#0d0d0d] border border-white/[0.06] overflow-hidden">
          {/* Column headers */}
          <div className="grid grid-cols-[160px_1fr_1.4fr_2fr] gap-4 px-4 py-2.5 border-b border-white/[0.05]">
            {['Time', 'Actor', 'Action', 'Details'].map((h, i) => (
              <p key={i} className="text-[10px] font-semibold text-white/20 uppercase tracking-wider">{h}</p>
            ))}
          </div>

          <div className="divide-y divide-white/[0.03]">
            {loading ? (
              <div className="flex justify-center py-16">
                <div className="h-5 w-5 border-2 border-white/10 border-t-[#2dd4a0] rounded-full animate-spin" />
              </div>
            ) : logs.length === 0 ? (
              <div className="flex flex-col items-center py-16 gap-2">
                <Activity className="h-8 w-8 text-white/5" />
                <p className="text-[13px] text-white/20">No activity yet</p>
              </div>
            ) : logs.map(log => {
              const meta = ACTION_META[log.action] ?? DEFAULT_META
              const details = JSON.stringify(log.details)
              return (
                <div key={log.id} className="grid grid-cols-[160px_1fr_1.4fr_2fr] gap-4 px-4 py-3 hover:bg-white/[0.02] transition-colors items-start">
                  {/* Time */}
                  <div className="flex items-center gap-1.5">
                    <Clock className="h-3 w-3 text-white/15 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="text-[11px] text-white/35">{timeAgo(log.created_at)}</p>
                      <p className="text-[10px] text-white/15 mt-0.5">
                        {new Date(log.created_at).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>
                  </div>

                  {/* Actor */}
                  <div>
                    <p className="text-[12px] font-medium text-white/60 truncate">{log.actor_name ?? `#${log.actor_id}`}</p>
                    <p className="text-[10px] text-white/20 capitalize mt-0.5">{log.actor_type}</p>
                  </div>

                  {/* Action badge */}
                  <div>
                    <span
                      className="inline-block text-[11px] font-semibold px-2 py-0.5 rounded-md"
                      style={{ color: meta.color, background: meta.bg }}
                    >
                      {log.action.replace(/_/g, ' ')}
                    </span>
                  </div>

                  {/* Details */}
                  <div>
                    <code className="text-[10px] text-white/20 font-mono leading-relaxed">
                      {details.length > 100 ? details.substring(0, 100) + '…' : details}
                    </code>
                  </div>
                </div>
              )
            })}
          </div>

          {pages > 1 && (
            <div className="flex items-center justify-between px-4 py-3 border-t border-white/[0.05]">
              <span className="text-[11px] text-white/25">Page {page} of {pages}</span>
              <div className="flex gap-1.5">
                <button
                  onClick={() => { const p = page - 1; setPage(p); fetchLogs(p) }}
                  disabled={page <= 1}
                  className="flex items-center justify-center w-7 h-7 rounded-lg bg-white/[0.04] border border-white/[0.06] text-white/30 hover:text-white/70 disabled:opacity-25 transition-all"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                </button>
                <button
                  onClick={() => { const p = page + 1; setPage(p); fetchLogs(p) }}
                  disabled={page >= pages}
                  className="flex items-center justify-center w-7 h-7 rounded-lg bg-white/[0.04] border border-white/[0.06] text-white/30 hover:text-white/70 disabled:opacity-25 transition-all"
                >
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  )
}
