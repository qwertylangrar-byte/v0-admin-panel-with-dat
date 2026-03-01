'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { AdminLayout } from '@/components/admin-sidebar'
import { Database, Play, AlertTriangle } from 'lucide-react'

interface QueryResult {
  rows: Record<string, unknown>[]
  count: number
}

export default function AdminDatabasePage() {
  const router = useRouter()
  const [tables, setTables] = useState<string[]>([])
  const [query, setQuery] = useState('SELECT * FROM users LIMIT 20')
  const [result, setResult] = useState<QueryResult | null>(null)
  const [error, setError] = useState('')
  const [running, setRunning] = useState(false)

  useEffect(() => {
    fetch('/api/admin/database', { credentials: 'same-origin' })
      .then(r => {
        if (r.status === 401) { window.location.href = '/admin/login'; return null }
        return r.json()
      })
      .then(data => { if (data?.tables) setTables(data.tables) })
      .catch(console.error)
  }, [router])

  const runQuery = async () => {
    if (!query.trim()) return
    setRunning(true)
    setError('')
    setResult(null)
    try {
      const res = await fetch('/api/admin/database', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query }),
        credentials: 'same-origin',
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error ?? 'Query failed')
      } else {
        setResult(data)
      }
    } catch {
      setError('Network error')
    } finally {
      setRunning(false)
    }
  }

  const columns = result?.rows?.[0] ? Object.keys(result.rows[0]) : []

  return (
    <AdminLayout>
      <div className="p-8 max-w-6xl">
        <div className="mb-6">
          <h1 className="text-2xl font-black text-white">Database</h1>
          <p className="text-sm text-[#555] mt-1">Read-only SQL viewer. SELECT queries only.</p>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-4 gap-6">
          {/* Tables list */}
          <div className="rounded-xl border border-[#1e1e1e] bg-[#111] p-4">
            <div className="flex items-center gap-2 mb-3">
              <Database className="h-4 w-4 text-[oklch(0.75_0.2_280)]" />
              <h3 className="text-sm font-semibold text-white">Tables</h3>
            </div>
            <div className="space-y-1">
              {tables.map(t => (
                <button
                  key={t}
                  onClick={() => setQuery(`SELECT * FROM ${t} LIMIT 50`)}
                  className="w-full text-left px-3 py-2 rounded-lg text-xs font-mono text-[#aaa] hover:bg-white/5 hover:text-white transition-colors"
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          {/* Query area */}
          <div className="xl:col-span-3 space-y-4">
            <div className="rounded-xl border border-[#1e1e1e] bg-[#111] overflow-hidden">
              <div className="flex items-center justify-between px-4 py-3 border-b border-[#1e1e1e]">
                <span className="text-sm font-medium text-white">SQL Query</span>
                <div className="flex items-center gap-2 text-xs text-[#444]">
                  <AlertTriangle className="h-3.5 w-3.5 text-yellow-500/50" />
                  SELECT only
                </div>
              </div>
              <textarea
                value={query}
                onChange={e => setQuery(e.target.value)}
                rows={5}
                className="w-full bg-transparent text-sm text-white font-mono px-4 py-3 resize-none focus:outline-none placeholder:text-[#333]"
                placeholder="SELECT * FROM users LIMIT 10"
                onKeyDown={e => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) runQuery() }}
              />
              <div className="px-4 py-3 border-t border-[#1e1e1e] flex justify-between items-center">
                <span className="text-xs text-[#333]">Cmd+Enter to run</span>
                <button
                  onClick={runQuery}
                  disabled={running}
                  className="flex items-center gap-2 px-4 h-8 rounded-lg text-sm font-medium text-white disabled:opacity-50"
                  style={{ background: 'linear-gradient(135deg, oklch(0.55 0.2 280) 0%, oklch(0.45 0.22 290) 100%)' }}
                >
                  {running ? <div className="h-3.5 w-3.5 border border-white/30 border-t-white rounded-full animate-spin" /> : <Play className="h-3.5 w-3.5" />}
                  Run Query
                </button>
              </div>
            </div>

            {error && (
              <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm font-mono">
                {error}
              </div>
            )}

            {result && (
              <div className="rounded-xl border border-[#1e1e1e] bg-[#111] overflow-hidden">
                <div className="px-4 py-3 border-b border-[#1e1e1e]">
                  <span className="text-sm font-medium text-white">{result.count} rows returned</span>
                </div>
                <div className="overflow-x-auto max-h-[400px] overflow-y-auto">
                  <table className="w-full text-xs">
                    <thead className="sticky top-0 bg-[#111]">
                      <tr className="border-b border-[#1e1e1e]">
                        {columns.map(col => (
                          <th key={col} className="text-left px-4 py-2.5 font-medium text-[#555] whitespace-nowrap">{col}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {result.rows.map((row, i) => (
                        <tr key={i} className="border-b border-[#161616] hover:bg-white/[0.015]">
                          {columns.map(col => (
                            <td key={col} className="px-4 py-2.5 text-[#ccc] font-mono whitespace-nowrap max-w-xs truncate">
                              {row[col] === null ? <span className="text-[#333]">NULL</span> : String(row[col])}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </AdminLayout>
  )
}
