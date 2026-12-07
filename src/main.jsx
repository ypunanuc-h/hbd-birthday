import { createRoot } from 'react-dom/client'
import BirthdayPage from './BirthdayPage.jsx'
import WishPage from './WishPage.jsx'
import './styles.css'

// Routes: /b/<id> for the birthday person, /w/<id> for colleagues.
// Anything else opens the demo birthday page.
const [, kind, id] = window.location.pathname.split('/')

function App() {
  if (kind === 'w' && id) return <WishPage id={id} />
  return <BirthdayPage id={kind === 'b' && id ? id : 'demo'} />
}

createRoot(document.getElementById('root')).render(<App />)
