import { useEffect } from 'react'

const ERROR_MESSAGES = {
  not_authorized: 'This Google account is not authorized to use the application. Please use one of the demo accounts below.',
  login_failed: 'Google sign-in was cancelled or failed. Please try again.',
}

const GoogleIcon = () => (
  <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
    <path
      fill="#4285F4"
      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
    />
    <path
      fill="#34A853"
      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
    />
    <path
      fill="#FBBC05"
      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
    />
    <path
      fill="#EA4335"
      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
    />
  </svg>
)

const LogoIcon = () => (
  <svg viewBox="0 0 32 32" width="40" height="40" fill="none" aria-hidden="true">
    <rect width="32" height="32" rx="8" fill="currentColor"/>
    <path d="M8 12h16M8 16h12M8 20h8" stroke="white" strokeWidth="2.5" strokeLinecap="round"/>
  </svg>
)

function Login({ apiBase }) {
  // Backend redirects back to the SPA with ?error=... on failed OAuth login.
  const errorCode = new URLSearchParams(window.location.search).get('error')

  useEffect(() => {
    // Do not keep stale query parameters after displaying the message.
    if (errorCode) {
      window.history.replaceState({}, document.title, window.location.pathname)
    }
  }, [errorCode])

  // OAuth endpoints live at the server root, not under /api
  const googleLoginUrl = apiBase.replace(/\/api$/, '') + '/oauth2/authorization/google'

  return (
    <div className="login-container">
      <div className="login-card">
        <div className="login-header">
          <div className="logo">
            <LogoIcon />
          </div>
          <h2>Student Bill History</h2>
          <p className="subtitle">Sign in with your university Google account to view bills</p>
        </div>

        {errorCode && (
          <div className="error-message">
            {ERROR_MESSAGES[errorCode] || 'Sign-in failed. Please try again.'}
          </div>
        )}

        <button className="btn-login" onClick={() => window.location.assign(googleLoginUrl)}>
          <GoogleIcon />
          <span>Sign in with Google</span>
        </button>

        <div className="demo-credentials">
          <strong>Demo accounts (Google OAuth):</strong>
          <br />
          Admin: <code>atishey.dutt30@gmail.com</code>
          <br />
          Normal User: <code>atisshey.dutt09@gmail.com</code>
          <br />
          Only these two accounts are allowed.
        </div>
      </div>
    </div>
  )
}

export default Login