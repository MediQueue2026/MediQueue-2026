import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import './landing.css'

const FONT_URL = 'https://fonts.googleapis.com/css2?family=Onest:wght@400..800&display=swap'
const EMAIL = 'theinnovibe@gmail.com'
const UPDATED = '16 December 2026'

type Section = { id: string; title: string; text?: string[]; list?: string[] }
type Document = { title: string; intro: string; sections: Section[] }

const PRIVACY: Document = {
  title: 'Privacy policy',
  intro: 'What MediQueue collects when you book, queue or work at a clinic, why we need it, who sees it, and how to ask for changes.',
  sections: [
    {
      id: 'who-we-are',
      title: 'Who we are',
      text: [
        'MediQueue is an appointment and queue service for medical centers in Sri Lanka, developed by TheInnoVibe. In this policy, "we" means TheInnoVibe.',
        'The medical center you visit is responsible for your care and for the information its staff record about you. We run the service they use to do it.',
      ],
    },
    {
      id: 'what-we-collect',
      title: 'What we collect',
      list: [
        'Account details: name, email address, phone number and password. Passwords are stored only in hashed form. If you sign in with Google, we receive your basic Google profile instead.',
        'Patient profile: date of birth, gender, NIC number, emergency contact, blood group, allergies and chronic conditions, where you or your clinic provide them.',
        'Visits: appointments, queue tokens, visit history, notes and any medical reports that are uploaded.',
        'Walk-in details: the name, phone number and NIC number that reception enters when you join a queue without an account.',
        'Staff and clinic details: professional and contact details, registration documents, schedules and payment slips sent by medical centers.',
        'Security records: IP address, browser type, sign-in attempts and important actions taken in the system.',
        'Location: only if you allow it in your browser, to show clinics near you on the map.',
      ],
    },
    {
      id: 'how-we-use-it',
      title: 'How we use it',
      list: [
        'To book appointments, issue tokens and estimate waiting times.',
        'To tell you about bookings, delays, closures and your place in the queue.',
        'To show doctors and reception the details they need for your visit.',
        'To give clinics figures such as patient numbers, no-shows and waiting times.',
        'To keep accounts secure and find out what happened when something goes wrong.',
      ],
    },
    {
      id: 'who-sees-it',
      title: 'Who sees it',
      text: ['We do not sell your information. It is shared only as follows:'],
      list: [
        'Doctors and reception staff at the medical centers you use.',
        'People in the waiting room: the clinic’s TV display can show your token number and name when you are waiting or called.',
        'MediQueue administrators, when they need access to run or support the service.',
        'Companies that provide part of the service: Supabase for the database and files, Twilio for SMS and WhatsApp messages, our email provider for email, Google for Google sign-in, and OpenStreetMap for map images.',
        'Authorities, when the law requires it.',
      ],
    },
    {
      id: 'report-files',
      title: 'Report files',
      text: [
        'A medical report you upload opens from a web link. Anyone who has that link may be able to open the file, so do not share it with people who should not see the report.',
      ],
    },
    {
      id: 'cookies',
      title: 'Cookies and browser storage',
      text: [
        'We use one essential cookie to keep you signed in for up to 7 days. We also store small settings in your browser, such as the pairing of a clinic’s TV display. We do not use advertising cookies.',
      ],
    },
    {
      id: 'keeping-it',
      title: 'How long we keep it',
      text: [
        'We keep your information while your account is in use, and after that for as long as a medical center or the law needs the record. You can ask us to delete your account at any time. If some records must be kept, we will tell you which ones and why.',
      ],
    },
    {
      id: 'your-choices',
      title: 'Your choices and rights',
      text: [
        'You can view and update most of your profile after you sign in. You can also ask us for a copy of your information, or ask us to correct or delete it. Sri Lanka’s Personal Data Protection Act, No. 9 of 2022, sets out your rights over your personal data.',
        'If you manage a booking for a child or someone else in your care, you can make these requests for them.',
      ],
    },
    {
      id: 'changes',
      title: 'Changes to this policy',
      text: ['When this policy changes, we update this page and the date at the top.'],
    },
  ],
}

