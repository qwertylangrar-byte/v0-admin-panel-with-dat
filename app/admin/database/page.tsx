'use client'

import { useEffect, useState, useCallback } from 'react'
import { AdminLayout } from '@/components/admin-sidebar'
import {
  Database, Users, Key, CreditCard, Tag, Megaphone,
  Activity, RefreshCw, ChevronDown, ChevronRight,
  Table2, Hash, Clock, Shield, Search
} from 'lucide-react'

/* ── Types ────────────────────────────────────────────────── */
interface TableInfo {
  name: string
  icon: React.ElementType
  color: string
  description: string
}

const TABLE_META: TableInfo[] = [
  { name: 'users',          icon: Users,      color: '#2dd4a0', description: 'All registered users' },
  { name: 'sessions',       icon: Shield,     color: '#60a5fa', description: 'Active login sessions' },
  { name: 'activation_keys',icon: Key,        color: '#f59e0b', description: 'License keys' },
  { name: 'plan_prices',    icon: CreditCard, color: '#a78bfa', description: 'Subscription plans & prices' },
  { name: 'promo_codes',    icon: Tag,        color: '#f472b6', description: 'Promo codes' },
  { name: 'announcements',  icon: Megaphone,  color: '#38bdf8', description: 'User notifications' },
  { name: 'activity_log',   icon: Activity,   color: '#fb923c', description: 'Admin activity log' },
]

/* ── Quick Actions ────────────────────────────────────────── */
const QUICK_ACTIONS = [
  { label: 'Last 10 users',              query: 'SELECT id, username, email, created_at FROM users ORDER BY created_at DESC LIMIT 10',        icon: Users,    color: '#2dd4a0' },
  { label: 'Active sessions',            query: 'SELECT s.id, u.username, s.created_at FROM sessions s JOIN users u ON u.id = s.user_id ORDER BY s.created_at DESC LIMIT 20', icon: Shield, color: '#60a5fa' },
  { label: 'Unused keys',                query: "SELECT id, key, plan_id, created_at FROM activation_keys WHERE used_by IS NULL ORDER BY created_at DESC LIMIT 20", icon: Key, color: '#f59e0b' },
  { label: 'Used keys',                  query: "SELECT ak.id, ak.key, ak.plan_id, u.username AS used_by, ak.used_at FROM activation_keys ak JOIN users u ON u.id = ak.used_by WHERE ak.used_by IS NOT NULL ORDER BY ak.used_at DESC LIMIT 20", icon: Key, color: '#f97316' },
  { label: 'Active promo codes',         query: "SELECT code, discount_percent, max_uses, times_used, expires_at FROM promo_codes WHERE is_active = true",  icon: Tag, color: '#f472b6' },
  { label: 'Recent activity',            query: 'SELECT actor_type, action, details, created_at FROM activity_log ORDER BY created_at DESC LIMIT 20',  icon: Activity, color: '#fb923c' },
  { label: 'All plans & prices',         query: 'SELECT plan_id, name, price, is_active FROM plan_prices ORDER BY price',                     icon: CreditCard, color: '#a78bfa' },
  { label: 'Active announcements',       query: "SELECT id, title, type, is_active, created_at FROM announcements WHERE is_active = true",    icon: Megaphone, color: '#38bdf8' },
]

