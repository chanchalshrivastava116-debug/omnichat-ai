import { useState } from 'react'

function Card({ item }) {
  const [pick, setPick] = useState(null)
  return <div className="my-3">
    <p className="font-medium">{item.q}</p>
    {item.options.map((o, i) =>
      <button key={i} onClick={() => setPick(i)}
        className={`btn mt-1 block w-full text-left ${pick !== null && i === item.answer ? '!bg-green-600/30' : pick === i ? '!bg-red-600/30' : ''}`}>{o}</button>)}
    {pick !== null && <p className="mt-1 text-sm">{item.why}</p>}
  </div>
}

export default function Quiz({ items, onClose }) {
  return <section className="no-print rounded-xl border border-teal-600 p-4">
    <button className="btn float-right" onClick={onClose}>Close quiz</button>
    <h2 className="font-semibold">Quiz and flashcards</h2>
    {items.map((q, i) => <Card key={q.q + i} item={q} />)}
  </section>
}
