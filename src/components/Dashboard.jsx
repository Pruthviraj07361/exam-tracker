import { useEffect, useState } from 'react'
import { supabase } from '../supabaseClient'

export default function Dashboard({ user, onOpenFolder, onLogout, onOpenAdmin }) {
  const [folders, setFolders] = useState([])
  const [loading, setLoading] = useState(true)
  const [newFolderName, setNewFolderName] = useState('')
  const [progressByFolder, setProgressByFolder] = useState({})
  const [isAdmin, setIsAdmin] = useState(false)

  useEffect(() => {
    loadFolders()
    checkAdmin()
  }, [])

  async function checkAdmin() {
    const { data } = await supabase
      .from('admins')
      .select('user_id')
      .eq('user_id', user.id)
      .maybeSingle()
    setIsAdmin(!!data)
  }

  async function loadFolders() {
    setLoading(true)
    const { data, error } = await supabase
      .from('folders')
      .select('*')
      .order('created_at', { ascending: true })

    if (!error && data) {
      setFolders(data)
      loadProgress(data)
    }
    setLoading(false)
  }

  async function loadProgress(folderList) {
    const progress = {}
    for (const folder of folderList) {
      const { data: subjects } = await supabase
        .from('subjects')
        .select('id')
        .eq('folder_id', folder.id)

      const subjectIds = (subjects || []).map((s) => s.id)
      if (subjectIds.length === 0) {
        progress[folder.id] = { done: 0, total: 0 }
        continue
      }

      const { data: lectures } = await supabase
        .from('lectures')
        .select('done')
        .in('subject_id', subjectIds)

      const total = lectures?.length || 0
      const done = lectures?.filter((l) => l.done).length || 0
      progress[folder.id] = { done, total }
    }
    setProgressByFolder(progress)
  }

  async function addFolder(e) {
    e.preventDefault()
    const name = newFolderName.trim()
    if (!name) return

    const { data, error } = await supabase
      .from('folders')
      .insert({ exam_name: name, user_id: user.id })
      .select()
      .single()

    if (!error && data) {
      setFolders([...folders, data])
      setNewFolderName('')
    }
  }

  async function deleteFolder(id, e) {
    e.stopPropagation()
    if (!confirm('Delete this folder and everything in it?')) return
    await supabase.from('folders').delete().eq('id', id)
    setFolders(folders.filter((f) => f.id !== id))
  }

  return (
    <div className="page">
      <header className="page-header">
        <div>
          <div className="eyebrow">Exam Tracker</div>
          <h1>Your folders</h1>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          {isAdmin && (
            <button className="btn-ghost" onClick={onOpenAdmin}>Admin view</button>
          )}
          <button className="btn-ghost" onClick={onLogout}>Log out</button>
        </div>
      </header>

      <form className="add-row" onSubmit={addFolder}>
        <input
          type="text"
          placeholder="New folder — e.g. GATE, Sem 5 Exams"
          value={newFolderName}
          onChange={(e) => setNewFolderName(e.target.value)}
        />
        <button type="submit" className="btn-primary">Add folder</button>
      </form>

      {loading && <div className="empty">Loading...</div>}

      {!loading && folders.length === 0 && (
        <div className="empty">
          No folders yet.
          <div className="empty-sub">Create one above — e.g. "GATE" or "Semester 5 Exams".</div>
        </div>
      )}

      <div className="card-grid">
        {folders.map((folder) => {
          const p = progressByFolder[folder.id] || { done: 0, total: 0 }
          const pct = p.total ? Math.round((p.done / p.total) * 100) : 0
          return (
            <div className="folder-card" key={folder.id} onClick={() => onOpenFolder(folder)}>
              <div className="folder-card-top">
                <span className="folder-name">{folder.exam_name}</span>
                <button className="icon-btn" onClick={(e) => deleteFolder(folder.id, e)}>✕</button>
              </div>
              <div className="folder-stat">{p.done} / {p.total} lectures done</div>
              <div className="bar-track">
                <div className="bar-fill" style={{ width: `${pct}%` }} />
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
