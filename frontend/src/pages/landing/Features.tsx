import { useRef } from 'react'
import { Bell, CalendarCheck } from 'lucide-react'
import { ease, lerp, useScrollScene, useStill } from './useScrollScene'

const QUEUE = ['A17', 'A18', 'A19', 'A20', 'A21', 'A22', 'A23', 'A24']
const SERVING = 2
const SLOTS: [time: string, state?: 'taken' | 'picked'][] = [
  ['09:00', 'taken'], ['09:30'], ['10:00', 'taken'], ['10:30', 'picked'], ['11:00'], ['11:30'], ['14:00', 'taken'], ['14:30'], ['15:00'],
]
const WEEK: [day: string, patients: number][] = [['Mon', 38], ['Tue', 46], ['Wed', 41], ['Thu', 52], ['Fri', 58], ['Sat', 33]]
const BUSIEST = Math.max(...WEEK.map(([, patients]) => patients))

/** Each feature is shown with the piece of the product it describes. The pictures are examples, so they are hidden from screen readers. */
export default function Features() {
  const section = useRef<HTMLElement>(null)
  const panels = useRef<(HTMLElement | null)[]>([])
  const still = useStill()

  useScrollScene(section, () => {
    const view = window.innerHeight
    panels.current.forEach((panel) => {
      if (!panel) return
      /* offsetTop ignores the transform, so a tilted panel does not change its own progress. */
      const top = (section.current?.getBoundingClientRect().top ?? 0) + panel.offsetTop
      const up = still ? 1 : ease((view - top) / view, 0, 0.5)
      panel.style.transform = up === 1 ? 'none' : `perspective(1400px) translateY(${lerp(60, 0, up)}px) rotateX(${lerp(28, 0, up)}deg)`
    })
  }, { still, mode: 'pass' })

  const panel = (i: number) => (node: HTMLElement | null) => { panels.current[i] = node }

  return (
    <section id="solutions" ref={section} className="mq-features">
      <div className="mq-aurora" aria-hidden="true"><b /><b /><b /></div>
      <h2>Everything the day needs</h2>
      <div className="mq-panels">
        <article ref={panel(0)} className="mq-panel is-wide is-teal">
          <h3>Live queue</h3>
          <p>Digital tokens for walk-ins and appointments, with position and estimated wait.</p>
          <div className="mq-queue" aria-hidden="true">
            {QUEUE.map((token, i) => (
              <span key={token} className={i < SERVING ? 'is-done' : i === SERVING ? 'is-now' : undefined}>
                {token}{i === SERVING && <small>Now serving</small>}
              </span>
            ))}
          </div>
        </article>

        <article ref={panel(1)} className="mq-panel is-indigo">
          <h3>Appointments</h3>
          <p>Book, reschedule and cancel, while the clinic keeps a clear daily schedule.</p>
          <div className="mq-slots" aria-hidden="true">
            {SLOTS.map(([time, state]) => <span key={time} className={state && `is-${state}`}>{time}</span>)}
          </div>
        </article>

        <article ref={panel(2)} className="mq-panel is-mint">
          <h3>Patient messages</h3>
          <p>Appointment, queue and reminder notifications that reach people in time.</p>
          <div className="mq-messages" aria-hidden="true">
            <div><CalendarCheck size={20} /><span><b>Appointment booked</b>Dr. Aisha Patel, tomorrow at 10:30</span></div>
            <div><Bell size={20} /><span><b>Almost your turn</b>Token A24 is next for Room 03</span></div>
          </div>
        </article>

        <article ref={panel(3)} className="mq-panel is-wide is-indigo">
          <h3>Clinic insights</h3>
          <p>Patient volume, no-shows, waiting time, revenue and how busy each doctor is.</p>
          <div className="mq-week" aria-hidden="true">
            {WEEK.map(([day, patients]) => (
              <div key={day} className={patients === BUSIEST ? 'is-top' : undefined}>
                <b>{patients}</b><i style={{ height: `${(patients / BUSIEST) * 100}px` }} /><small>{day}</small>
              </div>
            ))}
          </div>
        </article>
      </div>
    </section>
  )
}
