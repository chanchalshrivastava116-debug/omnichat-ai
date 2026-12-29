import { useState } from 'react'
import { Volume2, ListChecks } from 'lucide-react'
import { Chart, Telemetry, NAMES } from './Insights.jsx'
import Markdown from 'react-markdown'
import gfm from 'remark-gfm'
import { Prism as Code } from 'react-syntax-highlighter'
import { oneDark } from 'react-syntax-highlighter/dist/esm/styles/prism'

function Block({ children }) {
  const [copied, setCopied] = useState(false)
  const text = String(children.props.children || '').replace(/\n$/, '')
  const lang = children.props.className?.replace('language-', '') || 'text'
  const copy = async () => {
    await navigator.clipboard.writeText(text)
    setCopied(true); setTimeout(() => setCopied(false), 1500)
  }
  return <div className="my-3">
    <button className="btn no-print" onClick={copy}>{copied ? 'Copied' : 'Copy Code'}</button>
    <Code language={lang} style={oneDark} wrapLongLines>{text}</Code>
  </div>
}

const speak = text => {
  if (speechSynthesis.speaking) return speechSynthesis.cancel()
  speechSynthesis.speak(new SpeechSynthesisUtterance(text.replace(/[*#`|]/g, '')))
}

export default function Message({ m, onQuiz, busy, onEdit }) {
  if (m.role === 'user')
    return <div className="ml-auto w-fit max-w-[85%]">
      <div className="whitespace-pre-wrap rounded-2xl bg-teal-700 px-4 py-2 text-white">{m.text}</div>
      <button className="no-print text-xs underline" disabled={busy} onClick={onEdit}>Edit</button>
    </div>
  return <div className="md">
    {m.agents?.slice(0, 2).map((t, i) => <details key={i} className="my-2 rounded-lg border border-teal-600/40 p-2">
      <summary>{NAMES[i]}</summary><Markdown remarkPlugins={[gfm]} components={{ pre: Block }}>{t}</Markdown>
    </details>)}
    <Markdown remarkPlugins={[gfm]} components={{ pre: Block }}>{m.text}</Markdown>
    {m.chartData?.length > 0 && <Chart type={m.chartType} data={m.chartData} />}
    {m.meta && <Telemetry meta={m.meta} />}
    <div className="no-print flex gap-2">
      <button className="btn" onClick={() => speak(m.text)}><Volume2 size={14} className="inline" /> Read aloud / stop</button>
      <button className="btn" disabled={busy} onClick={() => onQuiz(m.text)}><ListChecks size={14} className="inline" /> Make quiz</button>
    </div>
  </div>
}