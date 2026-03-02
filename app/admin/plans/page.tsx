'use client'

import { useEffect, useState } from 'react'
import { AdminLayout } from '@/components/admin-sidebar'
import { DollarSign, Pencil, X, Check, Tag } from 'lucide-react'

interface Plan {
  id: number
  plan_id: string
  name: string
  description: string
  price: number
  duration_days: number
  category: string
  is_active: boolean
  updated_at: string
}

const CATEGORY_COLOR: Record<string, string> = {
  subscription: '#3b82f6',
  partnership:  '#f59e0b',
  balance:      '#2dd4a0',
}

function PlanRow({ plan, onSave }: { plan: Plan; onSave: (id: number, data: Partial<Plan>) => Promise<void> }) {
  const [editing, setEditing] = useState(false)
  const [price,   setPrice]   = useState(String(plan.price))
  const [name,    setName]    = useState(plan.name)
  const [days,    setDays]    = useState(String(plan.duration_days))
  const [active,  setActive]  = useState(plan.is_active)
  const [saving,  setSaving]  = useState(false)

  const handleSave = async () => {
    setSaving(true)
    await onSave(plan.id, { price: parseFloat(price), name, duration_days: parseInt(days), is_active: active })
    setSaving(false)
    setEditing(false)
  }

  const catColor = CATEGORY_COLOR[plan.category] ?? '#888'

  return (
    <div className={`grid grid-cols-[1.6fr_0.9fr_1fr_0.9fr_0.8fr_0.9fr_80px] gap-3 items-center px-4 py-3 border-b border-white/[0.04] last:border-0 hover:bg-white/[0.02] transition-colors group`}>
      {/* Name / ID */}
      <div className="min-w-0">
        {editing ? (
          <input value={name} onChange={e => setName(e.target.value)}
            className="w-full bg-white/[0.06] border border-white/[0.1] rounded-lg px-2 py-1 text-[13px] text-white focus:outline-none focus:border-[#2dd4a0]/50"
          />
        ) : (
          <div>
            <p className="text-[13px] font-semibold text-white/80">{plan.name}</p>
            <p className="text-[10px] text-white/20 font-mono mt-0.5">{plan.plan_id}</p>
          </div>
        )}
      </div>

      {/* Category */}
      <div>
        <span className="inline-block text-[10px] font-semibold px-2 py-0.5 rounded-md capitalize"
          style={{ color: catColor, background: `${catColor}15` }}>
          {plan.category}
        </span>
      </div>

      {/* Price */}
      <div>
        {editing ? (
          <div className="flex items-center gap-1">
            <span className="text-white/30 text-[12px]">$</span>
            <input value={price} onChange={e => setPrice(e.target.value)} type="number" min="0" step="0.01"
              className="w-24 bg-white/[0.06] border border-white/[0.1] rounded-lg px-2 py-1 text-[13px] text-white focus:outline-none focus:border-[#2dd4a0]/50"
            />
          </div>
        ) : (
          <span className="text-[15px] font-black text-[#2dd4a0]">${Number(plan.price).toFixed(2)}</span>
        )}
      </div>

      {/* Duration */}
      <div>
        {editing ? (
          <div className="flex items-center gap-1">
            <input value={days} onChange={e => setDays(e.target.value)} type="number" min="1"
              className="w-16 bg-white/[0.06] border border-white/[0.1] rounded-lg px-2 py-1 text-[13px] text-white focus:outline-none focus:border-[#2dd4a0]/50"
            />
            <span className="text-[11px] text-white/30">days</span>
          </div>
        ) : (
          <span className="text-[12px] text-white/40">{plan.duration_days}d</span>
        )}
      </div>

      {/* Visibility */}
      <div>
        {editing ? (
          <button onClick={() => setActive(v => !v)}
            className={`h-6 w-11 rounded-full relative transition-colors ${active ? 'bg-[#2dd4a0]' : 'bg-white/10'}`}>
            <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-transform shadow-sm ${active ? 'translate-x-5' : 'translate-x-0.5'}`} />
          </button>
        ) : (
          <span className={`text-[11px] font-medium ${plan.is_active ? 'text-[#2dd4a0]' : 'text-white/20'}`}>
            {plan.is_active ? 'Active' : 'Hidden'}
          </span>
        )}
      </div>

      {/* Updated */}
      <div>
        <span className="text-[11px] text-white/20">
          {new Date(plan.updated_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
        </span>
      </div>

      {/* Actions */}
      <div className="flex gap-1.5 justify-end">
        {editing ? (
          <>
            <button onClick={handleSave} disabled={saving}
              className="flex items-center justify-center w-7 h-7 rounded-lg bg-[#2dd4a0]/10 border border-[#2dd4a0]/20 text-[#2dd4a0] hover:bg-[#2dd4a0]/20 transition-colors disabled:opacity-50">
              {saving ? <div className="h-3 w-3 border border-[#2dd4a0]/30 border-t-[#2dd4a0] rounded-full animate-spin" /> : <Check className="h-3 w-3" />}
            </button>
            <button onClick={() => setEditing(false)}
              className="flex items-center justify-center w-7 h-7 rounded-lg bg-white/[0.04] border border-white/[0.07] text-white/30 hover:text-white/70 transition-colors">
              <X className="h-3 w-3" />
            </button>
          </>
        ) : (
          <button onClick={() => setEditing(true)}
            className="flex items-center justify-center w-7 h-7 rounded-lg bg-white/[0.04] border border-white/[0.06] text-white/20 hover:text-white/60 hover:bg-white/[0.07] transition-all opacity-0 group-hover:opacity-100">
            <Pencil className="h-3 w-3" />
          </button>
        )}
      </div>
    </div>
  )
}

export default function AdminPlansPage() {
  const [plans,   setPlans]   = useState<Plan[]>([])
  const [loading, setLoading] = useState(true)
  const [msg,     setMsg]     = useState('')

  useEffect(() => {
    fetch('/api/admin/plans', { credentials: 'include' })
      .then(r => { if (r.status === 401) { window.location.href = '/admin/login'; return null } return r.json() })
      .then(d => { if (d?.plans) setPlans(d.plans) })
      .finally(() => setLoading(false))
  }, [])

  const handleSave = async (id: number, data: Partial<Plan>) => {
    const res  = await fetch(`/api/admin/plans/${id}`, {
      method: 'PATCH', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data), credentials: 'include',
    })
    const json = await res.json()
    if (res.ok && json.plan) {
      setPlans(prev => prev.map(p => p.id === id ? json.plan : p))
      setMsg('Saved'); setTimeout(() => setMsg(''), 3000)
    }
  }

  return (
    <AdminLayout>
      <div className="p-8 max-w-[1100px]">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-xl font-bold text-white tracking-tight">Plans & Pricing</h1>
            <p className="text-[13px] text-white/30 mt-0.5">Manage subscription and partnership prices</p>
          </div>
          {msg && (
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#2dd4a0]/10 border border-[#2dd4a0]/25 text-[#2dd4a0] text-[12px] font-medium">
              <Check className="h-3 w-3" /> {msg}
            </div>
          )}
        </div>

        <div className="rounded-xl bg-[#0d0d0d] border border-white/[0.06] overflow-hidden">
          {/* Table header */}
          <div className="grid grid-cols-[1.6fr_0.9fr_1fr_0.9fr_0.8fr_0.9fr_80px] gap-3 px-4 py-2.5 border-b border-white/[0.05]">
            {['Plan', 'Category', 'Price', 'Duration', 'Visibility', 'Updated', ''].map((h, i) => (
              <p key={i} className="text-[10px] font-semibold text-white/20 uppercase tracking-wider">{h}</p>
            ))}
          </div>

          {loading ? (
            <div className="flex justify-center py-16">
              <div className="h-5 w-5 border-2 border-white/10 border-t-[#2dd4a0] rounded-full animate-spin" />
            </div>
          ) : plans.length === 0 ? (
            <div className="flex flex-col items-center py-16 gap-2">
              <Tag className="h-8 w-8 text-white/5" />
              <p className="text-[13px] text-white/20">No plans found</p>
            </div>
          ) : plans.map(plan => (
            <PlanRow key={plan.id} plan={plan} onSave={handleSave} />
          ))}
        </div>

        <p className="mt-4 text-[11px] text-white/15 px-1">
          Price changes take effect immediately on the payment page. All changes are logged in the activity log.
        </p>
      </div>
    </AdminLayout>
  )
}
