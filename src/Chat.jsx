import { useEffect, useRef, useState } from 'react';
import { Icon, plural } from './ui.jsx';

const SUGGEST = { Invoice: ['Which invoice is due first?', 'What is the total due?'], 'Bank statement': ['Summarize September spending'], NDA: ['What is the NDA term?'], Contract: ['When does the contract end?'], Report: ['What was net income?'] };
const short = (n) => (n.length > 30 ? n.slice(0, 28) + '…' : n);

export default function Chat({ docs, fromList, msgs, busy, onSend, onRemove, onSource, onClose }) {
  const [input, setInput] = useState('');
  const end = useRef(null);
  useEffect(() => { end.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }, [msgs, busy]);
  const ideas = [...new Set(docs.flatMap((d) => SUGGEST[d.type] || []))].slice(0, 3);
  const submit = (t) => { if (!t.trim() || busy || !docs.length) return; onSend(t); setInput(''); };
  const byId = Object.fromEntries(docs.map((d) => [d.id, d]));

  return (
    <div className="chat">
      <header className="cHead">
        <div><h2>Ask your documents</h2><small>{fromList ? `${plural(docs.length, 'document')} selected` : 'Using the open document. Tick more in the list to add them.'}</small></div>
        <button className="iconBtn closeBtn" aria-label="Close chat" onClick={onClose}><Icon n="close" /></button>
      </header>
      <div className="ctx" aria-label="Documents in this chat">
        {docs.map((d) => (
          <span key={d.id} className="ctxChip" title={d.name}><Icon n="file" size={13} />{short(d.name.replace(/\.pdf$/, ''))}{fromList && <button aria-label={`Remove ${d.name}`} onClick={() => onRemove(d.id)}><Icon n="close" size={11} strokeWidth="2.2" /></button>}</span>
        ))}
        {!docs.length && <small>No documents yet. Tick up to 5 in the list.</small>}
      </div>

      <div className="msgs" aria-live="polite">
        {msgs.map((m, i) => m.r === 'me'
          ? <div key={i} className="me">{m.t}</div>
          : (
            <div key={i} className="ai">
              <small><Icon n="spark" size={13} />DocIQ</small>
              {m.t.split('\n').map((line, j) => <p key={j}>{line}</p>)}
              {m.src?.length > 0 && <div className="sources"><span>Sources</span>{m.src.map((id) => (byId[id] ? <button key={id} onClick={() => onSource(id)}><Icon n="file" size={12} />{short(byId[id].name.replace(/\.pdf$/, ''))}</button> : null))}</div>}
            </div>
          ))}
        {busy && <div className="ai typing" aria-label="DocIQ is typing"><i /><i /><i /></div>}
        <div ref={end} />
      </div>

      {ideas.length > 0 && <div className="ideas">{ideas.map((q) => <button key={q} onClick={() => submit(q)}><Icon n="spark" size={13} />{q}</button>)}</div>}
      <form className="composer" onSubmit={(e) => { e.preventDefault(); submit(input); }}>
        <input value={input} onChange={(e) => setInput(e.target.value)} placeholder={docs.length ? `Ask across ${plural(docs.length, 'document')}` : 'Select a document first'} disabled={!docs.length} aria-label="Your question" />
        <button aria-label="Send" disabled={!input.trim() || busy || !docs.length}><Icon n="send" size={17} /></button>
      </form>
    </div>
  );
}