const TERMS: Document = {
  title: 'Terms of use',
  intro: 'The rules for using MediQueue as a patient, a doctor or a medical center. By creating an account or using the service, you agree to them.',
  sections: [
    {
      id: 'emergencies',
      title: 'Not for emergencies',
      text: ['Do not use MediQueue in a medical emergency. In Sri Lanka, call 1990 for an ambulance or go to the nearest hospital.'],
    },
    {
      id: 'the-service',
      title: 'What MediQueue does',
      text: [
        'MediQueue, developed by TheInnoVibe, helps patients book appointments and follow a queue, and helps medical centers manage them. It does not give medical advice, diagnosis or treatment. Your care is provided by the medical center and its doctors, who are responsible for it.',
      ],
    },
    {
      id: 'your-account',
      title: 'Your account',
      list: [
        'Give accurate details and keep them up to date, especially your phone number.',
        'Keep your password private. Tell us if you think someone else has used your account.',
        'Use only your own account, or one for a person in your care.',
      ],
    },
    {
      id: 'appointments',
      title: 'Appointments and queues',
      list: [
        'Waiting times are estimates. Emergencies, delays and walk-in patients can change them.',
        'Arrive before your turn. If you are not there when your token is called, the clinic may skip it or mark you as a no-show.',
        'Cancel early if you cannot come, so someone else can take the slot.',
        'A clinic may change, delay or cancel an appointment. We pass on the notice, but the decision is the clinic’s.',
        'Messages can arrive late or not at all. Check your live token as well.',
      ],
    },
    {
      id: 'clinics-and-doctors',
      title: 'Medical centers and doctors',
      list: [
        'Register with true details and valid documents. We may approve, reject or suspend a registration.',
        'Look at patient information only when you need it for that patient’s visit, and keep it confidential.',
        'Keep schedules, closures and queue status correct, because patients rely on them.',
        'Any subscription fees are agreed between the medical center and MediQueue.',
      ],
    },
    {
      id: 'fair-use',
      title: 'Fair use',
      text: ['Do not:'],
      list: [
        'make false bookings or hold slots you do not intend to use;',
        'try to see another person’s information without permission;',
        'upload harmful files, or files you have no right to share;',
        'disrupt the service or try to get around its security.',
      ],
    },
    {
      id: 'availability',
      title: 'Availability and responsibility',
      text: [
        'We work to keep MediQueue running, but it may be unavailable at times because of maintenance or faults. Clinics should have another way to run their queue when that happens.',
        'As far as the law allows, we are not responsible for medical decisions, for a clinic’s delays or cancellations, or for losses caused by the service being unavailable. Nothing in these terms removes rights you have by law.',
      ],
    },
    {
      id: 'ending-an-account',
      title: 'Ending an account',
      text: ['You can ask us to close your account at any time. We may suspend an account that breaks these terms or puts other people at risk.'],
    },
    {
      id: 'law-and-changes',
      title: 'Law and changes',
      text: ['These terms follow the laws of Sri Lanka. When they change, we update this page and the date at the top. If you keep using MediQueue after that, the new terms apply.'],
    },
  ],
}

function LegalPage({ document: { title, intro, sections } }: { document: Document }) {
  useEffect(() => {
    const before = window.document.title
    window.document.title = `${title} | MediQueue`
    return () => { window.document.title = before }
  }, [title])

  return (
    <div className="mq mq-legal">
      <link rel="stylesheet" href={FONT_URL} />
      <header className="mq-legal-bar">
        <Link to="/" aria-label="MediQueue home"><img src="/logo.png" alt="MediQueue" /></Link>
        <Link to="/" className="mq-btn mq-btn-quiet mq-btn-small">Back to home</Link>
      </header>

      <main>
        <div className="mq-legal-head">
          <h1>{title}</h1>
          <p>{intro}</p>
          <p className="mq-legal-date">Last updated {UPDATED}</p>
        </div>
        <div className="mq-legal-body">
          <nav aria-label="On this page">
            <b>On this page</b>
            {sections.map(({ id, title: name }) => <a key={id} href={`#${id}`}>{name}</a>)}
            <a href="#contact-us">Contact us</a>
          </nav>
          <div>
            {sections.map(({ id, title: name, text, list }) => (
              <section key={id} id={id}>
                <h2>{name}</h2>
                {text?.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
                {list && <ul>{list.map((item) => <li key={item}>{item}</li>)}</ul>}
              </section>
            ))}
            <section id="contact-us">
              <h2>Contact us</h2>
              <p>Send questions or requests to <a href={`mailto:${EMAIL}`}>{EMAIL}</a>.</p>
            </section>
          </div>
        </div>
      </main>

      <footer className="mq-legal-foot">
        <span>© 2026 MediQueue. All rights reserved.</span>
        <nav aria-label="Legal"><Link to="/privacy">Privacy</Link><Link to="/terms">Terms</Link></nav>
      </footer>
    </div>
  )
}

export const PrivacyPage = () => <LegalPage document={PRIVACY} />
export const TermsPage = () => <LegalPage document={TERMS} />
