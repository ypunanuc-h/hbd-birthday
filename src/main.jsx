import { createRoot } from 'react-dom/client'
import BirthdayPage from './BirthdayPage.jsx'
import WishPage from './WishPage.jsx'
import AdminPage from './AdminPage.jsx'
import './styles.css'

// Routes (each audience gets its own link):
//   /b/<id>  birthday person (BDG)
//   /w/<id>  colleagues sending wishes
//   /admin   HR: manage greeting templates
// Anything else opens the demo birthday page.
const [, kind, id] = window.location.pathname.split('/')

function App() {
  if (kind === 'admin') return <AdminPage />
  if (kind === 'w' && id) return <WishPage id={id} />
  return <BirthdayPage id={kind === 'b' && id ? id : 'demo'} />
}

createRoot(document.getElementById('root')).render(<App />)
