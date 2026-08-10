import { useState } from 'react'
import { supabase } from '../supabaseClient'

// Turns a display name into a stable fake email Supabase can use internally.
// e.g. "Pruthviraj K" -> "pruthviraj-k@examtracker-app.com"
function nameToEmail(name) {
  const slug = name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
  return `${slug}@examtracker-app.com`
}

export default function Auth() {
  const [mode, setMode] = useState('login') // 'login' | 'signup'
  const [name, setName] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)

    const trimmedName = name.trim()
    if (!trimmedName) {
      setError('Please enter a name.')
      setLoading(false)
      return
    }
    const email = nameToEmail(trimmedName)

    if (mode === 'login') {
      const { error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) setError('Wrong name or password.')
    } else {
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: { data: { display_name: trimmedName } },
      })
      if (error) {
        if (error.message.toLowerCase().includes('already registered')) {
          setError('That name is taken — try adding a number, e.g. "Rahul2".')
        } else {
          setError(error.message)
        }
      }
      // With email confirmation off, a successful signUp logs the user in immediately.
    }
    setLoading(false)
  }

  return (
    <div className="auth-wrap">
      <div className="auth-card">
        <div className="brand-mark">ET</div>
        <h1>Exam Tracker</h1>
        <p className="auth-sub">
          {mode === 'login' ? 'Log in to your tracker.' : 'Create your account.'}
        </p>

        <form onSubmit={handleSubmit}>
          <label>Name</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            placeholder="Your name"
          />

          <label>Password</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            minLength={6}
            placeholder="At least 6 characters"
          />

          {error && <div className="auth-error">{error}</div>}

          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? 'Please wait...' : mode === 'login' ? 'Log in' : 'Sign up'}
          </button>
        </form>

        <button
          className="link-btn"
          onClick={() => {
            setMode(mode === 'login' ? 'signup' : 'login')
            setError('')
          }}
        >
          {mode === 'login' ? "No account? Sign up" : 'Already have an account? Log in'}
        </button>
      </div>
    </div>
  )
}
