import { useRef, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Laptop, Phone, Tablet, Television } from './Devices'
import { clamp, ease, lerp, useScrollScene } from './useScrollScene'

type Chapter = { id: string; title: string; body: string; points?: string[]; action?: ReactNode; tone: 'light' | 'dark'; side: 'center' | 'left' | 'right' }

const CHAPTERS: Chapter[] = [
  {
    id: 'home',
    tone: 'dark',
    side: 'center',
    title: 'Skip the waiting room',
    body: 'Patients book and follow their token from anywhere. Clinics run appointments, walk-ins and doctors from one screen.',
    action: (
      <>
        <Link to="/login?new=1" className="mq-btn mq-btn-main">Book an appointment</Link>
        <Link to="/staff/register/medical-center" className="mq-btn mq-btn-quiet">Register your clinic</Link>
      </>
    ),
  },
  {
    id: 'together',
    tone: 'light',
    side: 'center',
    title: 'One queue on every screen',
    body: 'Reception calls the next token, and the phone, the desk and the waiting room change together.',
  },
  {
    id: 'patients',
    tone: 'light',
    side: 'left',
    title: 'Patients wait where they like',
    body: 'Book a preferred doctor, join the queue before leaving home, and see how many people are ahead.',
    points: ['Real-time waiting estimates', 'WhatsApp and SMS updates', 'Every visit kept in one history'],
    action: <Link to="/register" className="mq-btn mq-btn-main">Create patient account</Link>,
  },
  {
    id: 'clinics',
    tone: 'light',
    side: 'right',
    title: 'Reception stays in control',
    body: 'Appointments and walk-ins share one live queue, across every doctor and schedule in your center.',
    points: ['Call, skip or delay in one step', 'Revenue and clinic performance', 'Fewer no-shows, shorter waits'],
    action: <Link to="/staff/register/medical-center" className="mq-btn mq-btn-main">Register your medical center</Link>,
  },
  {
    id: 'waiting-room',
    tone: 'dark',
    side: 'left',
    title: 'The waiting room knows who is next',
    body: 'Pair any TV with your clinic and it shows the token being called, the room to go to, and who follows.',
    points: ['Pairs with a short code', 'Updates as tokens are called'],
  },
  {
    id: 'doctors',
    tone: 'light',
    side: 'right',
    title: 'Doctors see one patient at a time',
    body: 'The current patient, their history and their reports, with the next token one tap away.',
    points: ['A focused daily schedule', 'Secure access to patient history', 'Less admin between patients'],
    action: <Link to="/staff/login" className="mq-btn mq-btn-main">Open doctor portal</Link>,
  },
]
const LAST = CHAPTERS.length - 1
/** Each chapter's background, from the app theme in index.css. It spreads from where the chapter's device stands. */
const FLOODS = [
  { color: '#4f46e5', x: 50, y: 50 },
  { color: '#eef0fd', x: 50, y: 70 },
  { color: '#dff5ee', x: 72, y: 52 },
  { color: '#eef0fd', x: 28, y: 52 },
  { color: '#0f766e', x: 72, y: 52 },
  { color: '#eef0fd', x: 28, y: 52 },
]

/** Scroll distance between chapters, in vh. Keep in step with `.mq-show` in landing.css. */
const STRIDE = 130

/* x in % of stage width, y in % of stage height, z in px, then rotateX, rotateY and scale. `null` is off stage. */
type Pose = [x: number, y: number, z: number, rx: number, ry: number, scale: number]
/** A device enters from, and leaves by, the wing on the side it stands on: negative x is left, the rest right. */
type Path = { poses: (Pose | null)[]; left?: Pose; right?: Pose }

function wide(): Record<string, Path> {
  return {
    laptop: {
      poses: [[-0.01, 29, -40, -14, 0, 0.82], [-0.01, 13, 0, -6, 0, 0.72], null, [-21, 0, 0, -9, 20, 0.78], null, null],
      left: [-92, 4, -300, -9, 64, 0.8],
    },
    phone: {
      poses: [[25, 24, 220, 4, -22, 0.74], [27, 16, 190, 0, -16, 0.72], [21, 4, 120, 4, -24, 1.18], null, null, null],
      right: [74, 10, 60, 2, -96, 1],
    },
    tv: {
      poses: [null, [-25, 2, -260, 0, 20, 0.72], null, null, [20, 2, 0, 2, -22, 0.76], null],
      left: [-88, 0, -400, 0, 64, 0.72], right: [92, 2, -300, 2, -64, 0.72],
    },
    tablet: {
      poses: [null, null, null, null, null, [-21, 3, 0, 5, 22, 0.9]],
      left: [-88, 6, -200, 6, 70, 0.9],
    },
  }
}

function narrow(width: number, height: number): Record<string, Path> {
  const unit = width * 0.0088
  const tall = clamp((height * 0.5) / (56 * unit), 1.1, 2.1)
  return {
    laptop: {
      poses: [[-0.01, 29, 0, -16, 0, 0.94], [-0.01, 20, 0, -8, 0, 0.84], null, [-0.01, 20, 0, -12, 14, 0.94], null, null],
      left: [-125, 22, -200, -8, 60, 0.9],
    },
    phone: {
      poses: [[27, 33, 260, 4, -22, 0.84], [23, 22, 260, 0, -16, 0.76], [0.01, 24, 0, 3, -20, tall], null, null, null],
      right: [112, 26, 40, 2, -90, (tall + 1) / 2],
    },
    tv: {
      poses: [null, [-14, -5, -160, 0, 14, 0.66], null, null, [0.01, 20, 0, 2, -14, 0.92], null],
      left: [-130, -5, -240, 0, 56, 0.7], right: [130, 20, -240, 2, -56, 0.9],
    },
    tablet: {
      poses: [null, null, null, null, null, [-0.01, 22, 0, 5, 14, 1.14]],
      left: [-125, 22, -160, 5, 66, 1.1],
    },
  }
}

