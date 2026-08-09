import { useEffect, useState } from 'react'
import { supabase } from '../supabaseClient'

export default function SubjectView({ subject, onBack }) {
  const [lectures, setLectures] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadLectures()
  }, [])

  async function loadLectures() {
    setLoading(true)
    const { data, error } = await supabase
      .from('lectures')
      .select('*')
      .eq('subject_id', subject.id)
      .order('number', { ascending: true })

    if (!error && data) setLectures(data)
    setLoading(false)
  }

  async function toggleDone(lecture) {
    const updated = { ...lecture, done: !lecture.done }
    setLectures(lectures.map((l) => (l.id === lecture.id ? updated : l)))
    await supabase.from('lectures').update({ done: updated.done }).eq('id', lecture.id)
  }

  async function updateTime(lecture, minutes) {
    const value = parseInt(minutes, 10) || 0
    setLectures(lectures.map((l) => (l.id === lecture.id ? { ...l, time_minutes: value } : l)))
  }

  async function saveTime(lecture) {
    await supabase.from('lectures').update({ time_minutes: lecture.time_minutes }).eq('id', lecture.id)
  }

  async function addLecture() {
    const nextNumber = lectures.length ? Math.max(...lectures.map((l) => l.number)) + 1 : 1
    const { data, error } = await supabase
      .from('lectures')
      .insert({ subject_id: subject.id, number: nextNumber, time_minutes: 0, done: false })
      .select()
      .single()
    if (!error && data) setLectures([...lectures, data])
  }

  async function deleteLecture(id) {
    await supabase.from('lectures').delete().eq('id', id)
    setLectures(lectures.filter((l) => l.id !== id))
  }

  const done = lectures.filter((l) => l.done).length
  const total = lectures.length
  const pct = total ? Math.round((done / total) * 100) : 0
  const totalMin = lectures.reduce((a, l) => a + (l.time_minutes || 0), 0)
  const doneMin = lectures.filter((l) => l.done).reduce((a, l) => a + (l.time_minutes || 0), 0)

  return (
    <div className="page">
      <header className="page-header">
        <div>
          <button className="btn-back" onClick={onBack}>← Subjects</button>
          <h1>{subject.name}</h1>
        </div>
      </header>

      <div className="stat-strip">
        <div>
          <div className="stat-label">Lectures</div>
          <div className="stat-val">{done} / {total}</div>
        </div>
        <div>
          <div className="stat-label">Time watched</div>
          <div className="stat-val">{doneMin}m / {totalMin}m</div>
        </div>
        <div className="bar-track wide">
          <div className="bar-fill" style={{ width: `${pct}%` }} />
        </div>
      </div>

      {loading && <div className="empty">Loading...</div>}

      <div className="lecture-list">
        {lectures.map((lecture) => (
          <div className="lecture-row" key={lecture.id}>
            <button
              className={`stamp-btn ${lecture.done ? 'done' : ''}`}
              onClick={() => toggleDone(lecture)}
            />
            <div className="lecture-num">LEC {lecture.number}</div>
            <input
              type="number"
              className="time-input"
              placeholder="min"
              value={lecture.time_minutes || ''}
              onChange={(e) => updateTime(lecture, e.target.value)}
              onBlur={() => saveTime(lecture)}
            />
            <button className="del-lecture" onClick={() => deleteLecture(lecture.id)}>✕</button>
          </div>
        ))}
      </div>

      <button className="btn-secondary" onClick={addLecture}>+ Add another lecture</button>
    </div>
  )
}
