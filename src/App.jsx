import { useEffect, useState } from 'react'
import { supabase } from './supabaseClient'
import Auth from './components/Auth'
import Dashboard from './components/Dashboard'
import FolderView from './components/FolderView'
import SubjectView from './components/SubjectView'
import AdminView from './components/AdminView'
import './index.css'

export default function App() {
  const [session, setSession] = useState(null)
  const [checkingSession, setCheckingSession] = useState(true)
  const [view, setView] = useState('dashboard') // 'dashboard' | 'folder' | 'subject' | 'admin'
  const [activeFolder, setActiveFolder] = useState(null)
  const [activeSubject, setActiveSubject] = useState(null)

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session)
      setCheckingSession(false)
    })

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session)
    })

    return () => listener.subscription.unsubscribe()
  }, [])

  async function handleLogout() {
    await supabase.auth.signOut()
    setView('dashboard')
    setActiveFolder(null)
    setActiveSubject(null)
  }

  if (checkingSession) {
    return <div className="empty full-screen">Loading...</div>
  }

  if (!session) {
    return <Auth />
  }

  return (
    <>
      {view === 'dashboard' && (
        <Dashboard
          user={session.user}
          onOpenFolder={(folder) => {
            setActiveFolder(folder)
            setView('folder')
          }}
          onLogout={handleLogout}
          onOpenAdmin={() => setView('admin')}
        />
      )}

      {view === 'admin' && (
        <AdminView onBack={() => setView('dashboard')} />
      )}

      {view === 'folder' && activeFolder && (
        <FolderView
          folder={activeFolder}
          onBack={() => setView('dashboard')}
          onOpenSubject={(subject) => {
            setActiveSubject(subject)
            setView('subject')
          }}
        />
      )}

      {view === 'subject' && activeSubject && (
        <SubjectView subject={activeSubject} onBack={() => setView('folder')} />
      )}
    </>
  )
}
