# Exam Tracker

A study lecture tracker: Folder (exam) → Subject → Lecture checklist.
Built with React + Supabase (Postgres + Auth). Already wired to your Supabase project.

## Run it locally

```
npm install
npm run dev
```

Then open the URL it prints (usually http://localhost:5173).

## How it works

- Sign up with an email + password (this creates your Supabase auth account).
- Add a **folder** — e.g. "GATE" or "Sem 5 Exams".
- Open the folder, add a **subject**, and tell it how many lectures are in the
  resource — it auto-creates that many numbered checklist rows.
- Tap the round button next to each lecture to mark it done, and fill in the
  time (minutes) if you want to track watch time.
- Progress bars roll up per subject and per folder automatically.
- Your data is private — Row Level Security on the database means no one else
  (even other users of this same app) can see your folders, subjects, or lectures.

## Deploying it for real (so your 5-6 friends can use it)

1. Push this folder to a GitHub repo.
2. Go to vercel.com, sign in with GitHub, and import the repo.
3. Vercel auto-detects it's a Vite app — just click Deploy. No extra config needed,
   since the Supabase URL and key are already in the code (they're safe to be public —
   that's what Row Level Security is for).
4. You'll get a live URL (e.g. exam-tracker.vercel.app) — share that with your
   5-6 friends. Each person signs up with their own email and gets their own
   private tracker.

## Project structure

```
src/
  supabaseClient.js      -- connects to your Supabase project
  App.jsx                -- top-level navigation (dashboard/folder/subject)
  components/
    Auth.jsx              -- login/signup screen
    Dashboard.jsx          -- list of folders
    FolderView.jsx          -- subjects inside a folder
    SubjectView.jsx           -- lecture checklist inside a subject
  index.css               -- all styling
```
