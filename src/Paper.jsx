import { useRef, useState } from 'react';
import { paperFor } from './data.js';
import { Icon } from './ui.jsx';

// The first page of a document, drawn from its data. Documents with a real PDF show that instead.
export function PaperPreview({ doc }) {
  const p = paperFor(doc);
  return (
    <article className="paper" aria-label={`${doc.type} preview`}>
      <header><div><strong>{p.issuer}</strong><small>Fictional document</small></div><div className="pk">{p.kind}<b>{p.number}</b></div></header>
      <div className="pm">{p.meta.map(([l, v]) => <div key={l}><span>{l}</span><b>{v}</b></div>)}</div>
      {p.lines && <div className="pl">{p.lines.map(([l, v]) => <div key={l}><span>{l}</span><span>{v}</span></div>)}</div>}
      {p.clauses && p.clauses.map(([h, t]) => <section key={h}><h4>{h}</h4><p>{t}</p></section>)}
      {p.totals && <div className="pt">{p.totals.map(([l, v, s]) => <div key={l} className={s ? 'strong' : ''}><span>{l}</span><span>{v}</span></div>)}</div>}
    </article>
  );
}

export function DocView({ doc }) {
  if (doc.pdf) return <iframe className="pdfFrame" title={doc.name} src={`${import.meta.env.BASE_URL}pdfs/${encodeURIComponent(doc.name)}#navpanes=0&view=FitH`} />;
  return <div className="paperWrap"><PaperPreview doc={doc} /></div>;
}

// A document in its own window: drag by the title bar, double-click to go full screen.
export function FloatDoc({ doc, index, onExpand, onClose }) {
  const ref = useRef(null);
  const [pos, setPos] = useState(() => ({ x: Math.max(16, window.innerWidth - 600 - index * 30), y: 84 + index * 30 }));
  const startDrag = (e) => {
    if (e.target.closest('button')) return;
    const el = ref.current, start = { cx: e.clientX, cy: e.clientY, ...pos }, id = e.pointerId;
    let dragging = false;
    const move = (m) => {
      if (!dragging && Math.hypot(m.clientX - start.cx, m.clientY - start.cy) < 4) return;
      if (!dragging) { dragging = true; el.setPointerCapture(id); } // a plain click or double-click is left alone
      setPos({ x: Math.max(-300, Math.min(window.innerWidth - 120, start.x + m.clientX - start.cx)), y: Math.max(0, Math.min(window.innerHeight - 50, start.y + m.clientY - start.cy)) });
    };
    const up = () => { el.removeEventListener('pointermove', move); el.removeEventListener('pointerup', up); };
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerup', up);
  };
  return (
    <div ref={ref} className="float" style={{ left: pos.x, top: pos.y, zIndex: 40 + index }} role="dialog" aria-label={doc.name}>
      <header onPointerDown={startDrag} onDoubleClick={(e) => { if (!e.target.closest('button')) onExpand(); }}>
        <Icon n="file" size={16} /><strong title={doc.name}>{doc.name}</strong>
        <button aria-label="Full screen" title="Full screen" onClick={onExpand}><Icon n="expand" size={15} /></button>
        <button aria-label={`Close ${doc.name}`} onClick={onClose}><Icon n="close" size={15} /></button>
      </header>
      <div className="floatBody"><DocView doc={doc} /></div>
    </div>
  );
}
