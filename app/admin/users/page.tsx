'use client'

import { useEffect, useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { AdminLayout } from '@/components/admin-sidebar'
import { Search, ChevronLeft, ChevronRight, ArrowRight, CheckCircle2, XCircle, Users } from 'lucide-react'

interface User {
  id: number
  username: string
  email: string
  balance: number
  subscription_type: string | null
  subscription_expires_at: string | null
  partnership_type: string | null
  is_active: boolean
  created_at: string
}

export default function AdminUsersPage() {
  const router = useRouter()
  const [users,   setUsers]   = useState<User[]>([])
  const [total,   setTotal]   = useState(0)
  const [page,    setPage]    = useState(1)
  const [pages,   setPages]   = useState(1)
  const [search,  setSearch]  = useState('')
  const [loading, setLoading] = useState(true)

  const fetchUsers = useCallback(async (p = 1, q = '') => {
    setLoading(true)
    const params = new URLSearchParams({ page: String(p), search: q })
    const res    = await fetch(`/api/admin/users?${params}`, { credentials: 'include' })
    if (res.status === 401) { window.location.href = '/admin/login'; return }
    const data   = await res.json()
    setUsers(data.users ?? [])
    setTotal(data.total ?? 0)
    setPage(data.page ?? 1)
    setPages(data.pages ?? 1)
    setLoading(false)
  }, [router])

  useEffect(() => { fetchUsers() }, [fetchUsers])

  const planColor: Record<string, string> = {
    basic: '#3b82f6', standard: '#8b5cf6', premium: '#f59e0b', lifetime: '#2dd4a0',
  }

  return (
    <AdminLayout>
      <div className="p-8 max-w-[1200px]">

        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-xl font-bold text-white tracking-tight">Users</h1>
            <p className="text-[13px] text-white/30 mt-0.5">{total} registered accounts</p>
          </div>
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/[0.04] border border-white/[0.06]">
            <Users className="h-3.5 w-3.5 text-white/30" />
            <span className="text-[12px] text-white/40 font-medium">{total} total</span>
          </div>
        </div>

        {/* Search */}
        <form
          onSubmit={e => { e.preventDefault(); setPage(1); fetchUsers(1, search) }}
          className="flex gap-2 mb-5"
        >
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-white/20" />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search by username or email..."
              className="w-full pl-9 pr-4 h-9 rounded-lg bg-[#0d0d0d] border border-white/[0.07] text-[13px] text-white placeholder:text-white/20 focus:outline-none focus:border-[#2dd4a0]/40 transition-colors"
            />
          </div>
          <button
            type="submit"
            className="px-4 h-9 rounded-lg text-[13px] font-semibold text-black bg-[#2dd4a0] hover:bg-[#25c090] transition-colors flex-shrink-0"
          >
            Search
          </button>
        </form>

        {/* Table */}
        <div className="rounded-xl bg-[#0d0d0d] border border-white/[0.06] overflow-hidden">
          {/* Table header */}
          <div className="grid grid-cols-[1.8fr_1fr_1.2fr_1fr_0.8fr_0.8fr_40px] gap-3 px-4 py-2.5 border-b border-white/[0.05]">
            {['User', 'Balance', 'Subscription', 'Partnership', 'Status', 'Joined', ''].map((h, i) => (
              <p key={i} className="text-[10px] font-semibold text-white/20 uppercase tracking-wider">{h}</p>
            ))}
          </div>

          {/* Rows */}
          <div className="divide-y divide-white/[0.03]">
            {loading ? (
              <div className="flex justify-center py-16">
                <div className="h-5 w-5 border-2 border-white/10 border-t-[#2dd4a0] rounded-full animate-spin" />
              </div>
            ) : users.length === 0 ? (
              <div className="flex flex-col items-center py-16 gap-2">
                <Users className="h-8 w-8 text-white/5" />
                <p className="text-[13px] text-white/20">No users found</p>
              </div>
            ) : users.map(user => (
              <div
                key={user.id}
                className="grid grid-cols-[1.8fr_1fr_1.2fr_1fr_0.8fr_0.8fr_40px] gap-3 px-4 py-3 items-center hover:bg-white/[0.02] transition-colors group"
              >
                {/* User */}
                <div className="min-w-0">
                  <p className="text-[13px] font-semibold text-white/80 truncate">{user.username}</p>
                  <p className="text-[11px] text-white/25 truncate mt-0.5">{user.email}</p>
                </div>

                {/* Balance */}
                <div>
                  <span className="text-[13px] font-semibold text-[#2dd4a0]">${Number(user.balance).toFixed(2)}</span>
                </div>

                {/* Subscription */}
                <div>
                  {user.subscription_type ? (
                    <div>
                      <span
                        className="inline-block text-[11px] font-semibold px-2 py-0.5 rounded-md capitalize"
                        style={{
                          color: planColor[user.subscription_type] ?? '#aaa',
                          background: `${planColor[user.subscription_type] ?? '#aaa'}15`,
                        }}
                      >
                        {user.subscription_type}
                      </span>
                      {user.subscription_expires_at && (
                        <p className="text-[10px] text-white/20 mt-1">
                          until {new Date(user.subscription_expires_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: '2-digit' })}
                        </p>
                      )}
                    </div>
                  ) : (
                    <span className="text-[12px] text-white/15">—</span>
                  )}
                </div>

                {/* Partnership */}
                <div>
                  {user.partnership_type ? (
                    <span className="inline-block text-[11px] font-semibold px-2 py-0.5 rounded-md bg-[#f59e0b]/10 text-[#f59e0b] capitalize">
                      {user.partnership_type}
                    </span>
                  ) : (
                    <span className="text-[12px] text-white/15">—</span>
                  )}
                </div>

                {/* Status */}
                <div>
                  {user.is_active ? (
                    <span className="inline-flex items-center gap-1 text-[11px] text-[#2dd4a0] font-medium">
                      <CheckCircle2 className="h-3 w-3" /> Active
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-[11px] text-red-400 font-medium">
                      <XCircle className="h-3 w-3" /> Banned
                    </span>
                  )}
                </div>

                {/* Joined */}
                <div>
                  <span className="text-[11px] text-white/25">
                    {new Date(user.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: '2-digit' })}
                  </span>
                </div>

                {/* Link */}
                <div>
                  <Link
                    href={`/admin/users/${user.id}`}
                    className="flex items-center justify-center w-7 h-7 rounded-lg bg-white/[0.04] text-white/20 hover:bg-white/[0.08] hover:text-white/60 transition-all opacity-0 group-hover:opacity-100"
                  >
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>

          {/* Pagination */}
          {pages > 1 && (
            <div className="flex items-center justify-between px-4 py-3 border-t border-white/[0.05]">
              <span className="text-[11px] text-white/25">Page {page} of {pages}</span>
              <div className="flex gap-1.5">
                <button
                  onClick={() => { const p = page - 1; setPage(p); fetchUsers(p, search) }}
                  disabled={page <= 1}
                  className="flex items-center justify-center w-7 h-7 rounded-lg bg-white/[0.04] border border-white/[0.06] text-white/30 hover:text-white/70 disabled:opacity-25 transition-all"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                </button>
                <button
                  onClick={() => { const p = page + 1; setPage(p); fetchUsers(p, search) }}
                  disabled={page >= pages}
                  className="flex items-center justify-center w-7 h-7 rounded-lg bg-white/[0.04] border border-white/[0.06] text-white/30 hover:text-white/70 disabled:opacity-25 transition-all"
                >
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  )
}
