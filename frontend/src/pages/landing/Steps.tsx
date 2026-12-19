import { useRef } from 'react'
import { clamp, useScrollScene, useStill } from './useScrollScene'

const STEPS = [
  ['Create your account', 'Sign up as a patient, or register your medical center.'],
  ['Book or manage', 'Patients book appointments. Clinics manage doctors and schedules.'],
  ['Join and follow', 'Join the live queue and get updates as it moves.'],
  ['Walk in on time', 'Arrive when your turn is close and skip the unnecessary wait.'],
]

/** Four stops on one line. The line fills, and each stop lights up, as you scroll through. */
export default function Steps() {
  const section = useRef<HTMLElement>(null)
  const stops = useRef<(HTMLLIElement | null)[]>([])
  const still = useStill()

  useScrollScene(section, (p) => {
    const reached = clamp((p - 0.28) / 0.3) * (STEPS.length - 1)
    stops.current.forEach((stop, i) => {
      if (!stop) return
      stop.style.setProperty('--fill', String(clamp(reached - i)))
      stop.classList.toggle('is-on', reached >= i - 0.02)
    })
  }, { still, mode: 'pass' })

  return (
    <section id="how-it-works" ref={section} className="mq-steps">
      <div className="mq-aurora" aria-hidden="true"><b /><b /><b /></div>
      <h2>Up and running in four steps</h2>
      <ol>
        {STEPS.map(([title, body], i) => (
          <li key={title} ref={(node) => { stops.current[i] = node }}>
            <span aria-hidden="true">{i + 1}</span>
            <div><h3>{title}</h3><p>{body}</p></div>
          </li>
        ))}
      </ol>
    </section>
  )
}