/** Where a device is between two chapters; `null` while it has no part in either. */
function poseAt({ poses, left, right }: Path, position: number): Pose | null {
  const index = Math.min(LAST - 1, Math.floor(position))
  const start = poses[index]
  const end = poses[index + 1]
  const onStage = end ?? start
  if (!onStage) return null
  const wing = (onStage[0] < 0 ? left : right) ?? onStage
  /* Arrivals lead and departures trail, so the stage is never empty between chapters. */
  const t = start && end ? ease(position - index, 0.08, 0.92) : start ? ease(position - index, 0.14, 0.86) : ease(position - index, 0.1, 0.9)
  if ((!start && t === 0) || (!end && t === 1)) return null
  return (start ?? wing).map((value, i) => lerp(value, (end ?? wing)[i], t)) as Pose
}

function Copy({ title, body, points, action, first }: Chapter & { first?: boolean }) {
  const Heading = first ? 'h1' : 'h2'
  return (
    <>
      <Heading>{title}</Heading>
      <p>{body}</p>
      {points && <ul>{points.map((point) => <li key={point}>{point}</li>)}</ul>}
      {action && <div className="mq-actions">{action}</div>}
    </>
  )
}

const DEVICES = { laptop: Laptop, phone: Phone, tv: Television, tablet: Tablet }
type Name = keyof typeof DEVICES
const NAMES = Object.keys(DEVICES) as Name[]

export function StillShowcase() {
  const shown: (Name | null)[] = ['laptop', null, 'phone', 'laptop', 'tv', 'tablet']
  return (
    <>
      {CHAPTERS.map((chapter, i) => {
        const name = shown[i]
        if (!name) return null
        const Device = DEVICES[name]
        return (
          <section key={chapter.id} id={chapter.id} className={`mq-still-chapter is-${chapter.side} on-${chapter.tone}`} style={{ background: FLOODS[i].color }}>
            <div className="mq-still-copy"><Copy {...chapter} first={i === 0} /></div>
            <div className="mq-still-device" data-device={name} aria-hidden="true"><Device serving={20} /></div>
          </section>
        )
      })}
    </>
  )
}

/** One pinned stage. The devices travel between chapters instead of each chapter having its own. */
export default function Showcase() {
  const track = useRef<HTMLDivElement>(null)
  const devices = useRef<Partial<Record<Name, HTMLDivElement | null>>>({})
  const floods = useRef<(HTMLElement | null)[]>([])
  const copies = useRef<(HTMLElement | null)[]>([])
  const [serving, setServing] = useState(19)

  useScrollScene(track, (p) => {
    const position = p * LAST
    const width = window.innerWidth
    const height = window.innerHeight
    const paths = width < 820 ? narrow(width, height) : wide()

    for (const name of NAMES) {
      const node = devices.current[name]
      if (!node) continue
      const pose = poseAt(paths[name], position)
      node.style.visibility = pose ? 'visible' : 'hidden'
      if (!pose) continue
      const [x, y, z, rx, ry, scale] = pose
      node.style.transform =
        `translate3d(${(x / 100) * width}px, ${(y / 100) * height}px, ${z}px) rotateX(${rx}deg) rotateY(${ry}deg) scale(${scale})`
    }

    floods.current.forEach((flood, i) => {
      if (!flood || i === 0) return
      const spread = ease(position, i - 0.74, i - 0.3)
      flood.style.transform = `translate(-50%, -50%) scale(${spread})`
      flood.style.visibility = spread > 0 && position < i + 0.75 ? 'visible' : 'hidden'
    })
    copies.current.forEach((copy, i) => {
      if (!copy) return
      const offset = position - i
      const shown = 1 - ease(Math.abs(offset), 0.14, 0.33)
      copy.style.opacity = String(shown)
      copy.style.transform = `translate3d(0, ${-offset * 60}px, 0)`
      copy.style.pointerEvents = shown > 0.6 ? 'auto' : 'none'
    })

    setServing(19 + Math.floor(position + 0.1))
  }, { still: false })

  /* Keyboard users can reach a link in a chapter that is off stage: bring the chapter to them. */
  const bringIn = (i: number) => {
    const copy = copies.current[i]
    if (copy && Number(copy.style.opacity) < 0.6) document.getElementById(CHAPTERS[i].id)?.scrollIntoView({ block: 'start' })
  }

  return (
    <div ref={track} className="mq-show">
      {CHAPTERS.map(({ id }, i) => <span key={id} id={id} className="mq-anchor" style={{ top: `${i * STRIDE}vh` }} />)}
      <div className="mq-show-stage">
        <div className="mq-floods" aria-hidden="true">
          {FLOODS.map(({ color, x, y }, i) => (
            <i key={i} ref={(node) => { floods.current[i] = node }} style={{ background: color, left: `${x}%`, top: `${y}%` }} />
          ))}
        </div>
        <div className="mq-show-devices" aria-hidden="true">
          {NAMES.map((name) => {
            const Device = DEVICES[name]
            return <div key={name} ref={(node) => { devices.current[name] = node }} className="mq-show-device" data-device={name}><Device serving={serving} /></div>
          })}
        </div>
        {CHAPTERS.map((chapter, i) => (
          <section key={chapter.id} ref={(node) => { copies.current[i] = node }} className={`mq-show-copy is-${chapter.side} on-${chapter.tone}`} data-chapter={chapter.id} onFocus={() => bringIn(i)}>
            <Copy {...chapter} first={i === 0} />
          </section>
        ))}
      </div>
    </div>
  )
}
