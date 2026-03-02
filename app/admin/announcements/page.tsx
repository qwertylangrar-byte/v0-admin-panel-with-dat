'use client'

import { useState, useEffect } from 'react'
import { AdminLayout } from '@/components/admin-sidebar'
import { Megaphone, Plus, Trash2, Eye, EyeOff, AlertTriangle, Info, CheckCircle, Bell } from 'lucide-react'

interface Announcement {
  id: number
  title: string
  message: string
  type: string
  is_active: boolean
  created_at: string
}

const TYPE_CONFIG: Record<string, { color: string; icon: typeof Info; label: string }> = {
  info:    { color: '#3b82f6', icon: Info,           label: 'Info' },
  warning: { color: '#f59e0b', icon: AlertTriangle,  label: 'Warning' },
  success: { color: '#22c55e', icon: CheckCircle,    label: 'Success' },
  update:  { color: '#a78bfa', icon: Bell,           label: 'Update' },
}

export default function AnnouncementsPage() {
  const [items, setItems] = useState<Announcement[]>([])
  const [loading, setLoading] = useState(true)
  const [title, setTitle] = useState('')
  const [message, setMessage] = useState('')
  const [type, setType] = useState('info')
  const [creating, setCreating] = useState(false)
  const [showForm, setShowForm] = useState(false)

  const load = () => {
    fetch('/api/admin/announcements', { credentials: 'include' })
      .then(r => { if (r.status === 401) { window.location.href = '/admin/login'; return null } return r.json() })
      .then(d => { if (d?.announcements) setItems(d.announcements) })
      .catch(() => {})
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  const handleCreate = async () => {
    if (!title.trim() || !message.trim()) return
    setCreating(true)
    await fetch('/api/admin/announcements', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ title: title.trim(), message: message.trim(), type }),
    })
    setTitle(''); setMessage(''); setType('info'); setShowForm(false); setCreating(false)
    load()
  }

  const toggle = async (id: number, active: boolean) => {
    await fetch('/api/admin/announcements', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ id, is_active: !active }),
    })
    load()
  }

  const remove = async (id: number) => {
    if (!confirm('Delete this announcement?')) return
    await fetch('/api/admin/announcements', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ id }),
    })
    load()
  }

  return (
    <AdminLayout>
      <div className="p-6 md:p-8 max-w-5xl">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-white tracking-tight">Announcements</h1>
            <p className="text-sm mt-1" style={{ color: 'rgba(255,255,255,0.4)' }}>Broadcast messages to all users</p>
          </div>
          <button
            onClick={() => setShowForm(!showForm)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-black transition-all hover:opacity-90"
            style={{ background: '#2dd4a0' }}
          >
            <Plus className="h-4 w-4" />
            New Announcement
          </button>
        </div>

        {/* Create Form */}
        {showForm && (
          <div className="rounded-2xl p-6 mb-8" style={{ background: '#0d0d0d', border: '1px solid rgba(255,255,255,0.06)' }}>
            <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
              <Megaphone className="h-4 w-4" style={{ color: '#2dd4a0' }} />
              Create Announcement
            </h3>
            <div className="grid gap-4">
              <div>
                <label className="block text-xs font-medium mb-1.5" style={{ color: 'rgba(255,255,255,0.5)' }}>Title</label>
                <input
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  placeholder="Announcement title..."
                  className="w-full px-4 py-3 rounded-xl text-sm text-white placeholder:text-white/20 outline-none focus:ring-1"
                  style={{ background: '#050505', border: '1px solid rgba(255,255,255,0.08)', focusRing: '#2dd4a0' } as React.CSSProperties}
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1.5" style={{ color: 'rgba(255,255,255,0.5)' }}>Message</label>
                <textarea
                  value={message}
                  onChange={e => setMessage(e.target.value)}
                  placeholder="Write your message..."
                  rows={3}
                  className="w-full px-4 py-3 rounded-xl text-sm text-white placeholder:text-white/20 outline-none resize-none focus:ring-1"
                  style={{ background: '#050505', border: '1px solid rgba(255,255,255,0.08)' }}
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1.5" style={{ color: 'rgba(255,255,255,0.5)' }}>Type</label>
                <div className="flex gap-2">
                  {Object.entries(TYPE_CONFIG).map(([key, cfg]) => (
                    <button
                      key={key}
                      onClick={() => setType(key)}
                      className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium transition-all"
                      style={{
                        background: type === key ? `${cfg.color}15` : '#050505',
                        border: `1px solid ${type === key ? cfg.color + '40' : 'rgba(255,255,255,0.08)'}`,
                        color: type === key ? cfg.color : 'rgba(255,255,255,0.4)',
                      }}
                    >
                      <cfg.icon className="h-3 w-3" />
                      {cfg.label}
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex gap-3 pt-2">
                <button
                  onClick={handleCreate}
                  disabled={creating || !title.trim() || !message.trim()}
                  className="px-5 py-2.5 rounded-xl text-sm font-semibold text-black transition-all hover:opacity-90 disabled:opacity-40"
                  style={{ background: '#2dd4a0' }}
                >
                  {creating ? 'Publishing...' : 'Publish'}
                </button>
                <button
                  onClick={() => setShowForm(false)}
                  className="px-5 py-2.5 rounded-xl text-sm font-medium transition-all"
                  style={{ color: 'rgba(255,255,255,0.4)', border: '1px solid rgba(255,255,255,0.08)' }}
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}

        {/* List */}
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="w-6 h-6 border-2 border-white/10 border-t-white/60 rounded-full animate-spin" />
          </div>
        ) : items.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 rounded-2xl" style={{ background: '#0d0d0d', border: '1px solid rgba(255,255,255,0.06)' }}>
            <Megaphone className="h-10 w-10 mb-3" style={{ color: 'rgba(255,255,255,0.15)' }} />
            <p className="text-sm" style={{ color: 'rgba(255,255,255,0.3)' }}>No announcements yet</p>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {items.map(a => {
              const cfg = TYPE_CONFIG[a.type] || TYPE_CONFIG.info
              const Icon = cfg.icon
              return (
                <div
                  key={a.id}
                  className="rounded-2xl p-5 transition-all"
                  style={{
                    background: '#0d0d0d',
                    border: `1px solid ${a.is_active ? cfg.color + '20' : 'rgba(255,255,255,0.06)'}`,
                    opacity: a.is_active ? 1 : 0.5,
                  }}
                >
                  <div className="flex items-start gap-4">
                    <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 mt-0.5" style={{ background: cfg.color + '15' }}>
                      <Icon className="h-4 w-4" style={{ color: cfg.color }} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="text-sm font-semibold text-white truncate">{a.title}</h3>
                        <span className="text-[10px] font-medium px-2 py-0.5 rounded-full flex-shrink-0" style={{ background: cfg.color + '15', color: cfg.color }}>
                          {cfg.label}
                        </span>
                        {!a.is_active && (
                          <span className="text-[10px] font-medium px-2 py-0.5 rounded-full flex-shrink-0" style={{ background: 'rgba(255,255,255,0.05)', color: 'rgba(255,255,255,0.3)' }}>
                            Hidden
                          </span>
                        )}
                      </div>
                      <p className="text-xs leading-relaxed mb-2" style={{ color: 'rgba(255,255,255,0.4)' }}>{a.message}</p>
                      <span className="text-[10px] font-mono" style={{ color: 'rgba(255,255,255,0.2)' }}>
                        {new Date(a.created_at).toLocaleString('en-US')}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 flex-shrink-0">
                      <button
                        onClick={() => toggle(a.id, a.is_active)}
                        className="p-2 rounded-lg transition-all hover:bg-white/5"
                        title={a.is_active ? 'Hide' : 'Show'}
                      >
                        {a.is_active ? (
                          <EyeOff className="h-3.5 w-3.5" style={{ color: 'rgba(255,255,255,0.3)' }} />
                        ) : (
                          <Eye className="h-3.5 w-3.5" style={{ color: '#2dd4a0' }} />
                        )}
                      </button>
                      <button
                        onClick={() => remove(a.id)}
                        className="p-2 rounded-lg transition-all hover:bg-red-500/10"
                      >
                        <Trash2 className="h-3.5 w-3.5" style={{ color: '#ef4444' }} />
                      </button>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </AdminLayout>
  )
}
