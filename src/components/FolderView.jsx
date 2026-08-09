import { useEffect, useState } from 'react'
import { supabase } from '../supabaseClient'

export default function FolderView({ folder, onBack, onOpenSubject }) {
  const [subjects, setSubjects] = useState([])
  const [loading, setLoading] = useState(true)
  const [newSubjectName, setNewSubjectName] = useState('')
  const [lectureCount, setLectureCount] = useState('')
  const [progressBySubject, setProgressBySubject] = useState({})

  useEffect(() => {
    loadSubjects()
  }, [])

  async function loadSubjects() {
    setLoading(true)
    const { data, error } = await supabase
      .from('subjects')
      .select('*')
      .eq('folder_id', folder.id)
      .order('created_at', { ascending: true })

    if (!error && data) {
      setSubjects(data)
      loadProgress(data)
    }
    setLoading(false)
  }

  async function loadProgress(subjectList) {
    const progress = {}
    for (const subject of subjectList) {
      const { data: lectures } = await supabase
        .from('lectures')
        .select('done')
        .eq('subject_id', subject.id)

      const total = lectures?.length || 0
      const done = lectures?.filter((l) => l.done).length || 0
      progress[subject.id] = { done, total }
    }
    setProgressBySubject(progress)
  }

  async function addSubject(e) {
    e.preventDefault()
    const name = newSubjectName.trim()
    const count = parseInt(lectureCount, 10)
    if (!name || !count || count < 1) return

    const { data: subject, error } = await supabase
      .from('subjects')
      .insert({ name, folder_id: folder.id })
      .select()
      .single()

    if (error || !subject) return

    // auto-generate that many numbered lecture rows
    const rows = Array.from({ length: count }, (_, i) => ({
      subject_id: subject.id,
      number: i + 1,
      time_minutes: 0,
      done: false,
    }))
    await supabase.from('lectures').insert(rows)

    setSubjects([...subjects, subject])
    setProgressBySubject({ ...progressBySubject, [subject.id]: { done: 0, total: count } })
    setNewSubjectName('')
    setLectureCount('')
  }

  async function deleteSubject(id, e) {
    e.stopPropagation()
    if (!confirm('Delete this subject and all its lectures?')) return
    await supabase.from('subjects').delete().eq('id', id)
    setSubjects(subjects.filter((s) => s.id !== id))
  }

  return (
    <div className="page">
      <header className="page-header">
        <div>
          <button className="btn-back" onClick={onBack}>← Folders</button>
          <h1>{folder.exam_name}</h1>
        </div>
      </header>

      <form className="add-row wrap" onSubmit={addSubject}>
        <input
          type="text"
          placeholder="Subject name — e.g. Operating Systems"
          value={newSubjectName}
          onChange={(e) => setNewSubjectName(e.target.value)}
        />
        <input
          type="number"
          min="1"
          placeholder="How many lectures?"
          value={lectureCount}
          onChange={(e) => setLectureCount(e.target.value)}
          className="num-input"
        />
        <button type="submit" className="btn-primary">Add subject</button>
      </form>

      {loading && <div className="empty">Loading...</div>}

      {!loading && subjects.length === 0 && (
        <div className="empty">
          No subjects yet.
          <div className="empty-sub">Add one above and tell it how many lectures are in the playlist — it'll build the checklist for you.</div>
        </div>
      )}

      <div className="card-grid">
        {subjects.map((subject) => {
          const p = progressBySubject[subject.id] || { done: 0, total: 0 }
          const pct = p.total ? Math.round((p.done / p.total) * 100) : 0
          return (
            <div className="folder-card" key={subject.id} onClick={() => onOpenSubject(subject)}>
              <div className="folder-card-top">
                <span className="folder-name">{subject.name}</span>
                <button className="icon-btn" onClick={(e) => deleteSubject(subject.id, e)}>✕</button>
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
