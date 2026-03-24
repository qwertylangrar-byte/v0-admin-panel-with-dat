'use client'

import { useEffect, useState } from 'react'
import { AdminLayout } from '@/components/admin-sidebar'
import { Wallet, Check, X, Pencil, ToggleLeft, ToggleRight, Copy, CheckCheck } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'

interface CryptoAddress {
  id: number
  coin: string
  network: string | null
  address: string
  type: 'primary' | 'secondary'
  is_active: boolean
  updated_at: string
}

const COIN_LABELS: Record<string, { label: string; color: string }> = {
  btc:  { label: 'Bitcoin',  color: '#f7931a' },
  eth:  { label: 'Ethereum', color: '#627eea' },
  usdt: { label: 'USDT',     color: '#26a17b' },
  ltc:  { label: 'Litecoin', color: '#bfbbbb' },
  ton:  { label: 'TON',      color: '#0098ea' },
  xmr:  { label: 'Monero',   color: '#ff6600' },
  sol:  { label: 'Solana',   color: '#9945ff' },
}

function timeAgo(d: string) {
  const m = Math.floor((Date.now() - new Date(d).getTime()) / 60000)
  if (m < 1) return 'just now'
  if (m < 60) return `${m}m ago`
  const h = Math.floor(m / 60)
  if (h < 24) return `${h}h ago`
  return `${Math.floor(h / 24)}d ago`
}

function groupAddresses(list: CryptoAddress[]) {
  const map: Record<string, { coin: string; network: string | null; primary?: CryptoAddress; secondary?: CryptoAddress }> = {}
  for (const a of list) {
    const key = `${a.coin}__${a.network ?? ''}`
    if (!map[key]) map[key] = { coin: a.coin, network: a.network }
    map[key][a.type] = a
  }
  return Object.values(map)
}

