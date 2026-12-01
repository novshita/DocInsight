import { useEffect, useRef, useState } from 'react';
import { Icon, plural, useDismiss } from './ui.jsx';
import Thinking from './Thinking.jsx';

const SUGGEST = { Invoice: ['Which invoice is due first?', 'What is the total due?'], 'Bank statement': ['Summarize September spending'], NDA: ['What is the NDA term?'], Contract: ['When does the contract end?'], Report: ['What was net income?'] };
const short = (n) => (n.length > 30 ? n.slice(0, 28) + '…' : n);

function History({ items, activeId, onSwitch, onDelete }) {
  const [open, setOpen] = useState(false);
  const ref = useDismiss(open, () => setOpen(false));
  return (
    <div className="menuWrap" ref={ref}>
      <button className="iconBtn" aria-label="Chat history" title="Chat history" aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen(!open)}><Icon n="clock" size={18} /></button>
      {open && (
        <div className="menu right hist" role="menu">
          <small>Chat history</small>
          {items.map((c) => (
            <div key={c.id} className={'hRow' + (c.id === activeId ? ' on' : '')}>
              <button role="menuitem" onClick={() => { onSwitch(c.id); setOpen(false); }}><span>{c.title}</span><em>{c.n ? plural(c.n, 'question') : 'Empty'}</em></button>
              <button className="hDel" aria-label={`Delete chat: ${c.title}`} onClick={() => onDelete(c.id)}><Icon n="close" size={13} /></button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// `page` is the full-width chat view; otherwise this is the narrow panel beside the document list.
export default function Chat({ page, picker, docs, fromList, msgs, history, activeId, onNew, onSwitch, onDelete, onExpand, busy, onSend, onRemove, onSource, onClose }) {
  const [input, setInput] = useState('');
  const end = useRef(null);
  useEffect(() => { end.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }, [msgs, busy]);
  const ideas = [...new Set(docs.flatMap((d) => SUGGEST[d.type] || []))].slice(0, 3);
  const submit = (t) => { if (!t.trim() || busy || !docs.length) return; onSend(t); setInput(''); };
  const byId = Object.fromEntries(docs.map((d) => [d.id, d]));

  return (
    <div className={'chat' + (page ? ' page' : '')}>
      <header className="cHead">
        <div><h2>{page ? 'Chat' : 'Ask your documents'}</h2><small>{page ? (docs.length ? `${plural(docs.length, 'document')} in this chat` : 'Add documents to ask about them') : fromList ? `${plural(docs.length, 'document')} selected` : 'Using the open document. Tick more in the list to add them.'}</small></div>
        <div className="cTools">
          <button className="iconBtn" aria-label="New chat" title="New chat" disabled={!msgs.length} onClick={onNew}><Icon n="plus" size={18} /></button>
          <span className={page ? 'histMenu' : undefined}><History items={history} activeId={activeId} onSwitch={onSwitch} onDelete={onDelete} /></span>
          {!page && <button className="iconBtn" aria-label="Open chat full width" title="Full width" onClick={onExpand}><Icon n="expand" size={17} /></button>}
          {!page && <button className="iconBtn closeBtn" aria-label="Close chat" onClick={onClose}><Icon n="close" /></button>}
        </div>
      </header>
      <div className="ctx" aria-label="Documents in this chat">
        {docs.map((d) => (
          <span key={d.id} className="ctxChip" title={d.name}><Icon n="file" size={13} />{short(d.name.replace(/\.pdf$/, ''))}{fromList && <button aria-label={`Remove ${d.name}`} onClick={() => onRemove(d.id)}><Icon n="close" size={11} strokeWidth="2.2" /></button>}</span>
        ))}
        {!docs.length && !page && <small>No documents yet. Tick up to 5 in the list.</small>}
        {picker}
      </div>

      <div className="msgs" aria-live="polite">
        {!msgs.length && !busy && <p className="chatEmpty">{docs.length ? 'New chat. Ask a question about the documents above, or try a suggestion below. Answers cite the files they came from.' : 'Add the documents you want to ask about. Answers cite the files they came from.'}</p>}
        {msgs.map((m, i) => m.r === 'me'
          ? <div key={i} className="me">{m.t}</div>
          : (
            <div key={i} className="ai">
              <small><Icon n="spark" size={13} />DocInsight</small>
              {m.t.split('\n').map((line, j) => <p key={j}>{line}</p>)}
              {m.src?.length > 0 && <div className="sources"><span>Sources</span>{m.src.map((id) => (byId[id] ? <button key={id} onClick={() => onSource(id)}><Icon n="file" size={12} />{short(byId[id].name.replace(/\.pdf$/, ''))}</button> : null))}</div>}
            </div>
          ))}
        {busy && <Thinking steps={['Reading the question', `Searching ${plural(docs.length, 'document')}`, 'Comparing the fields', 'Writing the answer']} />}
        <div ref={end} />
      </div>

      {ideas.length > 0 && <div className="ideas">{ideas.map((q) => <button key={q} onClick={() => submit(q)}><Icon n="spark" size={13} />{q}</button>)}</div>}
      <form className="composer" onSubmit={(e) => { e.preventDefault(); submit(input); }}>
        <input value={input} onChange={(e) => setInput(e.target.value)} placeholder={docs.length ? `Ask across ${plural(docs.length, 'document')}` : page ? 'Add documents to start' : 'Select a document first'} disabled={!docs.length} aria-label="Your question" />
        <button aria-label="Send" disabled={!input.trim() || busy || !docs.length}><Icon n="send" size={17} /></button>
      </form>
    </div>
  );
}
