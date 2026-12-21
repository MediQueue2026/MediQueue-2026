import { useRef, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Laptop, Phone, Tablet, Television } from './Devices'
import heroPhoto from './hero-reception.jpg'
import { clamp, ease, lerp, useScrollScene } from './useScrollScene'

type Chapter = { id: string; title: string; body: string; points?: string[]; action?: ReactNode; tone: 'light' | 'dark'; side: 'center' | 'left' | 'right' }

const CHAPTERS: Chapter[] = [
  {
    id: 'reception',
    tone: 'light',
    side: 'center',
    title: 'Every visit starts at reception',
    body: 'Appointments, walk-ins and the live queue meet on one screen at the front desk.',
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

const HERO = {
  title: 'Queue management for medical centers',
  body: 'Patients book online, get a live token and arrive when it is their turn. Your center runs appointments, walk-ins and doctors from one screen.',
  action: (
    <>
      <Link to="/staff/register/medical-center" className="mq-btn mq-btn-main">Register your medical center</Link>
      <Link to="/login?new=1" className="mq-btn mq-btn-quiet">Book an appointment</Link>
    </>
  ),
}

/** The reception photo: its size in pixels, and the centre and height of the monitor on the desk, as fractions of it. */
const PHOTO = { width: 2164, height: 726, monitorX: 0.735, monitorY: 0.671, monitorHeight: 0.16 }

/** Where the photo sits on a stage of this size: it covers the stage, centred, as the hero always showed it. */
function photoBox(width: number, height: number) {
  const ratio = PHOTO.width / PHOTO.height
  const h = Math.max(height, width / ratio)
  const w = h * ratio
  const left = (width - w) / 2
  const top = (height - h) / 2
  return { w, h, left, top, monitorX: left + PHOTO.monitorX * w, monitorY: top + PHOTO.monitorY * h }
}

/** Each chapter's background, from the app theme in index.css. It spreads from where the chapter's device stands. */
const FLOODS = [
  { color: '#eef0fd', x: 50, y: 50 },
  { color: 'radial-gradient(ellipse at 72% 18%, #cbd4ff 0%, #aeb9f3 28%, #747fc7 68%, #35416e 100%)', x: 50, y: 70 },
  { color: 'radial-gradient(ellipse at 76% 14%, #b7eee0 0%, #76cdbb 30%, #278e83 66%, #145c60 100%)', x: 72, y: 52 },
  { color: 'radial-gradient(ellipse at 24% 16%, #e1e5ff 0%, #b8c0f5 32%, #777fc8 68%, #3d467b 100%)', x: 28, y: 52 },
  { color: 'radial-gradient(ellipse at 74% 12%, #64c9b6 0%, #168b7e 31%, #0b625f 68%, #103d4a 100%)', x: 72, y: 52 },
  { color: 'radial-gradient(ellipse at 24% 12%, #e1e6ff 0%, #b6c0f4 32%, #757fc8 69%, #343d70 100%)', x: 28, y: 52 },
]

/** Scroll distance between chapters, and for the dive into the photo before them, in vh. Keep in step with `.mq-show` in landing.css. */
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

/** Phones: the space between a chapter's text and its devices, and the least space below them, in px. */
const COPY_GAP = 28
const FOOT = 24
/** How far the devices of each chapter reach above and below their anchor on phones, in `unit`s. The first of the pair starts at the text. */
const REACH = { reception: [32, 57], together: [18, 94], phone: [28, 29], clinics: [35, 61], tv: [32, 33], tablet: [33, 34] }

/**
 * Phones stack the text over the devices. Text length varies, so each device is placed from the bottom of its own text
 * (`copies`, in px), and the pair moves down together (`shifts`) to share out the height that is left.
 */
function narrow(width: number, height: number, copies: number[]): { paths: Record<string, Path>; shifts: number[] } {
  const unit = width * 0.0088
  const tall = clamp((height - copies[2] - COPY_GAP - FOOT) / (57 * unit), 1.1, 2.4)
  const reach = [REACH.reception, REACH.together, REACH.phone.map((v) => v * tall), REACH.clinics, REACH.tv, REACH.tablet]
  const shifts = reach.map(([up, down], i) => Math.max(0, height - FOOT - copies[i] - COPY_GAP - (up + down) * unit) * 0.4)
  /* Anchor in px, then as the % a pose wants, undoing the perspective (1700px, from 45% down) for a device at depth z. */
  const anchors = reach.map(([up], i) => copies[i] + shifts[i] + COPY_GAP + up * unit)
  const at = (px: number, z = 0) => {
    const eye = height * 0.45
    return ((eye + ((px - eye) * (1700 - z)) / 1700 - height / 2) / height) * 100
  }
  const desk = anchors[1] + 50 * unit
  const paths: Record<string, Path> = {
    laptop: {
      poses: [[-0.01, at(anchors[0]), 0, -16, 0, 0.94], [-0.01, at(desk), 0, -8, 0, 0.84], null, [-0.01, at(anchors[3]), 0, -12, 14, 0.94], null, null],
      left: [-125, at(anchors[3]), -200, -8, 60, 0.9],
    },
    phone: {
      poses: [[27, at(anchors[0] + 22 * unit, 260), 260, 4, -22, 0.84], [23, at(desk + 17 * unit, 260), 260, 0, -16, 0.76], [0.01, at(anchors[2]), 0, 3, -20, tall], null, null, null],
      right: [112, at(anchors[2]), 40, 2, -90, (tall + 1) / 2],
    },
    tv: {
      poses: [null, [-14, at(anchors[1], -160), -160, 0, 14, 0.66], null, null, [0.01, at(anchors[4]), 0, 2, -14, 1], null],
      left: [-130, at(anchors[1], -160), -240, 0, 56, 0.7], right: [130, at(anchors[4]), -240, 2, -56, 0.9],
    },
    tablet: {
      poses: [null, null, null, null, null, [-0.01, at(anchors[5]), 0, 5, 14, 1.14]],
      left: [-125, at(anchors[5]), -160, 5, 66, 1.1],
    },
  }
  return { paths, shifts }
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
      <section id="home" className="mq-still-hero">
        <img src={heroPhoto} alt="" />
        <div className="mq-hero-copy"><div className="mq-glass-card"><Copy {...HERO} id="home" tone="light" side="left" first /></div></div>
      </section>
      {CHAPTERS.map((chapter, i) => {
        const name = shown[i]
        if (!name) return null
        const Device = DEVICES[name]
        return (
          <section key={chapter.id} id={chapter.id} className={`mq-still-chapter is-${chapter.side} on-${chapter.tone}`} style={{ background: FLOODS[i].color }}>
            <div className="mq-still-copy"><Copy {...chapter} /></div>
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
  const devicesRoot = useRef<HTMLDivElement>(null)
  const floor = useRef<HTMLElement>(null)
  const orbs = useRef<HTMLDivElement>(null)
  const floods = useRef<(HTMLElement | null)[]>([])
  const copies = useRef<(HTMLElement | null)[]>([])
  const photo = useRef<HTMLDivElement>(null)
  const photoImage = useRef<HTMLImageElement>(null)
  const hero = useRef<HTMLElement>(null)
  const photoSize = useRef('')
  const [serving, setServing] = useState(19)

  useScrollScene(track, (p) => {
    /* -1 to 0 is the dive into the photo; 0 to LAST are the chapters. */
    const position = p * (LAST + 1) - 1
    const dive = clamp(position + 1)
    const width = window.innerWidth
    const height = window.innerHeight
    const phone = width < 820
      ? narrow(width, height, copies.current.map((copy) => (copy ? copy.offsetTop + copy.offsetHeight : 0)))
      : null
    const paths = phone?.paths ?? wide()

    /* The camera pushes in on the monitor on the reception desk and brings it towards the middle. */
    const box = photoBox(width, height)
    const push = ease(dive, 0, 0.62)
    const zoom = Math.exp(push * Math.log(width < 820 ? 2.6 : 3.4))
    /* Pan towards the monitor, but never so far that an edge of the photo comes into view. */
    const keep = (want: number, origin: number, start: number, size: number, view: number) =>
      clamp(want, view + 8 - origin - zoom * (start + size - origin), -8 - origin - zoom * (start - origin))
    const shiftX = keep((width / 2 - box.monitorX) * push, box.monitorX, box.left, box.w, width)
    const shiftY = keep((height * 0.46 - box.monitorY) * push, box.monitorY, box.top, box.h, height)
    if (photo.current && photoImage.current) {
      const size = `${width}x${height}`
      if (photoSize.current !== size) {
        photoSize.current = size
        Object.assign(photoImage.current.style, { width: `${box.w}px`, height: `${box.h}px`, left: `${box.left}px`, top: `${box.top}px` })
        photo.current.style.transformOrigin = `${box.monitorX}px ${box.monitorY}px`
      }
      const fade = ease(dive, 0.46, 0.64)
      photo.current.style.visibility = fade < 1 ? 'visible' : 'hidden'
      photo.current.style.opacity = String(1 - fade)
      photo.current.style.transform = `translate3d(${shiftX}px, ${shiftY}px, 0) perspective(1600px) rotateY(${-6 * push}deg) scale(${zoom})`
    }
    if (hero.current) {
      const gone = ease(dive, 0.03, 0.22)
      hero.current.style.opacity = String(1 - gone)
      hero.current.style.transform = `translate3d(0, ${-gone * 120}px, 0)`
      hero.current.style.visibility = gone < 1 ? 'visible' : 'hidden'
      hero.current.style.pointerEvents = gone < 0.4 ? 'auto' : 'none'
    }
    /* Under the photo the laptop waits where the monitor is, at the same size and angle; then it pulls back into place. */
    const unit = parseFloat(getComputedStyle(devicesRoot.current ?? document.body).fontSize) || 8
    const monitorPose: Pose = [
      /* The turned lid looks shifted towards its near side, so nudge it back over the monitor. */
      ((box.monitorX + shiftX - width / 2) / width) * 100 + (width < 820 ? 1 : 4),
      ((box.monitorY + shiftY - height / 2) / height) * 100,
      0, -4, 32,
      (PHOTO.monitorHeight * box.h * zoom * (width < 820 ? 0.62 : 0.8)) / (60 * unit),
    ]

    for (const name of NAMES) {
      const node = devices.current[name]
      if (!node) continue
      const path = paths[name]
      let pose: Pose | null
      if (position >= 0) pose = poseAt(path, position)
      else if (name === 'laptop') {
        const back = ease(dive, 0.56, 1)
        pose = dive < 0.3 ? null : monitorPose.map((value, i) => lerp(value, path.poses[0]![i], back)) as Pose
      } else {
        /* Devices in the first chapter fly in from their wings as the laptop settles. */
        const own = path.poses[0]
        const wing = own && ((own[0] < 0 ? path.left : path.right) ?? own)
        const arrive = ease(dive, 0.6, 1)
        pose = own && wing && arrive > 0 ? wing.map((value, i) => lerp(value, own[i], arrive)) as Pose : null
      }
      node.style.visibility = pose ? 'visible' : 'hidden'
      if (!pose) continue
      const [x, y, z, rx, ry, scale] = pose
      node.style.transform =
        `translate3d(${(x / 100) * width}px, ${(y / 100) * height}px, ${z}px) rotateX(${rx}deg) rotateY(${ry}deg) scale(${scale})`
    }

    /* The floor glides towards you as you scroll, one grid cell (120px) at a time, and the light drifts the other way. */
    if (floor.current) floor.current.style.transform = `perspective(1000px) rotateX(55deg) translate3d(0, ${(position * 300) % 120}px, 0)`
    if (orbs.current) orbs.current.style.transform = `translate3d(${Math.sin(position * 1.1) * 4}vw, ${-position * 3}vh, 0)`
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
      copy.style.transform = `translate3d(0, ${(phone?.shifts[i] ?? 0) - offset * 60}px, 0)`
      copy.style.pointerEvents = shown > 0.6 ? 'auto' : 'none'
    })

    setServing(19 + Math.max(0, Math.floor(position + 0.1)))
  }, { still: false })

  /* Keyboard users can reach a link in a chapter that is off stage: bring the chapter to them. */
  const bringIn = (i: number) => {
    const copy = copies.current[i]
    if (copy && Number(copy.style.opacity) < 0.6) document.getElementById(CHAPTERS[i].id)?.scrollIntoView({ block: 'start' })
  }

  return (
    <div ref={track} className="mq-show">
      <span id="home" className="mq-anchor" style={{ top: 0 }} />
      {CHAPTERS.map(({ id }, i) => <span key={id} id={id} className="mq-anchor" style={{ top: `${(i + 1) * STRIDE}vh` }} />)}
      <div className="mq-show-stage">
        <div className="mq-floods" aria-hidden="true">
          {FLOODS.map(({ color, x, y }, i) => (
            <i key={i} ref={(node) => { floods.current[i] = node }} style={{ background: color, left: `${x}%`, top: `${y}%` }} />
          ))}
        </div>
        <div className="mq-atmos" aria-hidden="true">
          <div ref={orbs} className="mq-aurora"><b /><b /><b /></div>
          <i ref={floor} />
        </div>
        <div ref={devicesRoot} className="mq-show-devices" aria-hidden="true">
          {NAMES.map((name) => {
            const Device = DEVICES[name]
            return <div key={name} ref={(node) => { devices.current[name] = node }} className="mq-show-device" data-device={name}><Device serving={serving} /></div>
          })}
        </div>
        <div ref={photo} className="mq-photo" aria-hidden="true">
          <img ref={photoImage} src={heroPhoto} alt="" fetchPriority="high" />
        </div>
        <section ref={hero} className="mq-hero">
          <div className="mq-hero-copy"><div className="mq-glass-card"><Copy {...HERO} id="home" tone="light" side="left" first /></div></div>
        </section>
        {CHAPTERS.map((chapter, i) => (
          <section key={chapter.id} ref={(node) => { copies.current[i] = node }} className={`mq-show-copy is-${chapter.side} on-${chapter.tone}`} data-chapter={chapter.id} onFocus={() => bringIn(i)}>
            <Copy {...chapter} />
          </section>
        ))}
      </div>
    </div>
  )
}
