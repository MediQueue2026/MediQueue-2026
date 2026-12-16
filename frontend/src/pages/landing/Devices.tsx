import type { ReactNode } from 'react'
import { Bell, CalendarDays, Check, ClipboardList, Clock, Home, Settings, Stethoscope, Ticket, Users } from 'lucide-react'

/**
 * The product's own screens, drawn in markup so they stay sharp at any size.
 * They share one queue: `serving` is the token being called, and every device follows it.
 */
const FIRST = 19
const YOURS = 24
const PEOPLE = ['Ruwan Fernando', 'Fathima Rizwan', 'Nimal Perera', 'Kavitha Rajan', 'Dilani Jayasuriya', 'Tharushi Silva', 'Imran Cassim', 'Sanduni Alwis', 'Arjun Nathan', 'Malini Gomes']

export type Serving = { serving: number }

const token = (n: number) => `A${n}`
const person = (n: number) => PEOPLE[(n - FIRST) % PEOPLE.length]

/** Re-mounts when the token changes so the new number rolls in. */
function Token({ n }: { n: number }) {
  return <b className="sc-token"><span key={n}>{token(n)}</span></b>
}

function Slab({ className, children, depth = 4 }: { className: string; children: ReactNode; depth?: number }) {
  return (
    <div className={`dv ${className}`}>
      {Array.from({ length: depth }, (_, i) => (
        <i key={i} className="dv-edge" style={{ transform: `translateZ(${-(i + 1) * 0.42}em)` }} />
      ))}
      <div className="dv-glass">{children}</div>
    </div>
  )
}

export function Laptop({ serving }: Serving) {
  return (
    <div className="dv dv-laptop">
      <div className="dv-deck"><i className="dv-keys" /><i className="dv-pad" /></div>
      <div className="dv-lid">
        <i className="dv-edge" style={{ transform: 'translateZ(-.5em)' }} />
        <div className="dv-glass">
          <div className="sc sc-desk">
            <aside>
              <img src="/logo.png" alt="" />
              <span className="is-on"><Ticket />Live queue</span>
              <span><CalendarDays />Appointments</span>
              <span><Users />Patients</span>
              <span><Stethoscope />Doctors</span>
              <span><Settings />Settings</span>
            </aside>
            <div className="sc-desk-main">
              <header><h4>Reception Desk</h4><span>City Care Medical Center</span></header>
              <div className="sc-stats">
                <div><small>Issued today</small><b>46</b></div>
                <div><small>Doctors on duty</small><b>3/4</b></div>
                <div><small>Waiting</small><b>{Math.max(1, 28 - serving)}</b></div>
                <div><small>Completed</small><b>{serving + 12}</b></div>
              </div>
              <div className="sc-desk-cols">
                <div className="sc-now">
                  <small>Now serving in Room 03</small>
                  <Token n={serving} />
                  <span>{person(serving)}</span>
                  <em><Bell />Call next token</em>
                </div>
                <div className="sc-list">
                  <b>Up next for Dr. Aisha Patel</b>
                  {[1, 2, 3, 4, 5].map((ahead) => (
                    <p key={serving + ahead}><strong>{token(serving + ahead)}</strong><span>{person(serving + ahead)}</span><small>{ahead * 8} min</small></p>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export function Phone({ serving }: Serving) {
  const ahead = YOURS - serving
  return (
    <Slab className="dv-phone" depth={6}>
      <div className="sc sc-phone">
        <header><div><small>Good morning</small><h4>Tharushi</h4></div><Bell /></header>
        <div className={ahead > 0 ? 'sc-mine' : 'sc-mine is-turn'}>
          <small>Your live token</small>
          <b>{token(YOURS)}</b>
          <div>
            <span><small>Now serving</small><Token n={serving} /></span>
            <span><small>{ahead > 0 ? 'Ahead of you' : 'Go to'}</small><strong>{ahead > 0 ? ahead : 'Room 03'}</strong></span>
          </div>
        </div>
        <p className="sc-wait"><Clock />{ahead > 0 ? <>About <b>{ahead * 8} minutes</b> to go</> : <b>It's your turn now</b>}</p>
        <h5>Upcoming appointment</h5>
        <div className="sc-appt"><span>AP</span><div><b>Dr. Aisha Patel</b><small>General Medicine</small></div><strong>10:30</strong></div>
        <div className="sc-book"><CalendarDays />Book an appointment</div>
        <nav><Home /><CalendarDays /><ClipboardList /><Settings /></nav>
      </div>
    </Slab>
  )
}

export function Television({ serving }: Serving) {
  return (
    <div className="dv-tv-wrap">
      <i className="dv-tv-mount" />
      <Slab className="dv-tv" depth={4}>
        <div className="sc sc-tv">
          <header><b>City Care Medical Center</b><span>Dr. Aisha Patel, Room 03</span></header>
          <div className="sc-tv-now"><small>Now serving</small><Token n={serving} /><span>Please go in to Room 03</span></div>
          <div className="sc-tv-next">
            <small>Next in line</small>
            {[1, 2, 3, 4].map((ahead) => (
              <p key={serving + ahead}><b>{token(serving + ahead)}</b><span>{ahead * 8} min</span></p>
            ))}
          </div>
        </div>
      </Slab>
    </div>
  )
}

export function Tablet({ serving }: Serving) {
  return (
    <Slab className="dv-tablet" depth={4}>
      <div className="sc sc-doctor">
        <header><h4>Dr. Aisha Patel</h4><span><i />Online</span></header>
        <div className="sc-serving">
          <div><small>Currently serving</small><Token n={serving} /></div>
          <div className="sc-patient">
            <h4>{person(serving)}</h4>
            <p>Follow-up visit, last seen 1 month ago</p>
            <div><span>Medical history</span><span>2 reports</span><span>Prescription</span></div>
          </div>
        </div>
        <div className="sc-doctor-row">
          <div><small>Patients seen</small><b>{serving - 12}</b></div>
          <div><small>Remaining tokens</small><b>{Math.max(1, 28 - serving)}</b></div>
          <div><small>Average consult</small><b>8 min</b></div>
        </div>
        <footer><span className="is-done"><Check />Mark completed</span><span>Next token</span></footer>
      </div>
    </Slab>
  )
}
