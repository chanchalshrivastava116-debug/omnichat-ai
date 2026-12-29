export default function Sidebar({ chats, activeId, onNew, onOpen, onDelete, dark, onTheme }) {
  return <aside className="no-print flex w-60 shrink-0 flex-col gap-2 bg-teal-950 p-3 text-teal-50">
    <button className="btn !border-teal-100/30" onClick={onNew}>+ New Chat</button>
    <nav className="flex-1 overflow-y-auto">
      {chats.map(c => <div key={c.id} className={`flex rounded-lg ${c.id === activeId ? 'bg-teal-800' : ''}`}>
        <button className="flex-1 truncate p-2 text-left text-sm" onClick={() => onOpen(c.id)}>{c.title}</button>
        <button className="px-2" aria-label="Delete chat" onClick={() => onDelete(c.id)}>×</button>
      </div>)}
    </nav>
    <button className="btn !border-teal-100/30" onClick={onTheme}>{dark ? 'Light mode' : 'Dark mode'}</button>
  </aside>
}
