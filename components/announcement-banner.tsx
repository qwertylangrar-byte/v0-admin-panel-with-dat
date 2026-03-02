'use client'

import { useState, useEffect } from 'react'
import { X, Info, AlertTriangle, CheckCircle, Bell } from 'lucide-react'

interface Announcement {
  id: number
  title: string
  message: string
  type: string
}

const TYPE_STYLES: Record<string, { bg: string; border: string; icon: typeof Info; color: string }> = {
  info:    { bg: 'rgba(59,130,246,0.08)',  border: 'rgba(59,130,246,0.2)',  icon: Info,          color: '#3b82f6' },
  warning: { bg: 'rgba(245,158,11,0.08)',  border: 'rgba(245,158,11,0.2)',  icon: AlertTriangle, color: '#f59e0b' },
  success: { bg: 'rgba(34,197,94,0.08)',   border: 'rgba(34,197,94,0.2)',   icon: CheckCircle,   color: '#22c55e' },
  update:  { bg: 'rgba(167,139,250,0.08)', border: 'rgba(167,139,250,0.2)', icon: Bell,          color: '#a78bfa' },
}

export function AnnouncementBanner() {
  const [items, setItems] = useState<Announcement[]>([])
  const [dismissed, setDismissed] = useState<number[]>([])

  useEffect(() => {
    fetch('/api/announcements')
      .then(r => r.json())
      .then(d => { if (Array.isArray(d)) setItems(d) })
      .catch(() => {})
  }, [])

  const visible = items.filter(a => !dismissed.includes(a.id))
  if (visible.length === 0) return null

  return (
    <div className="flex flex-col gap-2 mb-4">
      {visible.map(a => {
        const s = TYPE_STYLES[a.type] || TYPE_STYLES.info
        const Icon = s.icon
        return (
          <div
            key={a.id}
            className="flex items-start gap-3 px-4 py-3 rounded-xl"
            style={{ background: s.bg, border: `1px solid ${s.border}` }}
          >
            <Icon className="h-4 w-4 mt-0.5 flex-shrink-0" style={{ color: s.color }} />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold" style={{ color: s.color }}>{a.title}</p>
              <p className="text-xs mt-0.5" style={{ color: 'rgba(255,255,255,0.5)' }}>{a.message}</p>
            </div>
            <button onClick={() => setDismissed(p => [...p, a.id])} className="p-1 rounded-lg hover:bg-white/5 flex-shrink-0">
              <X className="h-3.5 w-3.5" style={{ color: 'rgba(255,255,255,0.3)' }} />
            </button>
          </div>
        )
      })}
    </div>
  )
}
