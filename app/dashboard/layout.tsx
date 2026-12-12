import type { Metadata, Viewport } from 'next'

export const metadata: Metadata = {
  title: 'Dashboard — PennyWise',
}

export const viewport: Viewport = {
  themeColor: '#f8fafc',
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return children
}
