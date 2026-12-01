import { useMemo, useState } from 'react';
import Chat from './Chat.jsx';
import { Icon, TypeChip, plural, useDismiss } from './ui.jsx';

// Choose which documents the chat may use, without leaving the chat.
function DocPicker({ docs, picks, max, onPick }) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const ref = useDismiss(open, () => setOpen(false));
  const shown = useMemo(() => docs.filter((d) => d.name.toLowerCase().includes(q.trim().toLowerCase())).slice(0, 40), [docs, q]);
  return (
    <div className="menuWrap pick" ref={ref}>
      <button type="button" className="ctxAdd" aria-haspopup="dialog" aria-expanded={open} onClick={() => setOpen(!open)}><Icon n="plus" size={13} />Add documents<em>{picks.length}/{max}</em></button>
      {open && (
        <div className="pickPop" role="dialog" aria-label="Choose documents">
          <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search documents" aria-label="Search documents" />
          <div className="pickList" role="listbox" aria-multiselectable="true">
            {shown.map((d) => {
              const on = picks.includes(d.id);
              return (
                <button key={d.id} role="option" aria-selected={on} className={on ? 'on' : ''} onClick={() => onPick(d.id)}>
                  <i className="chk" aria-hidden="true">{on && <Icon n="check" size={13} strokeWidth="2.4" />}</i>
                  <span title={d.name}>{d.name.replace(/\.pdf$/, '')}</span><TypeChip type={d.type} />
                </button>
              );
            })}
            {!shown.length && <p>No documents match.</p>}
          </div>
        </div>
      )}
    </div>
  );
}

// Chat at full width: past chats on the left, the conversation in the middle.
export function ChatPage({ allDocs, picks, onPick, maxPicks, history, activeId, onNew, onSwitch, onDelete, ...chatProps }) {
  const [q, setQ] = useState('');
  const list = history.filter((c) => c.title.toLowerCase().includes(q.trim().toLowerCase()));
  return (
    <section className="chatPage" aria-label="Chat">
      <aside className="cHist">
        <header><h2>Chats</h2><button className="btn ghost sm" onClick={onNew} disabled={!chatProps.msgs.length}><Icon n="plus" size={14} />New chat</button></header>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search chats" aria-label="Search chats" />
        <div className="hList">
          {list.map((c) => (
            <div key={c.id} className={'hRow' + (c.id === activeId ? ' on' : '')}>
              <button onClick={() => onSwitch(c.id)} aria-current={c.id === activeId ? 'true' : undefined}><span>{c.title}</span><em>{c.n ? plural(c.n, 'question') : 'Empty'}</em></button>
              <button className="hDel" aria-label={`Delete chat: ${c.title}`} onClick={() => onDelete(c.id)}><Icon n="close" size={13} /></button>
            </div>
          ))}
          {!list.length && <p className="hNone">No chats match.</p>}
        </div>
      </aside>
      <Chat page fromList history={history} activeId={activeId} onNew={onNew} onSwitch={onSwitch} onDelete={onDelete}
        picker={<DocPicker docs={allDocs} picks={picks} max={maxPicks} onPick={onPick} />} {...chatProps} />
    </section>
  );
}
