import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Menu, X } from 'lucide-react'
import ClosingCta from './landing/ClosingCta'
import Features from './landing/Features'
import Showcase, { StillShowcase } from './landing/Showcase'
import Steps from './landing/Steps'
import { useStill } from './landing/useScrollScene'
import { useSmoothWheel } from './landing/useSmoothWheel'
import './landing/landing.css'

const FONT_URL = 'https://fonts.googleapis.com/css2?family=Onest:wght@400..800&display=swap'

const NAV = [
  ['patients', 'For patients'],
  ['clinics', 'For clinics'],
  ['doctors', 'For doctors'],
  ['how-it-works', 'How it works'],
  ['solutions', 'Features'],
  ['contact', 'Contact'],
]

export default function LandingPage() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [active, setActive] = useState('')
  const still = useStill()
  useSmoothWheel(!still && !menuOpen)
  const behavior: ScrollBehavior = still ? 'auto' : 'smooth'

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 18)
      /* The current section is the last one whose top has passed the upper part of the screen. */
      const passed = NAV.filter(([id]) => (document.getElementById(id)?.getBoundingClientRect().top ?? Infinity) < window.innerHeight * 0.4)
      setActive(passed.at(-1)?.[0] ?? '')
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    if (!menuOpen) return
    const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') setMenuOpen(false) }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [menuOpen])

  const navTo = (id: string) => {
    setMenuOpen(false)
    document.getElementById(id)?.scrollIntoView({ behavior, block: 'start' })
  }
  const goHome = () => window.scrollTo({ top: 0, left: 0, behavior })

  return (
    <main className={still ? 'mq mq-still' : 'mq'}>
      <link rel="stylesheet" href={FONT_URL} />

      {menuOpen && <div className="mq-backdrop" onClick={() => setMenuOpen(false)} />}
      <header className={`mq-nav${scrolled || menuOpen ? ' is-solid' : ''}${menuOpen ? ' is-open' : ''}`}>
        <Link to="/" aria-label="MediQueue home" onClick={goHome}><img src="/logo.png" alt="MediQueue" /></Link>
        <nav className="mq-nav-links" aria-label="Main navigation">
          {NAV.map(([id, label]) => <button key={id} type="button" aria-current={active === id ? 'true' : undefined} onClick={() => navTo(id)}>{label}</button>)}
        </nav>
        <div className="mq-nav-actions">
          <Link to="/login" className="mq-nav-signin">Sign in</Link>
          <Link to="/register" className="mq-btn mq-btn-main mq-btn-small">Get started</Link>
        </div>
        <button
          type="button"
          className="mq-nav-toggle"
          onClick={() => setMenuOpen((open) => !open)}
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={menuOpen}
          aria-controls="mq-menu"
        >
          {menuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
        {menuOpen && (
          <nav id="mq-menu" className="mq-menu" aria-label="Mobile navigation">
            {NAV.map(([id, label]) => <button key={id} type="button" aria-current={active === id ? 'true' : undefined} onClick={() => navTo(id)}>{label}</button>)}
            <div className="mq-menu-account">
              <Link to="/register" className="mq-btn mq-btn-main">Create patient account</Link>
              <Link to="/login" className="mq-btn mq-btn-quiet">Patient sign in</Link>
              <Link to="/staff/login" className="mq-menu-staff">Staff portal</Link>
            </div>
          </nav>
        )}
      </header>

      {still ? <StillShowcase /> : <Showcase />}
      <Steps />
      <Features />
      <ClosingCta />

      <footer className="mq-footer">
        <div className="mq-footer-brand">
          <Link to="/" aria-label="MediQueue home" onClick={goHome}><img src="/logo.png" alt="MediQueue" /></Link>
          <p>Connecting patients, doctors and clinics through appointments and live queues.</p>
        </div>
        <nav aria-label="Explore">
          <b>Explore</b>
          {NAV.map(([id, label]) => <button key={id} type="button" onClick={() => navTo(id)}>{label}</button>)}
        </nav>
        <nav aria-label="Portals">
          <b>Portals</b>
          <Link to="/login">Patient sign in</Link>
          <Link to="/register">Create patient account</Link>
          <Link to="/staff/login">Staff and doctor portal</Link>
          <Link to="/staff/register/medical-center">Register a medical center</Link>
        </nav>
        <div className="mq-footer-end">
          <span>© 2026 MediQueue. All rights reserved.</span>
          <span>Developed by <strong>TheInnoVibe</strong></span>
          <nav className="mq-footer-legal" aria-label="Legal"><Link to="/privacy">Privacy</Link><Link to="/terms">Terms</Link></nav>
        </div>
      </footer>
    </main>
  )
}
