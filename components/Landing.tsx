'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'

const VIDEO_SRC =
  'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261022_235442_c62146c2-3f2f-46c0-ab51-649a4aa26cf5.mp4'

const NAV = [
  { label: 'Overview', href: '/dashboard', d: '0.16s', kind: 'scale' },
  { label: 'Trends', href: '/dashboard#trends', d: '0.28s', kind: 'soft' },
  {
    label: 'Categories',
    href: '/dashboard#categories',
    d: '0.40s',
    kind: 'scale',
  },
  {
    label: 'Transactions',
    href: '/dashboard#transactions',
    d: '0.52s',
    kind: 'soft',
  },
]

/** Lets a CSS custom property ride along in a style prop. */
const delay = (d: string) => ({ '--d': d }) as React.CSSProperties

function Arrow() {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path
        d="M3 8h9.5M8.5 4l4 4-4 4"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export default function Landing() {
  const rootRef = useRef<HTMLDivElement>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const [menuOpen, setMenuOpen] = useState(false)
  const [videoReady, setVideoReady] = useState(false)

  // Release each element from its entrance animation once it finishes, and force
  // the final state if animations never run (so the page is never left blank).
  useEffect(() => {
    const root = rootRef.current
    if (!root) return
    const els = Array.from(root.querySelectorAll<HTMLElement>('.appear'))
    const done = (e: Event) =>
      (e.currentTarget as HTMLElement).classList.add('is-in')
    els.forEach(el => el.addEventListener('animationend', done, { once: true }))
    let raf2 = 0
    const raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(() => {
        const animating = els.some(el =>
          el
            .getAnimations?.()
            .some(a => a.playState === 'running' || a.playState === 'finished')
        )
        if (!animating) els.forEach(el => el.classList.add('is-in'))
      })
    })
    return () => {
      cancelAnimationFrame(raf1)
      cancelAnimationFrame(raf2)
      els.forEach(el => el.removeEventListener('animationend', done))
    }
  }, [])

  // The video may already be buffered before hydration.
  useEffect(() => {
    if ((videoRef.current?.readyState ?? 0) >= 2) setVideoReady(true)
  }, [])

  useEffect(() => {
    if (!menuOpen) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setMenuOpen(false)
    const mq = window.matchMedia('(min-width: 901px)')
    const onResize = () => mq.matches && setMenuOpen(false)
    document.addEventListener('keydown', onKey)
    mq.addEventListener('change', onResize)
    return () => {
      document.removeEventListener('keydown', onKey)
      mq.removeEventListener('change', onResize)
    }
  }, [menuOpen])

  return (
    <div ref={rootRef} className={`lp${menuOpen ? ' menu-open' : ''}`}>
      <div className="lp-grain" aria-hidden="true" />
      <div className="lp-media" aria-hidden="true">
        <video
          ref={videoRef}
          className={videoReady ? 'is-ready' : undefined}
          src={VIDEO_SRC}
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          onLoadedData={() => setVideoReady(true)}
        />
      </div>

      <div className="lp-page">
        <div className="lp-menu-backdrop" onClick={() => setMenuOpen(false)} />

        <header className="lp-header">
          <Link
            href="/"
            className="lp-logo appear appear--scale"
            style={delay('0.08s')}
            aria-label="PennyWise home"
          >
            <span className="lp-logo-mark">
              <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <path
                  d="M5 13V3h4.2a3.2 3.2 0 0 1 0 6.4H5"
                  stroke="#04140d"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </span>
            PennyWise
          </Link>

          <nav id="lp-nav" className="lp-nav" aria-label="Primary">
            {NAV.map(n => (
              <Link
                key={n.label}
                href={n.href}
                className={`appear appear--${n.kind}`}
                style={delay(n.d)}
                onClick={() => setMenuOpen(false)}
              >
                {n.label}
              </Link>
            ))}
          </nav>

          <div className="lp-header-end">
            <Link
              href="/dashboard"
              className="lp-btn lp-btn-solid appear appear--scale"
              style={delay('0.34s')}
            >
              Open dashboard
            </Link>
            <button
              type="button"
              className="lp-burger appear appear--scale"
              style={delay('0.34s')}
              aria-controls="lp-nav"
              aria-expanded={menuOpen}
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              onClick={() => setMenuOpen(o => !o)}
            >
              <span />
              <span />
              <span />
            </button>
          </div>
        </header>

        <main className="lp-hero">
          <div className="lp-copy">
            <p className="lp-badge appear appear--pop" style={delay('0.22s')}>
              <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M12 2.6c.55 0 .88.55 1.08 2.1.62 4.7 1.52 5.6 6.22 6.22 1.55.2 2.1.53 2.1 1.08s-.55.88-2.1 1.08c-4.7.62-5.6 1.52-6.22 6.22-.2 1.55-.53 2.1-1.08 2.1s-.88-.55-1.08-2.1c-.62-4.7-1.52-5.6-6.22-6.22C3.15 12.88 2.6 12.55 2.6 12s.55-.88 2.1-1.08c4.7-.62 5.6-1.52 6.22-6.22C11.12 3.15 11.45 2.6 12 2.6Z" />
              </svg>
              Personal finance, made calm
            </p>

            <h1>
              <span className="lp-line">
                <span className="appear appear--mask" style={delay('0.42s')}>
                  Know where every
                </span>
              </span>
              <span className="lp-line">
                <span className="appear appear--mask" style={delay('0.62s')}>
                  <em>penny</em> goes.
                </span>
              </span>
            </h1>

            <p
              className="lp-lede appear appear--soft"
              style={{ ...delay('0.82s'), animationDuration: '1.25s' }}
            >
              PennyWise turns scattered spending into a clear picture: daily
              trends, category breakdowns and month-over-month change, in one
              quiet dashboard.
            </p>

            <div className="lp-actions">
              <Link
                href="/dashboard"
                className="lp-btn lp-btn-solid appear appear--btn"
                style={delay('0.96s')}
              >
                Start tracking <Arrow />
              </Link>
              <Link
                href="/dashboard#trends"
                className="lp-btn lp-btn-ghost appear appear--side"
                style={delay('1.10s')}
              >
                See your trends
              </Link>
            </div>
          </div>
        </main>

        <ul className="lp-stats" aria-label="Highlights">
          <li className="lp-stat appear appear--stat" style={delay('1.12s')}>
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <rect
                x="2.5"
                y="2.5"
                width="19"
                height="19"
                rx="6"
                fill="rgba(255,255,255,0.08)"
                stroke="rgba(255,255,255,0.22)"
              />
              <rect
                x="7"
                y="12"
                width="2.4"
                height="5"
                rx="1.2"
                fill="#e8ece9"
              />
              <rect
                x="10.8"
                y="8.5"
                width="2.4"
                height="8.5"
                rx="1.2"
                fill="#34d399"
              />
              <rect
                x="14.6"
                y="10.5"
                width="2.4"
                height="6.5"
                rx="1.2"
                fill="#e8ece9"
              />
            </svg>
            7, 30 and 90-day spending trends
          </li>
          <li className="lp-stat appear appear--stat" style={delay('1.28s')}>
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <rect
                x="2.4"
                y="2.4"
                width="19.2"
                height="19.2"
                rx="6.2"
                fill="#fff"
              />
              <path
                d="M8 15.5l3-3 2 2 3.5-4"
                stroke="#0b0f0d"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M14 10.5h2.5V13"
                stroke="#0b0f0d"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            Month-over-month change at a glance
          </li>
          <li className="lp-stat appear appear--stat" style={delay('1.44s')}>
            <svg
              viewBox="0 0 40 22"
              style={{ width: 40 }}
              fill="none"
              aria-hidden="true"
            >
              <circle cx="10" cy="11" r="9" fill="#ef4444" />
              <circle
                cx="20"
                cy="11"
                r="9"
                fill="#3b82f6"
                stroke="#000"
                strokeWidth="1.5"
              />
              <circle
                cx="30"
                cy="11"
                r="9"
                fill="#10b981"
                stroke="#000"
                strokeWidth="1.5"
              />
              <path
                d="M26.5 11.2l2.3 2.3 4.2-4.6"
                stroke="#fff"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            Your categories, colors and icons
          </li>
        </ul>
      </div>
    </div>
  )
}
