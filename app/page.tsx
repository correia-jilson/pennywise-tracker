import type { Viewport } from 'next'
import Landing from '@/components/Landing'
import './landing.css'

export const viewport: Viewport = {
  themeColor: '#000000',
}

export default function Home() {
  return <Landing />
}
