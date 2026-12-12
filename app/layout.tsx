import type { Metadata } from 'next'
import { Inter, Instrument_Serif } from 'next/font/google'
import './globals.css'

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' })
const serif = Instrument_Serif({
  subsets: ['latin'],
  weight: '400',
  style: 'italic',
  variable: '--font-serif',
})

export const metadata: Metadata = {
  title: 'PennyWise — Know where every penny goes',
  description:
    'A calm expense tracker: daily spending trends, category breakdowns and month-over-month change in one dashboard.',
  keywords: [
    'expense tracker',
    'personal finance',
    'money management',
    'budgeting',
  ],
  icons: { icon: '/favicon.svg' },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className={`${inter.variable} ${serif.variable}`}>
      <body className={inter.className}>{children}</body>
    </html>
  )
}