export default function AdminAddressesPage() {
  const [addresses, setAddresses] = useState<CryptoAddress[]>([])
  const [loading,   setLoading]   = useState(true)
  const [editId,    setEditId]    = useState<number | null>(null)
  const [editVal,   setEditVal]   = useState('')
  const [saving,    setSaving]    = useState<number | null>(null)
  const [copied,    setCopied]    = useState<number | null>(null)
  const [error,     setError]     = useState('')

  const load = async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/admin/addresses', { credentials: 'include' })
      console.log('[v0] addresses status:', res.status)
      if (res.status === 401) { window.location.href = '/admin/login'; return }
      const data = await res.json()
      console.log('[v0] addresses data:', JSON.stringify(data).slice(0, 300))
      if (data?.addresses) setAddresses(data.addresses)
      else console.log('[v0] no addresses field in response')
    } catch (e) {
      console.log('[v0] addresses fetch error:', e)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  const startEdit = (a: CryptoAddress) => {
    setEditId(a.id)
    setEditVal(a.address)
    setError('')
  }

  const cancelEdit = () => { setEditId(null); setEditVal(''); setError('') }

  const saveEdit = async (id: number) => {
    if (!editVal.trim()) { setError('Address cannot be empty'); return }
    setSaving(id)
    setError('')
    try {
      const res = await fetch('/api/admin/addresses', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ id, address: editVal.trim() }),
      })
      if (res.ok) {
        setAddresses(prev => prev.map(a => a.id === id ? { ...a, address: editVal.trim(), updated_at: new Date().toISOString() } : a))
        setEditId(null)
        setEditVal('')
      } else {
        const d = await res.json()
        setError(d.error ?? 'Save failed')
      }
    } finally {
      setSaving(null)
    }
  }

  const toggleActive = async (a: CryptoAddress) => {
    setSaving(a.id)
    try {
      const res = await fetch('/api/admin/addresses', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ id: a.id, is_active: !a.is_active }),
      })
      if (res.ok) {
        setAddresses(prev => prev.map(x => x.id === a.id ? { ...x, is_active: !x.is_active } : x))
      }
    } finally {
      setSaving(null)
    }
  }

  const copyAddr = (id: number, addr: string) => {
    navigator.clipboard.writeText(addr)
    setCopied(id)
    setTimeout(() => setCopied(null), 1500)
  }

  const groups = groupAddresses(addresses)

  return (
    <AdminLayout>
      <div className="p-8 max-w-4xl">
        {/* Header */}
        <div className="mb-8 flex items-start justify-between">
          <div>
            <h1 className="text-xl font-bold text-white tracking-tight">Crypto Addresses</h1>
            <p className="text-[13px] text-white/30 mt-0.5">Manage primary and secondary payment addresses for each coin</p>
          </div>
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#2dd4a0]/[0.08] border border-[#2dd4a0]/20">
            <div className="w-1.5 h-1.5 rounded-full bg-[#2dd4a0] animate-pulse" />
            <span className="text-[11px] text-[#2dd4a0] font-semibold">{addresses.filter(a => a.is_active).length} active</span>
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-24">
            <div className="h-5 w-5 border-2 border-white/10 border-t-[#2dd4a0] rounded-full animate-spin" />
          </div>
        ) : (
          <div className="space-y-3">
            {groups.map(group => {
              const meta = COIN_LABELS[group.coin] ?? { label: group.coin.toUpperCase(), color: '#888' }
              return (
                <div key={`${group.coin}-${group.network ?? ''}`}
                  className="rounded-xl bg-[#0d0d0d] border border-white/[0.06] overflow-hidden">
                  {/* Coin header */}
                  <div className="flex items-center gap-3 px-5 py-3.5 border-b border-white/[0.05]">
                    <div className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0"
                      style={{ background: `${meta.color}15`, border: `1px solid ${meta.color}25` }}>
                      <Wallet className="h-3.5 w-3.5" style={{ color: meta.color }} />
                    </div>
                    <div>
                      <span className="text-[13px] font-bold text-white">{meta.label}</span>
                      {group.network && (
                        <span className="ml-2 text-[10px] font-semibold uppercase tracking-wide px-1.5 py-0.5 rounded"
                          style={{ background: `${meta.color}15`, color: meta.color }}>
                          {group.network}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Rows */}
                  <div className="divide-y divide-white/[0.04]">
                    {(['primary', 'secondary'] as const).map(type => {
                      const addr = type === 'primary' ? group.primary : group.secondary
                      if (!addr) return null
                      const isEditing = editId === addr.id
                      const isSaving  = saving  === addr.id
                      const isCopied  = copied  === addr.id

                      return (
                        <div key={addr.id} className="px-5 py-4 flex items-start gap-4">
                          {/* Type badge */}
                          <div className="flex-shrink-0 mt-0.5">
                            <span className={cn(
                              'text-[10px] font-black uppercase tracking-wider px-2 py-1 rounded-md',
                              type === 'primary'
                                ? 'bg-[#2dd4a0]/10 text-[#2dd4a0] border border-[#2dd4a0]/20'
                                : 'bg-white/[0.05] text-white/40 border border-white/[0.08]'
                            )}>
                              {type}
                            </span>
                          </div>

                          {/* Address / editor */}
                          <div className="flex-1 min-w-0">
                            {isEditing ? (
                              <div className="flex items-center gap-2">
                                <Input
                                  value={editVal}
                                  onChange={e => setEditVal(e.target.value)}
                                  onKeyDown={e => { if (e.key === 'Enter') saveEdit(addr.id); if (e.key === 'Escape') cancelEdit() }}
                                  autoFocus
                                  className="flex-1 bg-[#111] border-[#2dd4a0]/40 text-white font-mono text-[12px] h-8 focus-visible:ring-0 focus-visible:border-[#2dd4a0]"
                                />
                                <button
                                  onClick={() => saveEdit(addr.id)}
                                  disabled={isSaving}
                                  className="w-7 h-7 rounded-lg bg-[#2dd4a0]/10 border border-[#2dd4a0]/30 flex items-center justify-center hover:bg-[#2dd4a0]/20 transition-colors text-[#2dd4a0] flex-shrink-0"
                                >
                                  {isSaving
                                    ? <div className="w-3 h-3 border border-[#2dd4a0]/30 border-t-[#2dd4a0] rounded-full animate-spin" />
                                    : <Check className="h-3.5 w-3.5" />}
                                </button>
                                <button
                                  onClick={cancelEdit}
                                  className="w-7 h-7 rounded-lg bg-white/[0.04] border border-white/[0.08] flex items-center justify-center hover:bg-white/[0.08] transition-colors text-white/40 flex-shrink-0"
                                >
                                  <X className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            ) : (
                              <div className="flex items-center gap-2 group">
                                <span className={cn(
                                  'font-mono text-[12px] break-all leading-relaxed',
                                  addr.is_active ? 'text-white/70' : 'text-white/25 line-through'
                                )}>
                                  {addr.address}
                                </span>
                                <button
                                  onClick={() => copyAddr(addr.id, addr.address)}
                                  className="flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity text-white/30 hover:text-white/60"
                                >
                                  {isCopied ? <CheckCheck className="h-3.5 w-3.5 text-[#2dd4a0]" /> : <Copy className="h-3.5 w-3.5" />}
                                </button>
                              </div>
                            )}
                            {error && isEditing && (
                              <p className="text-[11px] text-red-400 mt-1">{error}</p>
                            )}
                            <p className="text-[10px] text-white/20 mt-1">Updated {timeAgo(addr.updated_at)}</p>
                          </div>

                          {/* Actions */}
                          {!isEditing && (
                            <div className="flex items-center gap-1.5 flex-shrink-0">
                              <button
                                onClick={() => startEdit(addr)}
                                className="w-7 h-7 rounded-lg bg-white/[0.04] border border-white/[0.07] flex items-center justify-center hover:bg-white/[0.08] transition-colors text-white/30 hover:text-white/70"
                              >
                                <Pencil className="h-3 w-3" />
                              </button>
                              <button
                                onClick={() => toggleActive(addr)}
                                disabled={isSaving}
                                className={cn(
                                  'w-7 h-7 rounded-lg border flex items-center justify-center transition-colors',
                                  addr.is_active
                                    ? 'bg-[#2dd4a0]/08 border-[#2dd4a0]/20 text-[#2dd4a0] hover:bg-red-500/10 hover:border-red-500/20 hover:text-red-400'
                                    : 'bg-white/[0.04] border-white/[0.07] text-white/25 hover:bg-[#2dd4a0]/10 hover:border-[#2dd4a0]/25 hover:text-[#2dd4a0]'
                                )}
                              >
                                {isSaving
                                  ? <div className="w-3 h-3 border border-white/10 border-t-white/50 rounded-full animate-spin" />
                                  : addr.is_active
                                    ? <ToggleRight className="h-3.5 w-3.5" />
                                    : <ToggleLeft  className="h-3.5 w-3.5" />}
                              </button>
                            </div>
                          )}
                        </div>
                      )
                    })}
                  </div>
                </div>
              )
            })}
          </div>
        )}

        {/* Legend */}
        <div className="mt-6 flex items-start gap-6 text-[11px] text-white/25">
          <div className="flex items-center gap-1.5">
            <span className="text-[#2dd4a0] font-bold">PRIMARY</span>
            <span>— адрес показывается при первом платеже</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="text-white/40 font-bold">SECONDARY</span>
            <span>— адрес после первой транзакции (подмена)</span>
          </div>
        </div>
      </div>
    </AdminLayout>
  )
}
