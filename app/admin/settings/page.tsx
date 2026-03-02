'use client'

import { AdminLayout } from '@/components/admin-sidebar'
import { Shield, Info, Settings, AlertTriangle } from 'lucide-react'

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between py-2.5 border-b border-white/[0.04] last:border-0">
      <span className="text-[12px] text-white/35">{label}</span>
      <span className="text-[12px] text-white/70 font-medium">{value}</span>
    </div>
  )
}

export default function AdminSettingsPage() {
  return (
    <AdminLayout>
      <div className="p-8 max-w-2xl">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-xl font-bold text-white tracking-tight">Settings</h1>
          <p className="text-[13px] text-white/30 mt-0.5">Admin panel configuration and system info</p>
        </div>

        <div className="space-y-3">
          {/* Security */}
          <div className="rounded-xl bg-[#0d0d0d] border border-white/[0.06] p-5">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-7 h-7 rounded-lg bg-[#8b5cf6]/10 border border-[#8b5cf6]/20 flex items-center justify-center">
                <Shield className="h-3.5 w-3.5 text-[#8b5cf6]" />
              </div>
              <h3 className="text-[13px] font-semibold text-white">Security</h3>
            </div>
            <div className="space-y-2.5 text-[12px] text-white/40">
              <p>Admin sessions expire after <span className="text-white/70 font-medium">8 hours</span>.</p>
              <p>
                To change the admin password, set the{' '}
                <code className="text-[#2dd4a0] bg-[#2dd4a0]/[0.08] px-1.5 py-0.5 rounded text-[11px] font-mono">ADMIN_PASSWORD</code>
                {' '}environment variable and redeploy.
              </p>
              <p>All admin actions are logged in the Activity Log.</p>
            </div>
          </div>

          {/* System Info */}
          <div className="rounded-xl bg-[#0d0d0d] border border-white/[0.06] p-5">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-7 h-7 rounded-lg bg-[#3b82f6]/10 border border-[#3b82f6]/20 flex items-center justify-center">
                <Info className="h-3.5 w-3.5 text-[#3b82f6]" />
              </div>
              <h3 className="text-[13px] font-semibold text-white">System Info</h3>
            </div>
            <div>
              <InfoRow label="Database"       value="Neon PostgreSQL" />
              <InfoRow label="Authentication" value="bcryptjs + HttpOnly cookies" />
              <InfoRow label="User sessions"  value="30 days" />
              <InfoRow label="Admin sessions" value="8 hours" />
              <InfoRow label="Framework"      value="Next.js 16 App Router" />
            </div>
          </div>

          {/* Credentials */}
          <div className="rounded-xl bg-[#0d0d0d] border border-white/[0.06] p-5">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-7 h-7 rounded-lg bg-[#f59e0b]/10 border border-[#f59e0b]/20 flex items-center justify-center">
                <Settings className="h-3.5 w-3.5 text-[#f59e0b]" />
              </div>
              <h3 className="text-[13px] font-semibold text-white">Admin Credentials</h3>
            </div>
            <div className="text-[12px] text-white/40 space-y-2">
              <p>
                Default username:{' '}
                <code className="text-white/70 font-mono bg-white/[0.05] px-1.5 py-0.5 rounded text-[11px]">admin</code>
              </p>
              <p>
                Set password via{' '}
                <code className="text-[#2dd4a0] bg-[#2dd4a0]/[0.08] px-1.5 py-0.5 rounded text-[11px] font-mono">ADMIN_PASSWORD</code>
                {' '}env var (defaults to{' '}
                <code className="text-white/50 font-mono text-[11px]">admin123</code>
                ).
              </p>
            </div>
          </div>

          {/* Warning */}
          <div className="rounded-xl bg-[#f59e0b]/[0.04] border border-[#f59e0b]/[0.12] p-4 flex items-start gap-3">
            <AlertTriangle className="h-4 w-4 text-[#f59e0b]/60 flex-shrink-0 mt-0.5" />
            <p className="text-[12px] text-[#f59e0b]/60">
              Change the default password before deploying to production to prevent unauthorized access.
            </p>
          </div>
        </div>
      </div>
    </AdminLayout>
  )
}
