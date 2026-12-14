import { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import BirthdayPage from './BirthdayPage.jsx'
import WishPage from './WishPage.jsx'
import AdminPage from './AdminPage.jsx'
import './styles.css'

// Preview-only entry: the hosted preview can't use /b/<id> paths, so each
// page has its own hash: (none) birthday, #wish colleagues, #admin HR,
// #fitwhey the company's anniversary special.
// The small bar at the top switches between them while testing.
//
// Autoplay links: add -auto (plays by itself, no preview bar) and -mobile (in a
// phone frame on a computer; a real phone just shows the page), e.g.
// #fitwhey-auto, #fitwhey-auto-mobile, #birthday-auto. A copy of the build can
// also set its start page with window.HBD_START (or ?start=...) instead of a hash.
const params = new URLSearchParams(window.location.search)
const START = window.HBD_START || params.get('start') || ''
function route() {
  const raw = (window.location.hash.slice(1) || START).toLowerCase()
  const [name, ...flags] = raw.split('-')
  const page = { wish: 'wish', admin: 'admin', fitwhey: 'fitwhey' }[name] || 'birthday'
  const canAuto = page === 'birthday' || page === 'fitwhey'
  return { page, auto: canAuto && flags.includes('auto'), mobile: flags.includes('mobile') }
}

const TABS = [
  ['birthday', '#birthday', 'หน้าวันเกิด (BDG)'],
  ['wish', '#wish', 'หน้าอวยพร'],
  ['admin', '#admin', 'จัดการคำอวยพร'],
  ['fitwhey', '#fitwhey', 'Fitwhey พิเศษ'],
]

// ?embed=1 is the page shown inside the phone frame: no preview bar there.
const EMBED = params.has('embed')
const isPhone = () => window.innerWidth < 600
const PHONE = { w: 390, h: 844 }

function usePhoneScale() {
  const calc = () => Math.min(1, (window.innerHeight - 70) / (PHONE.h + 28), (window.innerWidth - 24) / (PHONE.w + 28))
  const [k, setK] = useState(calc)
  useEffect(() => {
    const on = () => setK(calc())
    window.addEventListener('resize', on)
    return () => window.removeEventListener('resize', on)
  }, [])
  return k
}

function App() {
  const [r, setR] = useState(route)
  const page = r.page
  const [phoneToggle, setPhone] = useState(false) // show the page in a phone-sized frame
  const phone = phoneToggle || (r.mobile && !isPhone())
  const phoneK = usePhoneScale()
  const [n, setN] = useState(0) // remount on switch so pages reload their data
  useEffect(() => {
    const on = () => { setR(route()); setN((x) => x + 1) }
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
  }, [])
  const pageEl = page === 'admin' ? <AdminPage key={n} /> : page === 'wish' ? <WishPage key={n} id="demo" /> : <BirthdayPage key={n} id={page === 'fitwhey' ? 'fitwhey' : 'demo'} autoStart={r.auto} kiosk={r.auto} />
  if (EMBED) return pageEl
  const frameHash = `${TABS.find((t) => t[0] === page)[1]}${r.auto ? '-auto' : ''}`
  return (
    <>
      {phone ? (
        <div className="phone-wrap">
          <div className="phone" style={{ width: PHONE.w + 28, height: PHONE.h + 28, transform: `scale(${phoneK})` }}>
            <iframe key={`${page}-${n}`} title="มุมมองมือถือ" src={`${window.location.pathname}?embed=1${frameHash}`}
              style={{ width: PHONE.w, height: PHONE.h }} />
          </div>
        </div>
      ) : pageEl}
      {!r.auto && <nav className="preview-nav no-capture">
        {TABS.map(([id, href, label]) => (
          <a key={id} href={href} className={page === id ? 'on' : ''}>{label}</a>
        ))}
        <button className={phone ? 'on' : ''} onClick={() => setPhone(!phone)} aria-pressed={phone}>
          {phone ? '🖥️ จอคอม' : '📱 มือถือ'}
        </button>
      </nav>}
      <style>{`
        .preview-nav{position:fixed;top:10px;left:50%;transform:translateX(-50%);z-index:9999;display:flex;gap:4px;max-width:calc(100vw - 20px);
          overflow-x:auto;padding:4px;border-radius:999px;background:#3b2417e6;backdrop-filter:blur(6px);font:600 14px 'Noto Sans Thai',sans-serif}
        .preview-nav button{flex:none;border:none;background:#e9a06f;color:#3b2417;padding:7px 14px;border-radius:999px;white-space:nowrap;font:inherit}
        .preview-nav button.on{background:#fff3e6}
        .phone-wrap{position:fixed;inset:0;display:grid;place-items:center;padding-top:${r.auto ? 0 : 56}px;background:#2b1a10}
        .phone{transform-origin:center;border-radius:48px;background:#111;padding:14px;box-shadow:0 30px 80px rgba(0,0,0,.5)}
        .phone iframe{display:block;border:0;border-radius:36px;background:#f3e9da}
        .preview-nav a{flex:none;color:#fff3e6;text-decoration:none;padding:7px 14px;border-radius:999px;white-space:nowrap}
        .preview-nav a:hover{background:#ffffff1f}
        .preview-nav a.on{background:#fff3e6;color:#3b2417}
        .preview-nav a:focus-visible{outline:2px solid #e9a06f;outline-offset:1px}
        .admin,.wish{padding-top:72px}
      `}</style>
    </>
  )
}

createRoot(document.getElementById('root')).render(<App />)
