'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { AdminLayout } from '@/components/admin-sidebar'
import { DollarSign, Save, Pencil, X, Check } from 'lucide-react'
import { Input } from '@/components/ui/input'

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

function PlanRow({ plan, onSave }: { plan: Plan; onSave: (id: number, data: Partial<Plan>) => Promise<void> }) {
  const [editing, setEditing] = useState(false)
  const [price, setPrice] = useState(String(plan.price))
  const [name, setName] = useState(plan.name)
  const [days, setDays] = useState(String(plan.duration_days))
  const [active, setActive] = useState(plan.is_active)
  const [saving, setSaving] = useState(false)

  const handleSave = async () => {
    setSaving(true)
    await onSave(plan.id, {
      price: parseFloat(price),
      name,
      duration_days: parseInt(days),
      is_active: active,
    })
    setSaving(false)
    setEditing(false)
  }

  return (
    <tr className="border-b border-[#161616] hover:bg-white/[0.02] transition-colors">
      <td className="px-4 py-4">
        {editing ? (
          <Input value={name} onChange={e => setName(e.target.value)} className="bg-[#1a1a1a] border-[#2a2a2a] text-white h-8 text-sm w-32" />
        ) : (
          <div>
            <p className="font-medium text-white">{plan.name}</p>
            <p className="text-[10px] text-[#444] mt-0.5 font-mono">{plan.plan_id}</p>
          </div>
        )}
      </td>
      <td className="px-4 py-4">
        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${plan.category === 'subscription' ? 'bg-[oklch(0.72_0.18_158/0.12)] text-[oklch(0.72_0.18_158)]' : 'bg-[oklch(0.75_0.2_280/0.12)] text-[oklch(0.75_0.2_280)]'}`}>
          {plan.category}
        </span>
      </td>
      <td className="px-4 py-4">
        {editing ? (
          <div className="flex items-center gap-1">
            <span className="text-[#555] text-sm">$</span>
            <Input value={price} onChange={e => setPrice(e.target.value)} type="number" min="0" step="0.01" className="bg-[#1a1a1a] border-[#2a2a2a] text-white h-8 text-sm w-24" />
          </div>
        ) : (
          <span className="text-lg font-black text-[oklch(0.75_0.18_78)]">${Number(plan.price).toFixed(2)}</span>
        )}
      </td>
      <td className="px-4 py-4">
        {editing ? (
          <div className="flex items-center gap-1">
            <Input value={days} onChange={e => setDays(e.target.value)} type="number" min="1" className="bg-[#1a1a1a] border-[#2a2a2a] text-white h-8 text-sm w-20" />
            <span className="text-[#555] text-xs">days</span>
          </div>
        ) : (
          <span className="text-sm text-[#aaa]">{plan.duration_days} days</span>
        )}
      </td>
      <td className="px-4 py-4">
        {editing ? (
          <button
            onClick={() => setActive(v => !v)}
            className={`h-7 w-12 rounded-full relative transition-colors ${active ? 'bg-[oklch(0.72_0.18_158)]' : 'bg-[#333]'}`}
          >
            <span className={`absolute top-0.5 h-6 w-6 rounded-full bg-white transition-transform ${active ? 'translate-x-5' : 'translate-x-0.5'}`} />
          </button>
        ) : (
          <span className={`text-xs font-medium ${plan.is_active ? 'text-[oklch(0.72_0.18_158)]' : 'text-[#555]'}`}>
            {plan.is_active ? 'Active' : 'Hidden'}
          </span>
        )}
      </td>
      <td className="px-4 py-4 text-xs text-[#444]">{new Date(plan.updated_at).toLocaleDateString()}</td>
      <td className="px-4 py-4">
        {editing ? (
          <div className="flex gap-2">
            <button onClick={handleSave} disabled={saving} className="p-1.5 rounded bg-green-500/10 border border-green-500/20 text-green-400 hover:bg-green-500/20 transition-colors disabled:opacity-50">
              {saving ? <div className="h-3.5 w-3.5 border border-green-400/30 border-t-green-400 rounded-full animate-spin" /> : <Check className="h-3.5 w-3.5" />}
            </button>
            <button onClick={() => setEditing(false)} className="p-1.5 rounded bg-[#1a1a1a] border border-[#2a2a2a] text-[#555] hover:text-white transition-colors">
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        ) : (
          <button onClick={() => setEditing(true)} className="p-1.5 rounded bg-[#1a1a1a] border border-[#2a2a2a] text-[#555] hover:text-white transition-colors">
            <Pencil className="h-3.5 w-3.5" />
          </button>
        )}
      </td>
    </tr>
  )
}

export default function AdminPlansPage() {
  const router = useRouter()
  const [plans, setPlans] = useState<Plan[]>([])
  const [loading, setLoading] = useState(true)
  const [msg, setMsg] = useState('')

  useEffect(() => {
    fetch('/api/admin/plans', { credentials: 'same-origin' })
      .then(r => {
        if (r.status === 401) { window.location.href = '/admin/login'; return null }
        return r.json()
      })
      .then(data => { if (data?.plans) setPlans(data.plans) })
      .finally(() => setLoading(false))
  }, [router])

  const handleSave = async (id: number, data: Partial<Plan>) => {
    const res = await fetch(`/api/admin/plans/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
      credentials: 'same-origin',
    })
    const json = await res.json()
    if (res.ok && json.plan) {
      setPlans(prev => prev.map(p => p.id === id ? json.plan : p))
      setMsg('Plan updated')
      setTimeout(() => setMsg(''), 3000)
    }
  }

  return (
    <AdminLayout>
      <div className="p-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-black text-white">Plans & Pricing</h1>
            <p className="text-sm text-[#555] mt-1">Manage subscription and partnership plan prices</p>
          </div>
          {msg && (
            <div className="flex items-center gap-2 bg-green-500/10 border border-green-500/20 text-green-400 text-sm px-3 py-2 rounded-lg">
              <Save className="h-3.5 w-3.5" />
              {msg}
            </div>
          )}
        </div>

        <div className="rounded-xl border border-[#1e1e1e] bg-[#111] overflow-hidden">
          <div className="px-4 py-3 border-b border-[#1e1e1e] flex items-center gap-2">
            <DollarSign className="h-4 w-4 text-[oklch(0.75_0.18_78)]" />
            <span className="text-sm font-medium text-white">All Plans</span>
            <span className="text-xs text-[#444] ml-auto">Click the pencil icon to edit a plan</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[#1e1e1e]">
                  <th className="text-left px-4 py-3 text-xs font-medium text-[#555]">Plan</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-[#555]">Category</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-[#555]">Price</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-[#555]">Duration</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-[#555]">Visibility</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-[#555]">Updated</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan={7} className="text-center py-12"><div className="flex justify-center"><div className="h-5 w-5 border-2 border-[#333] border-t-[oklch(0.55_0.2_280)] rounded-full animate-spin" /></div></td></tr>
                ) : plans.map(plan => (
                  <PlanRow key={plan.id} plan={plan} onSave={handleSave} />
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="mt-4 p-4 rounded-xl border border-[#1e1e1e] bg-[#0d0d0d] text-xs text-[#444]">
          Price changes take effect immediately on the payments page. Changes are logged in the activity log.
        </div>
      </div>
    </AdminLayout>
  )
}
