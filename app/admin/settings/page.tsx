'use client'

import { AdminLayout } from '@/components/admin-sidebar'
import { Settings, Shield, Info } from 'lucide-react'

export default function AdminSettingsPage() {
  return (
    <AdminLayout>
      <div className="p-8 max-w-2xl">
        <div className="mb-6">
          <h1 className="text-2xl font-black text-white">Settings</h1>
          <p className="text-sm text-[#555] mt-1">Admin panel configuration</p>
        </div>

        <div className="space-y-4">
          <div className="rounded-xl border border-[#1e1e1e] bg-[#111] p-5">
            <div className="flex items-center gap-2 mb-4">
              <Shield className="h-4 w-4 text-[oklch(0.75_0.2_280)]" />
              <h3 className="text-sm font-semibold text-white">Security</h3>
            </div>
            <div className="space-y-3 text-sm text-[#888]">
              <p>Admin sessions expire after <span className="text-white font-medium">8 hours</span>.</p>
              <p>To change the admin password, set the <code className="text-[oklch(0.75_0.2_280)] bg-[#1a1a1a] px-1.5 py-0.5 rounded text-xs font-mono">ADMIN_PASSWORD</code> environment variable and restart.</p>
              <p>All admin actions are logged in the Activity Log.</p>
            </div>
          </div>

          <div className="rounded-xl border border-[#1e1e1e] bg-[#111] p-5">
            <div className="flex items-center gap-2 mb-4">
              <Info className="h-4 w-4 text-[oklch(0.65_0.2_200)]" />
              <h3 className="text-sm font-semibold text-white">System Info</h3>
            </div>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between py-2 border-b border-[#1a1a1a]">
                <span className="text-[#555]">Database</span>
                <span className="text-white">Neon PostgreSQL</span>
              </div>
              <div className="flex justify-between py-2 border-b border-[#1a1a1a]">
                <span className="text-[#555]">Auth</span>
                <span className="text-white">bcryptjs + HttpOnly cookies</span>
              </div>
              <div className="flex justify-between py-2 border-b border-[#1a1a1a]">
                <span className="text-[#555]">User sessions</span>
                <span className="text-white">30 days</span>
              </div>
              <div className="flex justify-between py-2">
                <span className="text-[#555]">Admin sessions</span>
                <span className="text-white">8 hours</span>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-[#1e1e1e] bg-[#111] p-5">
            <div className="flex items-center gap-2 mb-4">
              <Settings className="h-4 w-4 text-[oklch(0.75_0.18_78)]" />
              <h3 className="text-sm font-semibold text-white">Admin Credentials</h3>
            </div>
            <div className="text-sm text-[#888] space-y-2">
              <p>Default username: <span className="text-white font-mono">admin</span></p>
              <p>Default password is set via <code className="text-[oklch(0.75_0.2_280)] bg-[#1a1a1a] px-1.5 py-0.5 rounded text-xs font-mono">ADMIN_PASSWORD</code> env var (defaults to <code className="text-xs font-mono text-white">admin123</code>).</p>
              <p className="text-yellow-500/70 text-xs">Change the default password before deploying to production.</p>
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  )
}
