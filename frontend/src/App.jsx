import { useState, useEffect } from 'react'
import axios from 'axios'
import './App.css'
import Login from './components/Login'
import BillHistory from './components/BillHistory'

const API_BASE = 'http://localhost:8080/api'

const LogoIcon = () => (
  <svg viewBox="0 0 32 32" width="32" height="32" fill="none" aria-hidden="true">
    <rect width="32" height="32" rx="8" fill="var(--primary)"/>
    <path d="M8 12h16M8 16h12M8 20h8" stroke="white" strokeWidth="2.5" strokeLinecap="round"/>
  </svg>
)

function App() {
  const [user, setUser] = useState(null)
  const [checkingSession, setCheckingSession] = useState(true)

  // Google OAuth creates a server-side session; ask the backend who is logged in.
  // withCredentials sends the JSESSIONID cookie on cross-origin (5173 -> 8080) calls.
  useEffect(() => {
    axios.get(`${API_BASE}/auth/me`, { withCredentials: true })
      .then((response) => setUser(response.data.authenticated ? response.data : null))
      .catch(() => setUser(null))
      .finally(() => setCheckingSession(false))
  }, [])

  const handleLogout = async () => {
    try {
      await axios.post(`${API_BASE}/auth/logout`, {}, { withCredentials: true })
    } finally {
      setUser(null)
    }
  }

  if (checkingSession) {
    return (
      <div className="app">
        <div className="loading-state">
          <svg viewBox="0 0 24 24" width="40" height="40" fill="none" stroke="var(--primary)" strokeWidth="3" strokeLinecap="round" aria-hidden="true">
            <circle cx="12" cy="12" r="10" strokeOpacity="0.25"/>
            <path d="M12 2a10 10 0 0 1 10 10">
              <animateTransform attributeName="transform" type="rotate" from="0 12 12" to="360 12 12" dur="1s" repeatCount="indefinite"/>
            </path>
          </svg>
          <p>Checking session...</p>
        </div>
      </div>
    )
  }

  if (!user) {
    return <Login apiBase={API_BASE} />
  }

  return (
    <div className="app">
      <header className="header">
        <div className="header-content">
          <div className="header-brand">
            <LogoIcon />
            <h1>Student<span>Bill History</span></h1>
          </div>
          <div className="user-info">
            <span className="name">Welcome, {user.name || user.email}</span>
            <span className={`role-badge ${user.role?.toLowerCase()}`}>{user.role}</span>
            <button className="btn-logout" onClick={handleLogout}>Logout</button>
          </div>
        </div>
      </header>
      <main className="main">
        <BillHistory user={user} apiBase={API_BASE} />
      </main>
    </div>
  )
}

export default App