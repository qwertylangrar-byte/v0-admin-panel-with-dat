'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { AdminLayout } from '@/components/admin-sidebar'
import { ArrowLeft, Check, X, DollarSign, Crown, Handshake, Ban } from 'lucide-react'
import { Input } from '@/components/ui/input'

interface User {
  id: number
  username: string
  email: string
  balance: number
  subscription_type: string | null
  subscription_expires_at: string | null
  partnership_type: string | null
  partnership_expires_at: string | null
  is_active: boolean
  created_at: string
}

function ActionSection({
  title,
  icon: Icon,
  accent,
  children,
}: {
  title: string
  icon: React.ElementType
  accent: string
  children: React.ReactNode
}) {
  return (
    <div className="rounded-xl border border-[#1e1e1e] bg-[#111] p-5">
      <div className="flex items-center gap-2 mb-4">
        <Icon className="h-4 w-4" style={{ color: accent }} />
        <h3 className="text-sm font-semibold text-white">{title}</h3>
      </div>
      {children}
    </div>
  )
}

export default function AdminUserDetailPage() {
  const params = useParams()
  const router = useRouter()
  const userId = params?.id as string

  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [msg, setMsg] = useState('')

  // Form states
  const [addAmount, setAddAmount] = useState('')
  const [subPlan, setSubPlan] = useState('basic')
  const [subDays, setSubDays] = useState('30')
  const [partPlan, setPartPlan] = useState('partner')
  const [partDays, setPartDays] = useState('30')

  useEffect(() => {
    fetch(`/api/admin/users/${userId}`, { credentials: 'same-origin' })
      .then(r => {
        if (r.status === 401) { window.location.href = '/admin/login'; return null }
        return r.json()
      })
      .then(data => { if (data?.user) setUser(data.user) })
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [userId, router])

  const applyAction = async (action: string, extra: Record<string, unknown> = {}) => {
    setSaving(true)
    setMsg('')
    try {
      const res = await fetch(`/api/admin/users/${userId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, ...extra }),
        credentials: 'same-origin',
      })
      const data = await res.json()
      if (!res.ok) { setMsg(data.error ?? 'Failed'); return }
      setUser(data.user)
      setMsg('Updated successfully')
      setTimeout(() => setMsg(''), 3000)
    } catch {
      setMsg('Network error')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center h-64">
          <div className="h-8 w-8 border-2 border-[#333] border-t-[oklch(0.55_0.2_280)] rounded-full animate-spin" />
        </div>
      </AdminLayout>
    )
  }

  if (!user) {
    return (
      <AdminLayout>
        <div className="p-8">
          <p className="text-[#555]">User not found</p>
          <Link href="/admin/users" className="text-sm text-[oklch(0.75_0.2_280)] mt-4 inline-block">Back to users</Link>
        </div>
      </AdminLayout>
    )
  }

  return (
    <AdminLayout>
      <div className="p-8 max-w-4xl">
        <div className="flex items-center gap-3 mb-6">
          <Link href="/admin/users" className="text-[#555] hover:text-white transition-colors">
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <h1 className="text-2xl font-black text-white">{user.username}</h1>
            <p className="text-sm text-[#555]">{user.email} · ID #{user.id}</p>
          </div>
        </div>

        {msg && (
          <div className={`mb-4 p-3 rounded-lg text-sm border ${msg.includes('success') ? 'bg-green-500/10 border-green-500/20 text-green-400' : 'bg-red-500/10 border-red-500/20 text-red-400'}`}>
            {msg}
          </div>
        )}

        {/* Profile card */}
        <div className="rounded-xl border border-[#1e1e1e] bg-[#111] p-5 mb-6 grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div>
            <p className="text-xs text-[#555] mb-1">Balance</p>
            <p className="text-lg font-black text-[oklch(0.75_0.18_78)]">${Number(user.balance).toFixed(2)}</p>
          </div>
          <div>
            <p className="text-xs text-[#555] mb-1">Subscription</p>
            <p className="text-sm font-medium text-white capitalize">{user.subscription_type ?? 'None'}</p>
            {user.subscription_expires_at && (
              <p className="text-[10px] text-[#444]">until {new Date(user.subscription_expires_at).toLocaleDateString()}</p>
            )}
          </div>
          <div>
            <p className="text-xs text-[#555] mb-1">Partnership</p>
            <p className="text-sm font-medium text-white capitalize">{user.partnership_type ?? 'None'}</p>
          </div>
          <div>
            <p className="text-xs text-[#555] mb-1">Status</p>
            <p className={`text-sm font-medium flex items-center gap-1 ${user.is_active ? 'text-[oklch(0.72_0.18_158)]' : 'text-red-400'}`}>
              {user.is_active ? <><Check className="h-3.5 w-3.5" /> Active</> : <><X className="h-3.5 w-3.5" /> Banned</>}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Balance */}
          <ActionSection title="Add Balance" icon={DollarSign} accent="oklch(0.75 0.18 78)">
            <div className="flex gap-2">
              <Input
                type="number"
                min="0"
                step="0.01"
                value={addAmount}
                onChange={e => setAddAmount(e.target.value)}
                placeholder="Amount ($)"
                className="bg-[#1a1a1a] border-[#2a2a2a] text-white placeholder:text-[#444] h-9 text-sm"
              />
              <button
                onClick={() => applyAction('add_balance', { amount: parseFloat(addAmount) || 0 })}
                disabled={saving || !addAmount}
                className="px-4 h-9 rounded-lg text-sm font-medium text-white disabled:opacity-50"
                style={{ background: 'linear-gradient(135deg, oklch(0.55 0.2 280) 0%, oklch(0.45 0.22 290) 100%)' }}
              >
                Add
              </button>
            </div>
          </ActionSection>

          {/* Account toggle */}
          <ActionSection title="Account Control" icon={Ban} accent="#ef4444">
            <div className="flex gap-2">
              <button
                onClick={() => applyAction('toggle_active', { value: true })}
                disabled={saving || user.is_active}
                className="flex-1 h-9 rounded-lg text-sm font-medium bg-green-500/10 border border-green-500/20 text-green-400 hover:bg-green-500/20 disabled:opacity-40 transition-colors"
              >
                Activate
              </button>
              <button
                onClick={() => applyAction('toggle_active', { value: false })}
                disabled={saving || !user.is_active}
                className="flex-1 h-9 rounded-lg text-sm font-medium bg-red-500/10 border border-red-500/20 text-red-400 hover:bg-red-500/20 disabled:opacity-40 transition-colors"
              >
                Ban
              </button>
            </div>
          </ActionSection>

          {/* Subscription */}
          <ActionSection title="Grant Subscription" icon={Crown} accent="oklch(0.72 0.18 158)">
            <div className="space-y-2">
              <div className="flex gap-2">
                <select value={subPlan} onChange={e => setSubPlan(e.target.value)} className="flex-1 h-9 rounded-lg bg-[#1a1a1a] border border-[#2a2a2a] text-white text-sm px-3">
                  <option value="basic">Basic</option>
                  <option value="pro">Pro</option>
                  <option value="elite">Elite</option>
                </select>
                <Input type="number" min="1" value={subDays} onChange={e => setSubDays(e.target.value)} placeholder="Days" className="w-20 bg-[#1a1a1a] border-[#2a2a2a] text-white h-9 text-sm" />
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => applyAction('grant_subscription', { plan: subPlan, days: parseInt(subDays) })}
                  disabled={saving}
                  className="flex-1 h-9 rounded-lg text-sm font-medium text-white disabled:opacity-50"
                  style={{ background: 'linear-gradient(135deg, oklch(0.55 0.2 280) 0%, oklch(0.45 0.22 290) 100%)' }}
                >
                  Grant
                </button>
                <button
                  onClick={() => applyAction('revoke_subscription')}
                  disabled={saving || !user.subscription_type}
                  className="flex-1 h-9 rounded-lg text-sm font-medium bg-red-500/10 border border-red-500/20 text-red-400 hover:bg-red-500/20 disabled:opacity-40 transition-colors"
                >
                  Revoke
                </button>
              </div>
            </div>
          </ActionSection>

          {/* Partnership */}
          <ActionSection title="Grant Partnership" icon={Handshake} accent="oklch(0.75 0.2 280)">
            <div className="space-y-2">
              <div className="flex gap-2">
                <select value={partPlan} onChange={e => setPartPlan(e.target.value)} className="flex-1 h-9 rounded-lg bg-[#1a1a1a] border border-[#2a2a2a] text-white text-sm px-3">
                  <option value="partner">Partner</option>
                  <option value="premium_partner">Premium Partner</option>
                </select>
                <Input type="number" min="1" value={partDays} onChange={e => setPartDays(e.target.value)} placeholder="Days" className="w-20 bg-[#1a1a1a] border-[#2a2a2a] text-white h-9 text-sm" />
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => applyAction('grant_partnership', { plan: partPlan, days: parseInt(partDays) })}
                  disabled={saving}
                  className="flex-1 h-9 rounded-lg text-sm font-medium text-white disabled:opacity-50"
                  style={{ background: 'linear-gradient(135deg, oklch(0.55 0.2 280) 0%, oklch(0.45 0.22 290) 100%)' }}
                >
                  Grant
                </button>
                <button
                  onClick={() => applyAction('revoke_partnership')}
                  disabled={saving || !user.partnership_type}
                  className="flex-1 h-9 rounded-lg text-sm font-medium bg-red-500/10 border border-red-500/20 text-red-400 hover:bg-red-500/20 disabled:opacity-40 transition-colors"
                >
                  Revoke
                </button>
              </div>
            </div>
          </ActionSection>
        </div>
      </div>
    </AdminLayout>
  )
}
