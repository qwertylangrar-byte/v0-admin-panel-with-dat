import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Admin Panel — ROLF OTP',
  description: 'ROLF OTP Admin Panel',
  robots: 'noindex,nofollow',
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