export default function AdminDatabasePage() {
  const [tables, setTables] = useState<string[]>([])
  const [result, setResult] = useState<{ rows: Record<string, unknown>[]; count: number } | null>(null)
  const [error, setError] = useState('')
  const [running, setRunning] = useState(false)
  const [activeQuery, setActiveQuery] = useState('')
  const [activeLabel, setActiveLabel] = useState('')
  const [expandedTable, setExpandedTable] = useState<string | null>(null)
  const [tableData, setTableData] = useState<Record<string, unknown>[] | null>(null)
  const [searchTerm, setSearchTerm] = useState('')

  useEffect(() => {
    fetch('/api/admin/database', { credentials: 'include' })
      .then(r => {
        if (r.status === 401) { window.location.href = '/admin/login'; return null }
        return r.json()
      })
      .then(data => { if (data?.tables) setTables(data.tables) })
      .catch(() => {})
  }, [])

  const runQuery = useCallback(async (query: string, label: string) => {
    setRunning(true)
    setError('')
    setResult(null)
    setActiveQuery(query)
    setActiveLabel(label)
    setExpandedTable(null)
    setTableData(null)
    try {
      const res = await fetch('/api/admin/database', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query }),
        credentials: 'include',
      })
      const data = await res.json()
      if (!res.ok) setError(data.error ?? 'Query failed')
      else setResult(data)
    } catch {
      setError('Network error')
    } finally {
      setRunning(false)
    }
  }, [])

  const browseTable = useCallback(async (tableName: string) => {
    if (expandedTable === tableName) { setExpandedTable(null); setTableData(null); return }
    setExpandedTable(tableName)
    setTableData(null)
    try {
      const res = await fetch('/api/admin/database', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: `SELECT * FROM ${tableName} ORDER BY id DESC LIMIT 50` }),
        credentials: 'include',
      })
      const data = await res.json()
      if (res.ok) setTableData(data.rows)
    } catch { /* ignore */ }
  }, [expandedTable])

  const columns = result?.rows?.[0] ? Object.keys(result.rows[0]) : []
  const tableCols = tableData?.[0] ? Object.keys(tableData[0]) : []

  const filteredRows = result?.rows?.filter(row =>
    !searchTerm || Object.values(row).some(v => String(v).toLowerCase().includes(searchTerm.toLowerCase()))
  ) ?? []

  return (
    <AdminLayout>
      <div className="p-4 sm:p-8 max-w-7xl space-y-6">

        {/* Header */}
        <div>
          <h1 className="text-2xl font-black text-white flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: 'rgba(45,212,160,0.1)' }}>
              <Database className="h-4.5 w-4.5" style={{ color: '#2dd4a0' }} />
            </div>
            Database Explorer
          </h1>
          <p className="text-sm text-[#555] mt-1 ml-12">Browse your data with one click. No SQL required.</p>
        </div>

        {/* Quick Actions */}
        <div>
          <h2 className="text-xs font-semibold text-[#555] uppercase tracking-wider mb-3">Quick Actions</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {QUICK_ACTIONS.map(a => {
              const Icon = a.icon
              const isActive = activeQuery === a.query
              return (
                <button
                  key={a.label}
                  onClick={() => runQuery(a.query, a.label)}
                  disabled={running}
                  className="flex items-center gap-2.5 px-3.5 py-3 rounded-xl border text-left transition-all disabled:opacity-50"
                  style={{
                    background: isActive ? 'rgba(255,255,255,0.04)' : 'rgba(255,255,255,0.015)',
                    borderColor: isActive ? `${a.color}33` : 'rgba(255,255,255,0.06)',
                  }}
                >
                  <div className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0" style={{ background: `${a.color}15` }}>
                    <Icon className="h-3.5 w-3.5" style={{ color: a.color }} />
                  </div>
                  <span className="text-xs font-medium text-[#aaa]">{a.label}</span>
                </button>
              )
            })}
          </div>
        </div>

        {/* Tables Browser */}
        <div>
          <h2 className="text-xs font-semibold text-[#555] uppercase tracking-wider mb-3">Tables</h2>
          <div className="space-y-1.5">
            {TABLE_META.filter(t => tables.includes(t.name)).map(t => {
              const Icon = t.icon
              const isOpen = expandedTable === t.name
              return (
                <div key={t.name}>
                  <button
                    onClick={() => browseTable(t.name)}
                    className="w-full flex items-center gap-3 px-4 py-3 rounded-xl border transition-all"
                    style={{
                      background: isOpen ? 'rgba(255,255,255,0.04)' : 'rgba(255,255,255,0.015)',
                      borderColor: isOpen ? `${t.color}33` : 'rgba(255,255,255,0.06)',
                    }}
                  >
                    <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0" style={{ background: `${t.color}15` }}>
                      <Icon className="h-4 w-4" style={{ color: t.color }} />
                    </div>
                    <div className="flex-1 text-left">
                      <span className="text-sm font-semibold text-white font-mono">{t.name}</span>
                      <p className="text-xs text-[#555]">{t.description}</p>
                    </div>
                    {isOpen ? <ChevronDown className="h-4 w-4 text-[#555]" /> : <ChevronRight className="h-4 w-4 text-[#555]" />}
                  </button>
                  {isOpen && (
                    <div className="ml-4 mt-1 rounded-xl border border-[rgba(255,255,255,0.06)] bg-[rgba(255,255,255,0.015)] overflow-hidden">
                      {!tableData ? (
                        <div className="flex items-center justify-center py-8">
                          <RefreshCw className="h-4 w-4 text-[#555] animate-spin" />
                        </div>
                      ) : tableData.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-8 text-[#555]">
                          <Table2 className="h-6 w-6 mb-2" />
                          <span className="text-sm">Table is empty</span>
                        </div>
                      ) : (
                        <div className="overflow-x-auto max-h-[300px] overflow-y-auto">
                          <table className="w-full text-xs">
                            <thead className="sticky top-0 bg-[#111]">
                              <tr className="border-b border-[rgba(255,255,255,0.06)]">
                                {tableCols.map(col => (
                                  <th key={col} className="text-left px-3 py-2.5 font-medium text-[#555] whitespace-nowrap">{col}</th>
                                ))}
                              </tr>
                            </thead>
                            <tbody>
                              {tableData.map((row, i) => (
                                <tr key={i} className="border-b border-[rgba(255,255,255,0.03)] hover:bg-white/[0.015]">
                                  {tableCols.map(col => (
                                    <td key={col} className="px-3 py-2 text-[#ccc] font-mono whitespace-nowrap max-w-[200px] truncate">
                                      {row[col] === null ? <span className="text-[#333] italic">null</span> : String(row[col])}
                                    </td>
                                  ))}
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )
            })}

            {/* Show tables not in TABLE_META */}
            {tables.filter(t => !TABLE_META.some(m => m.name === t)).map(t => (
              <button
                key={t}
                onClick={() => browseTable(t)}
                className="w-full flex items-center gap-3 px-4 py-3 rounded-xl border transition-all"
                style={{ background: 'rgba(255,255,255,0.015)', borderColor: 'rgba(255,255,255,0.06)' }}
              >
                <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 bg-white/5">
                  <Table2 className="h-4 w-4 text-[#555]" />
                </div>
                <span className="text-sm font-semibold text-white font-mono">{t}</span>
                <ChevronRight className="h-4 w-4 text-[#555] ml-auto" />
              </button>
            ))}
          </div>
        </div>

        {/* Results Panel */}
        {(result || error) && (
          <div>
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-xs font-semibold text-[#555] uppercase tracking-wider flex items-center gap-2">
                <Hash className="h-3 w-3" />
                Results {activeLabel && <span className="text-[#2dd4a0] normal-case font-normal">{'/'} {activeLabel}</span>}
              </h2>
              {result && result.rows.length > 5 && (
                <div className="relative">
                  <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3 w-3 text-[#555]" />
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={e => setSearchTerm(e.target.value)}
                    placeholder="Filter results..."
                    className="pl-7 pr-3 py-1.5 rounded-lg border border-[rgba(255,255,255,0.06)] bg-[rgba(255,255,255,0.02)] text-xs text-white placeholder:text-[#333] focus:outline-none focus:border-[#2dd4a044]"
                  />
                </div>
              )}
            </div>

            {error && (
              <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
                {error}
              </div>
            )}

            {result && (
              <div className="rounded-xl border border-[rgba(255,255,255,0.06)] bg-[rgba(255,255,255,0.015)] overflow-hidden">
                <div className="px-4 py-3 border-b border-[rgba(255,255,255,0.06)] flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-white">{filteredRows.length} rows</span>
                    {searchTerm && <span className="text-xs text-[#555]">(filtered from {result.count})</span>}
                  </div>
                  <div className="flex items-center gap-1.5 text-xs text-[#555]">
                    <Clock className="h-3 w-3" />
                    Just now
                  </div>
                </div>
                {filteredRows.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-12 text-[#555]">
                    <Search className="h-6 w-6 mb-2" />
                    <span className="text-sm">No matching rows</span>
                  </div>
                ) : (
                  <div className="overflow-x-auto max-h-[400px] overflow-y-auto">
                    <table className="w-full text-xs">
                      <thead className="sticky top-0 bg-[#0d0d0d]">
                        <tr className="border-b border-[rgba(255,255,255,0.06)]">
                          {columns.map(col => (
                            <th key={col} className="text-left px-4 py-2.5 font-semibold text-[#555] whitespace-nowrap">{col}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {filteredRows.map((row, i) => (
                          <tr key={i} className="border-b border-[rgba(255,255,255,0.03)] hover:bg-white/[0.02]">
                            {columns.map(col => (
                              <td key={col} className="px-4 py-2.5 text-[#ccc] font-mono whitespace-nowrap max-w-[250px] truncate">
                                {row[col] === null ? <span className="text-[#333] italic">null</span> : String(row[col])}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Loading overlay */}
        {running && (
          <div className="fixed inset-0 bg-black/30 backdrop-blur-sm z-50 flex items-center justify-center">
            <div className="flex items-center gap-3 px-5 py-3 rounded-2xl bg-[#111] border border-[rgba(255,255,255,0.06)]">
              <RefreshCw className="h-4 w-4 text-[#2dd4a0] animate-spin" />
              <span className="text-sm text-white">Running query...</span>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  )
}
