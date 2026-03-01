'use client'

import { useEffect, useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { AdminLayout } from '@/components/admin-sidebar'
import { Activity, ChevronLeft, ChevronRight } from 'lucide-react'

interface Log {
  id: number
  actor_type: string
  actor_id: number
  actor_name: string | null
  action: string
  details: Record<string, unknown>
  created_at: string
}

const ACTION_COLORS: Record<string, string> = {
  register: 'oklch(0.72 0.18 158)',
  login: 'oklch(0.65 0.2 200)',
  logout: 'oklch(0.60 0.05 240)',
  activate_key: 'oklch(0.75 0.2 280)',
  generate_keys: 'oklch(0.75 0.18 78)',
  grant_subscription: 'oklch(0.72 0.18 158)',
  revoke_subscription: '#ef4444',
  grant_partnership: 'oklch(0.75 0.2 280)',
  revoke_partnership: '#ef4444',
  add_balance: 'oklch(0.75 0.18 78)',
  update_plan: 'oklch(0.75 0.18 78)',
  db_query: 'oklch(0.60 0.05 240)',
  toggle_active: '#ef4444',
}

export default function AdminActivityPage() {
  const router = useRouter()
  const [logs, setLogs] = useState<Log[]>([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [pages, setPages] = useState(1)
  const [loading, setLoading] = useState(true)

  const fetchLogs = useCallback(async (p = 1) => {
    setLoading(true)
    const res = await fetch(`/api/admin/activity?page=${p}`, { credentials: 'same-origin' })
    if (res.status === 401) { window.location.href = '/admin/login'; return }
    const data = await res.json()
    setLogs(data.logs ?? [])
    setTotal(data.total ?? 0)
    setPage(data.page ?? 1)
    setPages(data.pages ?? 1)
    setLoading(false)
  }, [router])

  useEffect(() => { fetchLogs() }, [fetchLogs])

  return (
    <AdminLayout>
      <div className="p-8">
        <div className="mb-6">
          <h1 className="text-2xl font-black text-white">Activity Log</h1>
          <p className="text-sm text-[#555] mt-1">{total} total events</p>
        </div>

        <div className="rounded-xl border border-[#1e1e1e] bg-[#111] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[#1e1e1e]">
                  <th className="text-left px-4 py-3 text-xs font-medium text-[#555]">Time</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-[#555]">Actor</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-[#555]">Action</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-[#555]">Details</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan={4} className="text-center py-12"><div className="flex justify-center"><div className="h-5 w-5 border-2 border-[#333] border-t-[oklch(0.55_0.2_280)] rounded-full animate-spin" /></div></td></tr>
                ) : logs.length === 0 ? (
                  <tr><td colSpan={4} className="text-center py-12 text-[#444]">No activity yet</td></tr>
                ) : logs.map(log => (
                  <tr key={log.id} className="border-b border-[#161616] hover:bg-white/[0.02] transition-colors">
                    <td className="px-4 py-3 text-xs text-[#444] whitespace-nowrap">
                      {new Date(log.created_at).toLocaleString()}
                    </td>
                    <td className="px-4 py-3">
                      <div>
                        <p className="text-xs font-medium text-white">{log.actor_name ?? `#${log.actor_id}`}</p>
                        <p className="text-[10px] text-[#444] capitalize">{log.actor_type}</p>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className="text-xs font-medium px-2 py-0.5 rounded-full"
                        style={{
                          color: ACTION_COLORS[log.action] ?? '#888',
                          background: `${ACTION_COLORS[log.action] ?? '#888'}18`,
                          border: `1px solid ${ACTION_COLORS[log.action] ?? '#888'}30`,
                        }}
                      >
                        {log.action.replace(/_/g, ' ')}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <code className="text-[11px] text-[#555] font-mono">
                        {JSON.stringify(log.details).substring(0, 80)}
                        {JSON.stringify(log.details).length > 80 ? '…' : ''}
                      </code>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {pages > 1 && (
            <div className="flex items-center justify-between px-4 py-3 border-t border-[#1e1e1e]">
              <span className="text-xs text-[#444]">Page {page} of {pages}</span>
              <div className="flex gap-2">
                <button onClick={() => { const p = page - 1; setPage(p); fetchLogs(p) }} disabled={page <= 1} className="p-1.5 rounded bg-[#1a1a1a] border border-[#2a2a2a] text-[#555] hover:text-white disabled:opacity-30 transition-colors"><ChevronLeft className="h-4 w-4" /></button>
                <button onClick={() => { const p = page + 1; setPage(p); fetchLogs(p) }} disabled={page >= pages} className="p-1.5 rounded bg-[#1a1a1a] border border-[#2a2a2a] text-[#555] hover:text-white disabled:opacity-30 transition-colors"><ChevronRight className="h-4 w-4" /></button>
              </div>
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  )
}
