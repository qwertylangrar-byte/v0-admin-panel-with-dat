'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { AdminLayout } from '@/components/admin-sidebar'
import {
  ArrowLeft, Check, X, DollarSign, Crown, Handshake, Ban,
  KeyRound, Trash2, Calendar, Mail, User, Shield, Clock,
} from 'lucide-react'

interface UserData {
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

function StatCard({ icon: Icon, label, value, accent }: { icon: React.ElementType; label: string; value: string; accent: string }) {
  return (
    <div className="rounded-xl p-4" style={{ background: '#0d0d0d', border: '1px solid rgba(255,255,255,0.06)' }}>
      <div className="flex items-center gap-2 mb-2">
        <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: accent + '15' }}>
          <Icon className="h-3.5 w-3.5" style={{ color: accent }} />
        </div>
        <span className="text-[10px] font-medium uppercase tracking-wider" style={{ color: 'rgba(255,255,255,0.35)' }}>{label}</span>
      </div>
      <p className="text-sm font-bold text-white pl-9">{value}</p>
    </div>
  )
}

function ActionCard({ title, icon: Icon, accent, children }: { title: string; icon: React.ElementType; accent: string; children: React.ReactNode }) {
  return (
    <div className="rounded-xl p-5" style={{ background: '#0d0d0d', border: '1px solid rgba(255,255,255,0.06)' }}>
      <div className="flex items-center gap-2 mb-4">
        <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: accent + '15' }}>
          <Icon className="h-3.5 w-3.5" style={{ color: accent }} />
        </div>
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

  const [user, setUser] = useState<UserData | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [msg, setMsg] = useState('')
  const [msgType, setMsgType] = useState<'ok' | 'err'>('ok')

  const [addAmount, setAddAmount] = useState('')
  const [subPlan, setSubPlan] = useState('basic')
  const [subDays, setSubDays] = useState('30')
  const [partPlan, setPartPlan] = useState('partner')
  const [partDays, setPartDays] = useState('30')
  const [newPassword, setNewPassword] = useState('')

  useEffect(() => {
    fetch(`/api/admin/users/${userId}`, { credentials: 'include' })
      .then(r => { if (r.status === 401) { window.location.href = '/admin/login'; return null } return r.json() })
      .then(data => { if (data?.user) setUser(data.user) })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [userId])

  const flash = (text: string, type: 'ok' | 'err') => { setMsg(text); setMsgType(type); setTimeout(() => setMsg(''), 3000) }

  const applyAction = async (action: string, extra: Record<string, unknown> = {}) => {
    setSaving(true)
    try {
      const res = await fetch(`/api/admin/users/${userId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, ...extra }),
        credentials: 'include',
      })
      const data = await res.json()
      if (!res.ok) { flash(data.error ?? 'Failed', 'err'); return }
      if (data.deleted) { flash('User deleted', 'ok'); setTimeout(() => router.push('/admin/users'), 1000); return }
      setUser(data.user)
      flash('Updated successfully', 'ok')
    } catch {
      flash('Network error', 'err')
    } finally {
      setSaving(false)
    }
  }

  if (loading) return (
    <AdminLayout>
      <div className="flex items-center justify-center h-64">
        <div className="w-6 h-6 border-2 border-white/10 border-t-white/60 rounded-full animate-spin" />
      </div>
    </AdminLayout>
  )

  if (!user) return (
    <AdminLayout>
      <div className="p-8">
        <p style={{ color: 'rgba(255,255,255,0.3)' }}>User not found</p>
        <Link href="/admin/users" className="text-sm mt-4 inline-block" style={{ color: '#2dd4a0' }}>Back to users</Link>
      </div>
    </AdminLayout>
  )

  const daysLeft = (d: string | null) => {
    if (!d) return null
    const diff = Math.ceil((new Date(d).getTime() - Date.now()) / 86400_000)
    return diff > 0 ? `${diff}d left` : 'Expired'
  }

  const inputCls = "w-full h-9 px-3 rounded-lg text-sm text-white outline-none placeholder:text-white/20"
  const inputStyle = { background: '#050505', border: '1px solid rgba(255,255,255,0.08)' }
  const btnPrimary = "h-9 px-4 rounded-lg text-sm font-semibold text-black disabled:opacity-40 transition-all hover:opacity-90"

  return (
    <AdminLayout>
      <div className="p-6 md:p-8 max-w-5xl">
        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <Link href="/admin/users" className="p-2 rounded-lg transition-all hover:bg-white/5" style={{ color: 'rgba(255,255,255,0.3)' }}>
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div className="flex-1">
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold text-white tracking-tight">{user.username}</h1>
              <span
                className="text-[10px] font-semibold px-2 py-0.5 rounded-full"
                style={{
                  background: user.is_active ? 'rgba(34,197,94,0.1)' : 'rgba(239,68,68,0.1)',
                  color: user.is_active ? '#22c55e' : '#ef4444',
                  border: `1px solid ${user.is_active ? 'rgba(34,197,94,0.2)' : 'rgba(239,68,68,0.2)'}`,
                }}
              >
                {user.is_active ? 'Active' : 'Banned'}
              </span>
            </div>
            <p className="text-xs mt-0.5" style={{ color: 'rgba(255,255,255,0.3)' }}>{user.email} / ID #{user.id}</p>
          </div>
        </div>

        {/* Toast */}
        {msg && (
          <div
            className="mb-5 px-4 py-2.5 rounded-xl text-sm font-medium"
            style={{
              background: msgType === 'ok' ? 'rgba(34,197,94,0.08)' : 'rgba(239,68,68,0.08)',
              border: `1px solid ${msgType === 'ok' ? 'rgba(34,197,94,0.2)' : 'rgba(239,68,68,0.2)'}`,
              color: msgType === 'ok' ? '#22c55e' : '#ef4444',
            }}
          >
            {msg}
          </div>
        )}

        {/* Info Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
          <StatCard icon={DollarSign} label="Balance" value={`$${Number(user.balance).toFixed(2)}`} accent="#f59e0b" />
          <StatCard
            icon={Crown}
            label="Subscription"
            value={user.subscription_type ? `${user.subscription_type} (${daysLeft(user.subscription_expires_at)})` : 'None'}
            accent="#2dd4a0"
          />
          <StatCard
            icon={Handshake}
            label="Partnership"
            value={user.partnership_type ? `${user.partnership_type} (${daysLeft(user.partnership_expires_at)})` : 'None'}
            accent="#a78bfa"
          />
          <StatCard
            icon={Calendar}
            label="Registered"
            value={new Date(user.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
            accent="#3b82f6"
          />
        </div>

        {/* Actions Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Balance */}
          <ActionCard title="Manage Balance" icon={DollarSign} accent="#f59e0b">
            <div className="flex gap-2">
              <input type="number" min="0" step="0.01" value={addAmount} onChange={e => setAddAmount(e.target.value)} placeholder="Amount ($)" className={inputCls} style={inputStyle} />
              <button onClick={() => applyAction('add_balance', { amount: parseFloat(addAmount) || 0 })} disabled={saving || !addAmount} className={btnPrimary} style={{ background: '#2dd4a0' }}>
                Add
              </button>
            </div>
          </ActionCard>

          {/* Password Reset */}
          <ActionCard title="Reset Password" icon={KeyRound} accent="#f59e0b">
            <div className="flex gap-2">
              <input type="text" value={newPassword} onChange={e => setNewPassword(e.target.value)} placeholder="New password (min 6 chars)" className={inputCls} style={inputStyle} />
              <button onClick={() => { applyAction('reset_password', { newPassword }); setNewPassword('') }} disabled={saving || newPassword.length < 6} className={btnPrimary} style={{ background: '#2dd4a0' }}>
                Reset
              </button>
            </div>
          </ActionCard>

          {/* Subscription */}
          <ActionCard title="Subscription" icon={Crown} accent="#2dd4a0">
            <div className="space-y-2">
              <div className="flex gap-2">
                <select value={subPlan} onChange={e => setSubPlan(e.target.value)} className={inputCls} style={inputStyle}>
                  <option value="basic">Basic</option>
                  <option value="pro">Pro</option>
                  <option value="elite">Elite</option>
                </select>
                <input type="number" min="1" value={subDays} onChange={e => setSubDays(e.target.value)} placeholder="Days" className={inputCls + ' !w-20'} style={inputStyle} />
              </div>
              <div className="flex gap-2">
                <button onClick={() => applyAction('grant_subscription', { plan: subPlan, days: parseInt(subDays) })} disabled={saving} className={btnPrimary + ' flex-1'} style={{ background: '#2dd4a0' }}>Grant</button>
                <button onClick={() => applyAction('revoke_subscription')} disabled={saving || !user.subscription_type} className="flex-1 h-9 rounded-lg text-sm font-medium transition-all disabled:opacity-40" style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)', color: '#ef4444' }}>
                  Revoke
                </button>
              </div>
            </div>
          </ActionCard>

          {/* Partnership */}
          <ActionCard title="Partnership" icon={Handshake} accent="#a78bfa">
            <div className="space-y-2">
              <div className="flex gap-2">
                <select value={partPlan} onChange={e => setPartPlan(e.target.value)} className={inputCls} style={inputStyle}>
                  <option value="partner">Partner</option>
                  <option value="premium_partner">Premium Partner</option>
                </select>
                <input type="number" min="1" value={partDays} onChange={e => setPartDays(e.target.value)} placeholder="Days" className={inputCls + ' !w-20'} style={inputStyle} />
              </div>
              <div className="flex gap-2">
                <button onClick={() => applyAction('grant_partnership', { plan: partPlan, days: parseInt(partDays) })} disabled={saving} className={btnPrimary + ' flex-1'} style={{ background: '#2dd4a0' }}>Grant</button>
                <button onClick={() => applyAction('revoke_partnership')} disabled={saving || !user.partnership_type} className="flex-1 h-9 rounded-lg text-sm font-medium transition-all disabled:opacity-40" style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)', color: '#ef4444' }}>
                  Revoke
                </button>
              </div>
            </div>
          </ActionCard>

          {/* Account Control */}
          <ActionCard title="Account Control" icon={Shield} accent="#3b82f6">
            <div className="flex gap-2">
              <button
                onClick={() => applyAction('toggle_active', { value: true })}
                disabled={saving || user.is_active}
                className="flex-1 h-9 rounded-lg text-sm font-medium transition-all disabled:opacity-40"
                style={{ background: 'rgba(34,197,94,0.08)', border: '1px solid rgba(34,197,94,0.2)', color: '#22c55e' }}
              >
                <span className="flex items-center justify-center gap-1.5"><Check className="h-3.5 w-3.5" /> Activate</span>
              </button>
              <button
                onClick={() => applyAction('toggle_active', { value: false })}
                disabled={saving || !user.is_active}
                className="flex-1 h-9 rounded-lg text-sm font-medium transition-all disabled:opacity-40"
                style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)', color: '#ef4444' }}
              >
                <span className="flex items-center justify-center gap-1.5"><Ban className="h-3.5 w-3.5" /> Ban</span>
              </button>
            </div>
          </ActionCard>

          {/* Delete User */}
          <ActionCard title="Danger Zone" icon={Trash2} accent="#ef4444">
            <p className="text-xs mb-3" style={{ color: 'rgba(255,255,255,0.3)' }}>Permanently delete this user account. This cannot be undone.</p>
            <button
              onClick={() => { if (confirm(`Delete user "${user.username}"? This cannot be undone.`)) applyAction('delete_user') }}
              disabled={saving}
              className="w-full h-9 rounded-lg text-sm font-semibold transition-all disabled:opacity-40"
              style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)', color: '#ef4444' }}
            >
              <span className="flex items-center justify-center gap-1.5"><Trash2 className="h-3.5 w-3.5" /> Delete User</span>
            </button>
          </ActionCard>
        </div>
      </div>
    </AdminLayout>
  )
}
