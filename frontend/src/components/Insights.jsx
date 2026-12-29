import { Bar, BarChart, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'

export function Chart({ type, data }) {
  const [Wrap, Series] = type === 'line' ? [LineChart, Line] : [BarChart, Bar]
  return <ResponsiveContainer width="100%" height={260}>
    <Wrap data={data}><XAxis dataKey="label" /><YAxis /><Tooltip />
      <Series dataKey="value" fill="#0d9488" stroke="#0d9488" isAnimationActive={false} />
    </Wrap>
  </ResponsiveContainer>
}

export const NAMES = ['Fact Analyst', 'Risk Reviewer', 'Solution Architect']

export function Pipeline({ step }) {
  return <ol role="status" className="flex flex-wrap gap-2">
    {NAMES.map((n, i) => <li key={n} className={`btn ${i === step ? 'animate-pulse !bg-teal-700 text-white' : ''}`}>{i + 1}. {n}{i < step ? ' ✓' : ''}</li>)}
  </ol>
}

export function Telemetry({ meta }) {
  return <p className="my-2 text-xs opacity-70">
    ⚡ {(meta.latency_ms / 1000).toFixed(1)}s latency | 🧠 {meta.model} | 🎯 {meta.confidence ?? '?'}% self-rated confidence | 📄 Source: {meta.source}
  </p>
}
