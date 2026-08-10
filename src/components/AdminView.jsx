import { useEffect, useState } from 'react'
import { supabase } from '../supabaseClient'

export default function AdminView({ onBack }) {
  const [loading, setLoading] = useState(true)
  const [userStats, setUserStats] = useState([])

  useEffect(() => {
    loadAllData()
  }, [])

  async function loadAllData() {
    setLoading(true)

    const { data: profiles } = await supabase.from('profiles').select('*')
    const { data: folders } = await supabase.from('folders').select('*')
    const { data: subjects } = await supabase.from('subjects').select('*')
    const { data: lectures } = await supabase.from('lectures').select('*')

    const stats = (profiles || []).map((profile) => {
      const userFolders = (folders || []).filter((f) => f.user_id === profile.id)
      const folderDetails = userFolders.map((folder) => {
        const folderSubjects = (subjects || []).filter((s) => s.folder_id === folder.id)
        const subjectIds = folderSubjects.map((s) => s.id)
        const folderLectures = (lectures || []).filter((l) => subjectIds.includes(l.subject_id))
        const done = folderLectures.filter((l) => l.done).length
        return { name: folder.exam_name, done, total: folderLectures.length }
      })
      const totalDone = folderDetails.reduce((a, f) => a + f.done, 0)
      const totalAll = folderDetails.reduce((a, f) => a + f.total, 0)
      return { name: profile.display_name || profile.email, folderDetails, totalDone, totalAll }
    })

    setUserStats(stats)
    setLoading(false)
  }

  return (
    <div className="page">
      <header className="page-header">
        <div>
          <button className="btn-back" onClick={onBack}>← Dashboard</button>
          <h1>Admin view</h1>
        </div>
      </header>
      <p className="auth-sub" style={{ marginBottom: 22 }}>
        Read-only — you can see everyone's progress, but can't edit their data.
      </p>

      {loading && <div className="empty">Loading...</div>}

      {!loading && userStats.length === 0 && (
        <div className="empty">No users found yet.</div>
      )}

      <div className="card-grid">
        {userStats.map((u) => {
          const pct = u.totalAll ? Math.round((u.totalDone / u.totalAll) * 100) : 0
          return (
            <div className="folder-card" key={u.name} style={{ cursor: 'default' }}>
              <div className="folder-card-top">
                <span className="folder-name">{u.name}</span>
              </div>
              <div className="folder-stat">{u.totalDone} / {u.totalAll} lectures done overall</div>
              <div className="bar-track" style={{ marginBottom: 10 }}>
                <div className="bar-fill" style={{ width: `${pct}%` }} />
              </div>
              {u.folderDetails.map((f) => (
                <div key={f.name} style={{ fontSize: 12, color: 'var(--text-soft)', margin: '4px 0' }}>
                  {f.name}: {f.done}/{f.total}
                </div>
              ))}
              {u.folderDetails.length === 0 && (
                <div style={{ fontSize: 12, color: 'var(--text-soft)' }}>No folders yet</div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
