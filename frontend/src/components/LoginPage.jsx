import { useState } from 'react'
import { api } from '../lib/appData.js'
import './LoginPage.css'

export default function LoginPage({ onLogin }) {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function submit(event) {
    event.preventDefault()
    setError('')
    setIsSubmitting(true)

    try {
      const response = await api('/login', {
        method: 'POST',
        body: JSON.stringify({ username, password }),
      })
      onLogin(response.token)
    } catch (loginError) {
      setError(loginError.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <main className="login-screen">
      <form className="login-card" onSubmit={submit}>
        <img className="login-logo" src="/logo.png" alt="Custom Sew and Prints Cebu" />
        <p className="login-eyebrow">WORKSPACE ACCESS</p>
        <h1>Sign in to TicketFlow</h1>
        <p className="login-intro">Enter the shop administrator login to open the workspace.</p>

        <label className="login-field">
          <span>Username</span>
          <input
            autoComplete="username"
            name="username"
            onChange={(event) => setUsername(event.target.value)}
            required
            value={username}
          />
        </label>

        <label className="login-field">
          <span>Password</span>
          <input
            autoComplete="current-password"
            name="password"
            onChange={(event) => setPassword(event.target.value)}
            required
            type="password"
            value={password}
          />
        </label>

        {error && <p className="login-error" role="alert">{error}</p>}

        <button className="login-submit" disabled={isSubmitting} type="submit">
          {isSubmitting ? 'Signing in…' : 'Sign in'}
        </button>

        <p className="login-note">This workspace has one administrator login. There is no public sign-up.</p>
      </form>
    </main>
  )
}
