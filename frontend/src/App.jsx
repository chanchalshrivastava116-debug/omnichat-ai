import { useEffect, useRef, useState } from 'react'
import Sidebar from './components/Sidebar.jsx'
import Message from './components/Message.jsx'
import { Pipeline } from './components/Insights.jsx'
import Quiz from './components/Quiz.jsx'

const API = import.meta.env.VITE_API_URL || 'http://127.0.0.1:5000'
const MODES = { general: 'General Copilot', coding: 'Code & Architecture', data: 'Data & SQL Analyst', writing: 'Writing & Emails', career: 'Career Coach', study: 'Study Tutor', video: 'Video Editing & Creating', debate: 'Dual-Persona Debate', translate: 'Hinglish → Corporate English' }
const STARTERS = [
  ['general', 'Plan my day with 3 priorities'],
  ['coding', 'Explain how to debug a React re-render loop'],
  ['career', 'Start a mock AI engineer interview'],
  ['video', 'Write a 30-second reel script and editing plan'],
]
const load = () => { try { return JSON.parse(localStorage.getItem('omni-chats')) || [] } catch { return [] } }

export default function App() {
  const [chats, setChats] = useState(load)
  const [activeId, setActiveId] = useState(null)
  const [mode, setMode] = useState('general')
  const [input, setInput] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [docs, setDocs] = useState({})
  const [quiz, setQuiz] = useState(null)
  const [open, setOpen] = useState(window.innerWidth > 700)
  const [dark, setDark] = useState(() => localStorage.getItem('omni-dark') === '1')
  const [agent, setAgent] = useState(false)
  const [step, setStep] = useState(null)
  const end = useRef()
  const chat = chats.find(c => c.id === activeId)
  const messages = chat?.messages || []
  const doc = docs[activeId || 'new']

  useEffect(() => { try { localStorage.setItem('omni-chats', JSON.stringify(chats)) } catch { setError('Browser storage is full. Delete old chats.') } }, [chats])
  useEffect(() => { document.documentElement.classList.toggle('dark', dark); localStorage.setItem('omni-dark', dark ? '1' : '0') }, [dark])
  useEffect(() => { end.current?.scrollIntoView() }, [messages.length, busy, quiz])

  async function call(body) {
    setBusy(true); setError('')
    try {
      const r = await fetch(`${API}/api/chat`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
      const data = await r.json().catch(() => ({}))
      if (!r.ok) throw new Error(data.error || `Request failed (${r.status}). Files must be under 5 MB.`)
      return data
    } catch (e) {
      setError(e instanceof TypeError ? 'Cannot reach the backend. Is it running? A sleeping free server can take a minute.' : e.message)
    } finally { setBusy(false) }
  }

  async function send(text = input, m = mode) {
    if (!text.trim() || busy) return
    const id = activeId || String(Date.now())
    const history = [...messages, { role: 'user', text }]
    const title = chat?.title || text.slice(0, 40)
    setChats(cs => [{ id, title, mode: m, messages: history }, ...cs.filter(c => c.id !== id)])
    if (!activeId) setDocs(d => ({ ...d, [id]: d.new, new: undefined }))
    setActiveId(id); setMode(m); setInput(''); setQuiz(null)
    const base = { mode: m, messages: history, file: doc }
    let reply
    if (agent) {
      const agents = []
      let meta, ms = 0
      for (let i = 0; i < 3; i++) {
        setStep(i)
        const d = await call({ ...base, agent: i, previous: agents })
        if (!d) break
        ms += d.meta.latency_ms
        agents.push(d.reply)
        meta = { ...d.meta, latency_ms: ms }
      }
      setStep(null)
      if (agents.length === 3) reply = { text: agents[2], agents, meta }
    } else {
      const d = await call(base)
      if (d) reply = { text: d.reply, meta: d.meta, chartType: d.chartType, chartData: d.chartData }
    }
    const next = reply ? [...history, { role: 'model', ...reply }] : messages
    setChats(cs => cs.map(c => c.id === id ? { ...c, messages: next } : c))
    if (!reply) setInput(text)
  }

  function editMessage(i) {
    setInput(messages[i].text)
    setQuiz(null)
    setChats(cs => cs.map(c => c.id === activeId ? { ...c, messages: c.messages.slice(0, i) } : c))
  }
  async function enhance() {
    const data = await call({ mode: 'enhance', messages: [{ role: 'user', text: input }] })
    if (data) setInput(data.reply)
  }
  async function makeQuiz(text) {
    const data = await call({ mode: 'quiz', messages: [{ role: 'user', text }] })
    if (data) setQuiz(data.quiz)
  }
  function attach(e) {
    const f = e.target.files[0]; e.target.value = ''
    if (!f) return
    if (f.size > 5e6) return setError('Choose a file under 5 MB.')
    const reader = new FileReader()
    reader.onload = () => setDocs(d => ({ ...d, [activeId || 'new']: { name: f.name, mime: /\.pdf$/i.test(f.name) ? 'application/pdf' : /\.csv$/i.test(f.name) ? 'text/csv' : 'text/plain', data: reader.result.split(',')[1] } }))
    reader.readAsDataURL(f)
  }
  function listen() {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!SR) return setError('Voice input is not supported here. Try Chrome.')
    const rec = new SR()
    rec.lang = 'en-IN'
    rec.onresult = e => setInput(v => `${v} ${e.results[0][0].transcript}`.trim())
    rec.onerror = () => setError('Could not hear you. Check microphone permission.')
    rec.start()
  }
  function exportMd() {
    const md = messages.map(m => `### ${m.role === 'user' ? 'You' : 'OmniChat AI'}\n\n${m.agents ? m.agents.join('\n\n') : m.text}`).join('\n\n')
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([md], { type: 'text/markdown' }))
    a.download = 'omnichat.md'; a.click(); URL.revokeObjectURL(a.href)
  }
  const openChat = id => { setActiveId(id); setQuiz(null); setError(''); setMode(chats.find(c => c.id === id)?.mode || 'general') }

  return <div className="flex h-dvh bg-white text-gray-900 dark:bg-gray-900 dark:text-gray-100 print:h-auto">
    {open && <Sidebar chats={chats} activeId={activeId} onNew={() => openChat(null)} onOpen={openChat}
      onDelete={id => { if (busy) return; setChats(cs => cs.filter(c => c.id !== id)); if (id === activeId) openChat(null) }}
      dark={dark} onTheme={() => setDark(!dark)} />}
    <main className="flex min-w-0 flex-1 flex-col">
      <header className="no-print flex flex-wrap gap-2 p-3">
        <button className="btn" aria-label="Toggle sidebar" onClick={() => setOpen(!open)}>☰</button>
        <select aria-label="Mode" className="btn bg-transparent dark:bg-gray-900" value={mode} onChange={e => setMode(e.target.value)}>
          {Object.entries(MODES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
        <button className="btn ml-auto" disabled={!messages.length} onClick={exportMd}>Export .md</button>
        <button className="btn" disabled={!messages.length} onClick={() => window.print()}>Export PDF</button>
      </header>
      <div className="flex-1 overflow-y-auto p-4 print:overflow-visible">
        <div className="mx-auto max-w-3xl space-y-5">
          {!messages.length && <div className="pt-16">
            <h1 className="mb-6 text-3xl font-semibold">What shall we work on?</h1>
            <div className="grid gap-3 sm:grid-cols-2">
              {STARTERS.map(([m, t]) => <button key={t} className="btn !p-4 text-left" onClick={() => send(t, m)}>{t}</button>)}
            </div>
          </div>}
          {messages.map((m, i) => <Message key={`${activeId}-${i}`} m={m} onQuiz={makeQuiz} busy={busy} onEdit={() => editMessage(i)} />)}
          {step !== null ? <Pipeline step={step} /> : busy && <p role="status">Thinking…</p>}
          {quiz && <Quiz items={quiz} onClose={() => setQuiz(null)} />}
          <div ref={end} />
        </div>
      </div>
      <footer className="no-print mx-auto w-full max-w-3xl p-3">
        {error && <p role="alert" className="mb-2 text-sm text-red-600">{error}</p>}
        {doc && <p className="mb-2 text-sm">Asking about: {doc.name} <button className="underline" onClick={() => setDocs(d => ({ ...d, [activeId || 'new']: undefined }))}>Remove</button></p>}
        <textarea aria-label="Message" rows="3" value={input} placeholder="Message OmniChat AI"
          className="w-full rounded-xl border border-teal-900/30 bg-transparent p-3 dark:border-teal-100/30"
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); send() } }} />
        <div className="flex flex-wrap gap-2">
          <label className="btn cursor-pointer">Attach PDF/CSV<input type="file" accept=".pdf,.csv,.txt,.md" className="sr-only" onChange={attach} /></label>
          <button className={`btn ${agent ? '!bg-teal-700 text-white' : ''}`} aria-pressed={agent} disabled={busy} onClick={() => setAgent(!agent)}>Agentic Workflow 🤖</button>
          <button className="btn" onClick={listen}>🎤 Voice</button>
          <button className="btn" disabled={!input.trim() || busy} onClick={enhance}>✨ Improve prompt</button>
          <button className="btn ml-auto !bg-teal-700 text-white" disabled={!input.trim() || busy} onClick={() => send()}>Send</button>
        </div>
      </footer>
    </main>
  </div>
}