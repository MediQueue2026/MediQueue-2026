import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { Phone } from './Devices'
import { ease, lerp, useScrollScene, useStill } from './useScrollScene'

/** The phone from the showcase returns, and this time it is your turn. */
export default function ClosingCta() {
  const section = useRef<HTMLElement>(null)
  const phone = useRef<HTMLDivElement>(null)
  const still = useStill()

  useScrollScene(section, (p) => {
    if (!phone.current) return
    const up = ease(p, 0.1, 0.62)
    phone.current.style.transform = `translateY(${lerp(45, 0, up)}%) rotateX(${lerp(38, 4, up)}deg) rotateY(${lerp(-64, -16, up)}deg)`
  }, { still, mode: 'pass' })

  return (
    <section id="contact" ref={section} className="mq-cta">
      <div className="mq-cta-panel">
        <div>
          <h2>Your turn</h2>
          <p>Sign up and book your next visit today, or talk to our team about bringing MediQueue to your medical center.</p>
          <div className="mq-actions">
            <Link to="/register" className="mq-btn mq-btn-white">Create patient account</Link>
            <a href="mailto:theinnovibe@gmail.com" className="mq-btn mq-btn-ghost">Email our team</a>
          </div>
          <dl>
            <div><dt>Email</dt><dd>theinnovibe@gmail.com</dd></div>
            <div><dt>Based in</dt><dd>Sri Lanka</dd></div>
          </dl>
        </div>
        <div className="mq-cta-device" aria-hidden="true"><div ref={phone}><Phone serving={24} /></div></div>
      </div>
    </section>
  )
}
