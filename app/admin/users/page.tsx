'use client'

import { useEffect, useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { AdminLayout } from '@/components/admin-sidebar'
import { Search, ChevronLeft, ChevronRight, ExternalLink, Check, X } from 'lucide-react'
import { Input } from '@/components/ui/input'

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
  const [users, setUsers] = useState<User[]>([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [pages, setPages] = useState(1)
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)

  const fetchUsers = useCallback(async (p = 1, q = '') => {
    setLoading(true)
    const params = new URLSearchParams({ page: String(p), search: q })
    const res = await fetch(`/api/admin/users?${params}`, { credentials: 'same-origin' })
    if (res.status === 401) { window.location.href = '/admin/login'; return }
    const data = await res.json()
    setUsers(data.users ?? [])
    setTotal(data.total ?? 0)
    setPage(data.page ?? 1)
    setPages(data.pages ?? 1)
    setLoading(false)
  }, [router])

  useEffect(() => { fetchUsers() }, [fetchUsers])

  return (
    <AdminLayout>
      <div className="p-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-black text-white">Users</h1>
            <p className="text-sm text-[#555] mt-1">{total} registered accounts</p>
          </div>
        </div>

        {/* Search */}
        <form onSubmit={(e) => { e.preventDefault(); setPage(1); fetchUsers(1, search) }} className="flex gap-3 mb-6">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#444]" />
            <Input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search by username or email..."
              className="pl-9 bg-[#111] border-[#2a2a2a] text-white placeholder:text-[#444] h-10"
            />
          </div>
          <button type="submit" className="px-4 h-10 rounded-lg text-sm font-medium text-white" style={{ background: 'linear-gradient(135deg, oklch(0.55 0.2 280) 0%, oklch(0.45 0.22 290) 100%)' }}>
            Search
          </button>
        </form>

        <div className="rounded-xl border border-[#1e1e1e] bg-[#111] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[#1e1e1e]">
                  <th className="text-left px-4 py-3 text-xs font-medium text-[#555]">User</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-[#555]">Balance</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-[#555]">Subscription</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-[#555]">Partnership</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-[#555]">Status</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-[#555]">Joined</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan={7} className="text-center py-12 text-[#333]">
                    <div className="flex justify-center"><div className="h-6 w-6 border-2 border-[#333] border-t-[oklch(0.55_0.2_280)] rounded-full animate-spin" /></div>
                  </td></tr>
                ) : users.length === 0 ? (
                  <tr><td colSpan={7} className="text-center py-12 text-[#444]">No users found</td></tr>
                ) : users.map(user => (
                  <tr key={user.id} className="border-b border-[#161616] hover:bg-white/[0.02] transition-colors">
                    <td className="px-4 py-3">
                      <p className="font-medium text-white">{user.username}</p>
                      <p className="text-[11px] text-[#444] mt-0.5">{user.email}</p>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-[oklch(0.75_0.18_78)] font-semibold">${Number(user.balance).toFixed(2)}</span>
                    </td>
                    <td className="px-4 py-3">
                      {user.subscription_type ? (
                        <div>
                          <span className="text-[oklch(0.72_0.18_158)] text-xs font-medium capitalize">{user.subscription_type}</span>
                          {user.subscription_expires_at && (
                            <p className="text-[10px] text-[#444] mt-0.5">until {new Date(user.subscription_expires_at).toLocaleDateString()}</p>
                          )}
                        </div>
                      ) : <span className="text-[#333] text-xs">None</span>}
                    </td>
                    <td className="px-4 py-3">
                      {user.partnership_type
                        ? <span className="text-[oklch(0.75_0.2_280)] text-xs font-medium capitalize">{user.partnership_type}</span>
                        : <span className="text-[#333] text-xs">None</span>}
                    </td>
                    <td className="px-4 py-3">
                      {user.is_active
                        ? <span className="inline-flex items-center gap-1 text-[oklch(0.72_0.18_158)] text-xs"><Check className="h-3 w-3" /> Active</span>
                        : <span className="inline-flex items-center gap-1 text-red-400 text-xs"><X className="h-3 w-3" /> Banned</span>}
                    </td>
                    <td className="px-4 py-3 text-xs text-[#444]">{new Date(user.created_at).toLocaleDateString()}</td>
                    <td className="px-4 py-3">
                      <Link href={`/admin/users/${user.id}`} className="inline-flex items-center gap-1 text-xs text-[#555] hover:text-white transition-colors">
                        <ExternalLink className="h-3.5 w-3.5" /> View
                      </Link>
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
                <button onClick={() => { const p = page - 1; setPage(p); fetchUsers(p, search) }} disabled={page <= 1} className="p-1.5 rounded bg-[#1a1a1a] border border-[#2a2a2a] text-[#555] hover:text-white disabled:opacity-30 transition-colors">
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button onClick={() => { const p = page + 1; setPage(p); fetchUsers(p, search) }} disabled={page >= pages} className="p-1.5 rounded bg-[#1a1a1a] border border-[#2a2a2a] text-[#555] hover:text-white disabled:opacity-30 transition-colors">
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  )
}
