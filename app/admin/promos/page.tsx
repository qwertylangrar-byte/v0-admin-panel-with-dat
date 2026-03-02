'use client'

import { useState, useEffect } from 'react'
import { AdminLayout } from '@/components/admin-sidebar'
import { Plus, Trash2, ToggleLeft, ToggleRight, Copy, Check, Tag, Percent, Hash, Calendar } from 'lucide-react'

interface Promo {
  id: number
  code: string
  discount_percent: number
  discount_type: 'percent' | 'flat'
  discount_amount: number
  max_uses: number | null
  times_used: number
  is_active: boolean
  expires_at: string | null
  created_at: string
}

export default function PromosPage() {
  const [promos, setPromos] = useState<Promo[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [code, setCode] = useState('')
  const [discountType, setDiscountType] = useState<'percent' | 'flat'>('percent')
  const [discount, setDiscount] = useState(10)
  const [maxUses, setMaxUses] = useState('')
  const [expiresAt, setExpiresAt] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [copiedId, setCopiedId] = useState<number | null>(null)

  const load = async () => {
    const res = await fetch('/api/admin/promos', { credentials: 'include' })
    if (res.status === 401) { window.location.href = '/admin/login'; return }
    const data = await res.json()
    if (data?.promos) setPromos(data.promos)
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  const handleCreate = async () => {
    if (!code.trim()) { setError('Enter a code'); return }
    if (discountType === 'percent' && (discount < 1 || discount > 100)) { setError('Discount must be 1-100%'); return }
    if (discountType === 'flat' && discount < 1) { setError('Discount must be at least $1'); return }
    setSaving(true); setError('')
    const res = await fetch('/api/admin/promos', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({
        code: code.trim(),
        discount_type: discountType,
        discount_percent: discountType === 'percent' ? discount : 0,
        discount_amount: discountType === 'flat' ? discount : 0,
        max_uses: maxUses ? parseInt(maxUses) : null,
        expires_at: expiresAt || null,
      }),
    })
    const data = await res.json()
    if (!res.ok) { setError(data.error || 'Failed'); setSaving(false); return }
    setCode(''); setDiscount(10); setMaxUses(''); setExpiresAt('')
    setShowForm(false); setSaving(false)
    load()
  }

  const toggleActive = async (id: number, current: boolean) => {
    await fetch('/api/admin/promos', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ id, is_active: !current }),
    })
    load()
  }

  const deletePromo = async (id: number) => {
    if (!confirm('Delete this promo code?')) return
    await fetch('/api/admin/promos', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ id }),
    })
    load()
  }

  const copyCode = (id: number, text: string) => {
    navigator.clipboard.writeText(text)
    setCopiedId(id)
    setTimeout(() => setCopiedId(null), 1500)
  }

  const activeCount = promos.filter(p => p.is_active).length
  const totalUsage = promos.reduce((s, p) => s + p.times_used, 0)

  return (
    <AdminLayout>
      <div className="p-4 md:p-8 space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-white">Promo Codes</h1>
            <p className="text-sm text-neutral-500 mt-1">Manage discount codes for checkout</p>
          </div>
          <button
            onClick={() => { setShowForm(!showForm); setError('') }}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all"
            style={{ background: showForm ? 'rgba(255,255,255,0.06)' : '#2dd4a0', color: showForm ? '#a3a3a3' : '#000' }}
          >
            <Plus className="w-4 h-4" />
            {showForm ? 'Cancel' : 'New Code'}
          </button>
        </div>

        {/* Quick stats */}
        <div className="grid grid-cols-3 gap-3">
          {[
            { label: 'Total Codes', value: promos.length, icon: Tag },
            { label: 'Active', value: activeCount, icon: ToggleRight },
            { label: 'Total Uses', value: totalUsage, icon: Hash },
          ].map(s => (
            <div key={s.label} className="rounded-xl p-4" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
              <div className="flex items-center gap-2 mb-2">
                <s.icon className="w-3.5 h-3.5 text-neutral-500" />
                <span className="text-[11px] font-medium text-neutral-500 uppercase tracking-wider">{s.label}</span>
              </div>
              <p className="text-xl font-bold text-white">{s.value}</p>
            </div>
          ))}
        </div>

        {/* Create form */}
        {showForm && (
          <div className="rounded-xl p-5 space-y-4" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)' }}>
            <h3 className="text-sm font-semibold text-white">Create Promo Code</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-neutral-500 mb-1 block">Code</label>
                <input
                  value={code}
                  onChange={e => setCode(e.target.value.toUpperCase())}
                  placeholder="e.g. SUMMER25"
                  className="w-full px-3 py-2.5 rounded-lg text-sm text-white placeholder:text-neutral-600 outline-none"
                  style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)' }}
                />
              </div>
              <div>
                <label className="text-xs text-neutral-500 mb-1 block">Discount Type</label>
                <div className="flex gap-1 p-1 rounded-lg" style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)' }}>
                  <button
                    type="button"
                    onClick={() => setDiscountType('percent')}
                    className="flex-1 px-3 py-2 rounded-md text-xs font-semibold transition-all"
                    style={discountType === 'percent' ? { background: '#2dd4a0', color: '#000' } : { color: '#a3a3a3' }}
                  >
                    % Percent
                  </button>
                  <button
                    type="button"
                    onClick={() => setDiscountType('flat')}
                    className="flex-1 px-3 py-2 rounded-md text-xs font-semibold transition-all"
                    style={discountType === 'flat' ? { background: '#2dd4a0', color: '#000' } : { color: '#a3a3a3' }}
                  >
                    $ Fixed
                  </button>
                </div>
              </div>
              <div>
                <label className="text-xs text-neutral-500 mb-1 block">
                  {discountType === 'percent' ? 'Discount %' : 'Discount $'}
                </label>
                <input
                  type="number"
                  value={discount}
                  onChange={e => setDiscount(Number(e.target.value))}
                  min={1}
                  max={discountType === 'percent' ? 100 : 10000}
                  placeholder={discountType === 'percent' ? 'e.g. 15' : 'e.g. 25'}
                  className="w-full px-3 py-2.5 rounded-lg text-sm text-white placeholder:text-neutral-600 outline-none"
                  style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)' }}
                />
              </div>
              <div>
                <label className="text-xs text-neutral-500 mb-1 block">Max Uses <span className="text-neutral-600">(optional)</span></label>
                <input
                  type="number"
                  value={maxUses}
                  onChange={e => setMaxUses(e.target.value)}
                  placeholder="Unlimited"
                  className="w-full px-3 py-2.5 rounded-lg text-sm text-white placeholder:text-neutral-600 outline-none"
                  style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)' }}
                />
              </div>
              <div>
                <label className="text-xs text-neutral-500 mb-1 block">Expires <span className="text-neutral-600">(optional)</span></label>
                <input
                  type="date"
                  value={expiresAt}
                  onChange={e => setExpiresAt(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-lg text-sm text-white outline-none"
                  style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)', colorScheme: 'dark' }}
                />
              </div>
            </div>
            {error && <p className="text-xs text-red-400">{error}</p>}
            <button
              onClick={handleCreate}
              disabled={saving}
              className="px-5 py-2.5 rounded-lg text-sm font-semibold text-black transition-opacity disabled:opacity-50"
              style={{ background: '#2dd4a0' }}
            >
              {saving ? 'Creating...' : 'Create Code'}
            </button>
          </div>
        )}

        {/* Promo list */}
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="w-6 h-6 border-2 border-neutral-700 border-t-white rounded-full animate-spin" />
          </div>
        ) : promos.length === 0 ? (
          <div className="text-center py-20">
            <Tag className="w-10 h-10 text-neutral-700 mx-auto mb-3" />
            <p className="text-neutral-500 text-sm">No promo codes yet</p>
          </div>
        ) : (
          <div className="space-y-2">
            {promos.map(p => (
              <div
                key={p.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl transition-colors"
                style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0"
                    style={{ background: p.is_active ? 'rgba(45,212,160,0.1)' : 'rgba(255,255,255,0.04)' }}
                  >
                    <Percent className="w-4 h-4" style={{ color: p.is_active ? '#2dd4a0' : '#525252' }} />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-white text-sm">{p.code}</span>
                      <button onClick={() => copyCode(p.id, p.code)} className="text-neutral-600 hover:text-white transition-colors">
                        {copiedId === p.id ? <Check className="w-3.5 h-3.5 text-green-400" /> : <Copy className="w-3.5 h-3.5" />}
                      </button>
                      {!p.is_active && (
                        <span className="text-[10px] px-1.5 py-0.5 rounded font-medium" style={{ background: 'rgba(239,68,68,0.1)', color: '#f87171' }}>
                          Disabled
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-3 mt-0.5 text-[11px] text-neutral-500">
                      <span>{(p.discount_type ?? 'percent') === 'flat' ? `$${p.discount_amount} off` : `${p.discount_percent}% off`}</span>
                      <span>{p.times_used}{p.max_uses ? `/${p.max_uses}` : ''} used</span>
                      {p.expires_at && (
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          {new Date(p.expires_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <button
                    onClick={() => toggleActive(p.id, p.is_active)}
                    className="p-2 rounded-lg transition-colors hover:bg-white/5"
                    title={p.is_active ? 'Disable' : 'Enable'}
                  >
                    {p.is_active
                      ? <ToggleRight className="w-5 h-5 text-green-400" />
                      : <ToggleLeft className="w-5 h-5 text-neutral-600" />
                    }
                  </button>
                  <button
                    onClick={() => deletePromo(p.id)}
                    className="p-2 rounded-lg transition-colors hover:bg-red-500/10"
                    title="Delete"
                  >
                    <Trash2 className="w-4 h-4 text-neutral-600 hover:text-red-400" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </AdminLayout>
  )
}
