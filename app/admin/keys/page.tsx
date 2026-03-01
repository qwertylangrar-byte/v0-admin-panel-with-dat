'use client'

import { useEffect, useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { AdminLayout } from '@/components/admin-sidebar'
import { Key, Copy, Check, ChevronLeft, ChevronRight, Plus } from 'lucide-react'
import { Input } from '@/components/ui/input'

interface KeyRow {
  id: number
  key: string
  type: string
  plan: string | null
  duration_days: number | null
  balance_amount: number | null
  is_used: boolean
  used_at: string | null
  used_by_username: string | null
  created_at: string
}

export default function AdminKeysPage() {
  const router = useRouter()
  const [keys, setKeys] = useState<KeyRow[]>([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [pages, setPages] = useState(1)
  const [loading, setLoading] = useState(true)
  const [generating, setGenerating] = useState(false)
  const [generatedKeys, setGeneratedKeys] = useState<string[]>([])
  const [copiedKey, setCopiedKey] = useState<string | null>(null)

  // Form
  const [keyType, setKeyType] = useState('subscription')
  const [plan, setPlan] = useState('basic')
  const [days, setDays] = useState('30')
  const [balanceAmt, setBalanceAmt] = useState('100')
  const [quantity, setQuantity] = useState('1')

  const fetchKeys = useCallback(async (p = 1) => {
    setLoading(true)
    const res = await fetch(`/api/admin/keys?page=${p}`, { credentials: 'same-origin' })
    if (res.status === 401) { window.location.href = '/admin/login'; return }
    const data = await res.json()
    setKeys(data.keys ?? [])
    setTotal(data.total ?? 0)
    setPage(data.page ?? 1)
    setPages(data.pages ?? 1)
    setLoading(false)
  }, [router])

  useEffect(() => { fetchKeys() }, [fetchKeys])

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault()
    setGenerating(true)
    setGeneratedKeys([])
    try {
      const res = await fetch('/api/admin/keys', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({
          type: keyType,
          plan: keyType !== 'balance' ? plan : null,
          duration_days: keyType !== 'balance' ? parseInt(days) : null,
          balance_amount: keyType === 'balance' ? parseFloat(balanceAmt) : null,
          quantity: parseInt(quantity),
        }),
      })
      const data = await res.json()
      if (res.ok) {
        setGeneratedKeys(data.keys ?? [])
        fetchKeys()
      }
    } finally {
      setGenerating(false)
    }
  }

  const copyKey = (key: string) => {
    navigator.clipboard.writeText(key)
    setCopiedKey(key)
    setTimeout(() => setCopiedKey(null), 2000)
  }

  const copyAll = () => {
    navigator.clipboard.writeText(generatedKeys.join('\n'))
    setCopiedKey('all')
    setTimeout(() => setCopiedKey(null), 2000)
  }

  return (
    <AdminLayout>
      <div className="p-8">
        <div className="mb-6">
          <h1 className="text-2xl font-black text-white">Activation Keys</h1>
          <p className="text-sm text-[#555] mt-1">{total} total keys</p>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 mb-8">
          {/* Generate form */}
          <div className="xl:col-span-1 rounded-xl border border-[#1e1e1e] bg-[#111] p-5">
            <div className="flex items-center gap-2 mb-4">
              <Plus className="h-4 w-4 text-[oklch(0.75_0.2_280)]" />
              <h3 className="text-sm font-semibold text-white">Generate Keys</h3>
            </div>
            <form onSubmit={handleGenerate} className="space-y-3">
              <div>
                <label className="block text-xs text-[#555] mb-1">Type</label>
                <select value={keyType} onChange={e => setKeyType(e.target.value)} className="w-full h-9 rounded-lg bg-[#1a1a1a] border border-[#2a2a2a] text-white text-sm px-3">
                  <option value="subscription">Subscription</option>
                  <option value="partnership">Partnership</option>
                  <option value="balance">Balance</option>
                </select>
              </div>
              {keyType !== 'balance' && (
                <>
                  <div>
                    <label className="block text-xs text-[#555] mb-1">Plan</label>
                    <select value={plan} onChange={e => setPlan(e.target.value)} className="w-full h-9 rounded-lg bg-[#1a1a1a] border border-[#2a2a2a] text-white text-sm px-3">
                      {keyType === 'subscription' ? (
                        <>
                          <option value="basic">Basic</option>
                          <option value="pro">Pro</option>
                          <option value="elite">Elite</option>
                        </>
                      ) : (
                        <>
                          <option value="partner">Partner</option>
                          <option value="premium_partner">Premium Partner</option>
                        </>
                      )}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs text-[#555] mb-1">Duration (days)</label>
                    <Input value={days} onChange={e => setDays(e.target.value)} type="number" min="1" className="bg-[#1a1a1a] border-[#2a2a2a] text-white h-9 text-sm" />
                  </div>
                </>
              )}
              {keyType === 'balance' && (
                <div>
                  <label className="block text-xs text-[#555] mb-1">Balance Amount ($)</label>
                  <Input value={balanceAmt} onChange={e => setBalanceAmt(e.target.value)} type="number" min="0" step="0.01" className="bg-[#1a1a1a] border-[#2a2a2a] text-white h-9 text-sm" />
                </div>
              )}
              <div>
                <label className="block text-xs text-[#555] mb-1">Quantity (max 50)</label>
                <Input value={quantity} onChange={e => setQuantity(e.target.value)} type="number" min="1" max="50" className="bg-[#1a1a1a] border-[#2a2a2a] text-white h-9 text-sm" />
              </div>
              <button type="submit" disabled={generating} className="w-full h-9 rounded-lg text-sm font-semibold text-white disabled:opacity-50 flex items-center justify-center gap-2" style={{ background: 'linear-gradient(135deg, oklch(0.55 0.2 280) 0%, oklch(0.45 0.22 290) 100%)' }}>
                {generating ? <div className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Key className="h-4 w-4" />}
                Generate
              </button>
            </form>

            {/* Generated keys output */}
            {generatedKeys.length > 0 && (
              <div className="mt-4">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-xs font-medium text-[#888]">Generated keys:</p>
                  <button onClick={copyAll} className="text-xs text-[oklch(0.75_0.2_280)] hover:underline">
                    {copiedKey === 'all' ? 'Copied!' : 'Copy all'}
                  </button>
                </div>
                <div className="space-y-1.5 max-h-48 overflow-y-auto">
                  {generatedKeys.map(k => (
                    <div key={k} className="flex items-center gap-2 bg-[#1a1a1a] rounded-lg px-3 py-2">
                      <code className="flex-1 text-xs text-[oklch(0.75_0.2_280)] font-mono">{k}</code>
                      <button onClick={() => copyKey(k)} className="text-[#555] hover:text-white transition-colors flex-shrink-0">
                        {copiedKey === k ? <Check className="h-3.5 w-3.5 text-green-400" /> : <Copy className="h-3.5 w-3.5" />}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Keys table */}
          <div className="xl:col-span-2 rounded-xl border border-[#1e1e1e] bg-[#111] overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-[#1e1e1e]">
                    <th className="text-left px-4 py-3 text-xs font-medium text-[#555]">Key</th>
                    <th className="text-left px-4 py-3 text-xs font-medium text-[#555]">Type</th>
                    <th className="text-left px-4 py-3 text-xs font-medium text-[#555]">Status</th>
                    <th className="text-left px-4 py-3 text-xs font-medium text-[#555]">Created</th>
                    <th className="px-4 py-3" />
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr><td colSpan={5} className="text-center py-10"><div className="flex justify-center"><div className="h-5 w-5 border-2 border-[#333] border-t-[oklch(0.55_0.2_280)] rounded-full animate-spin" /></div></td></tr>
                  ) : keys.map(k => (
                    <tr key={k.id} className="border-b border-[#161616] hover:bg-white/[0.02] transition-colors">
                      <td className="px-4 py-3">
                        <code className="text-xs text-[oklch(0.75_0.2_280)] font-mono">{k.key}</code>
                      </td>
                      <td className="px-4 py-3">
                        <span className="text-xs text-[#aaa] capitalize">{k.type}{k.plan ? ` / ${k.plan}` : ''}</span>
                        {k.duration_days && <p className="text-[10px] text-[#444]">{k.duration_days} days</p>}
                        {k.balance_amount && <p className="text-[10px] text-[#444]">${k.balance_amount}</p>}
                      </td>
                      <td className="px-4 py-3">
                        {k.is_used ? (
                          <div>
                            <span className="text-xs text-[#555]">Used</span>
                            {k.used_by_username && <p className="text-[10px] text-[#444]">by {k.used_by_username}</p>}
                          </div>
                        ) : (
                          <span className="text-xs text-[oklch(0.72_0.18_158)]">Active</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-xs text-[#444]">{new Date(k.created_at).toLocaleDateString()}</td>
                      <td className="px-4 py-3">
                        <button onClick={() => copyKey(k.key)} className="text-[#555] hover:text-white transition-colors">
                          {copiedKey === k.key ? <Check className="h-3.5 w-3.5 text-green-400" /> : <Copy className="h-3.5 w-3.5" />}
                        </button>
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
                  <button onClick={() => { const p = page - 1; setPage(p); fetchKeys(p) }} disabled={page <= 1} className="p-1.5 rounded bg-[#1a1a1a] border border-[#2a2a2a] text-[#555] hover:text-white disabled:opacity-30 transition-colors"><ChevronLeft className="h-4 w-4" /></button>
                  <button onClick={() => { const p = page + 1; setPage(p); fetchKeys(p) }} disabled={page >= pages} className="p-1.5 rounded bg-[#1a1a1a] border border-[#2a2a2a] text-[#555] hover:text-white disabled:opacity-30 transition-colors"><ChevronRight className="h-4 w-4" /></button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </AdminLayout>
  )
}
