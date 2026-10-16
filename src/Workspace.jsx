import { useState, useEffect, useRef, lazy, Suspense } from 'react';
import ProfileMenu, { BrandLink, MainTabs } from './ProfileMenu.jsx';
const PdfViewer = lazy(() => import('./PdfViewer.jsx'));
const FloatPdf = lazy(() => import('./PdfViewer.jsx').then((m) => ({ default: m.FloatPdf })));
import { Logo, FileIcon } from './Logo.jsx';
import { answer } from './data.js';

/* ---------------- Workspace (Chat) ---------------- */
const CHAT_DOCS = [
  ['Meridian-Logistics-Invoice-8842.pdf', 'Invoice'], ['Harbor-Freight-Invoice-7710.pdf', 'Invoice'], ['HDFC-Statement-Sep-2026.pdf', 'Bank statement'],
  ['Q3-Financial-Report.pdf', 'Report'], ['Atlas-Mutual-NDA.pdf', 'NDA'], ['Cobalt-Invoice-3391.pdf', 'Invoice'], ['Northwind-MSA-2026.pdf', 'Contract'],
];
const CHAT_SEED = [
  { r: 'me', t: 'Which invoice is due first, and did I pay either in September?' },
  { r: 'ai', t: 'Harbor Freight INV-7710 is due first, on 2026-10-14. Meridian INV-8842 ($48,250.00) follows on 2026-10-28.\nYour HDFC statement shows no payment to either vendor in September.', src: ['Harbor-Freight-Invoice-7710.pdf', 'HDFC-Statement-Sep-2026.pdf'] },
];
const Check = () => <svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m5 10.5 3.2 3.2L15 6.8" /></svg>;

function Workspace({ go }) {
  const [sel, setSel] = useState([0, 1, 2]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [msgs, setMsgs] = useState(CHAT_SEED);
  const end = useRef();
  useEffect(() => { end.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }, [msgs, busy]);
  const [open, setOpen] = useState([]);
  const [viewer, setViewer] = useState(false);
  const [popped, setPopped] = useState([]);
  // Selecting a document adds it to the chat and opens it in the viewer; deselecting removes it from both.
  const toggle = (i) => {
    if (sel.includes(i)) { setSel((x) => x.filter((n) => n !== i)); setOpen((o) => o.filter((n) => n !== i)); setPopped((p) => p.filter((n) => n !== i)); return; }
    if (sel.length >= 5) return;
    setSel((x) => [...x, i]); setOpen((o) => [...o, i]); setViewer(true);
  };
  const toggleOpen = (i) => {
    if (open.includes(i)) { setOpen((o) => o.filter((n) => n !== i)); setPopped((p) => p.filter((n) => n !== i)); } else setOpen((o) => [...o, i]);
  };
  const popOut = (i) => { setOpen((o) => (o.includes(i) ? o : [...o, i])); setPopped((p) => (p.includes(i) ? p : [...p, i])); };
  const dock = (i) => setPopped((p) => p.filter((n) => n !== i));
  const showSource = (name) => {
    const i = CHAT_DOCS.findIndex(([n]) => n === name);
    if (i < 0 || (!sel.includes(i) && sel.length >= 5)) return;
    if (!sel.includes(i)) setSel((x) => [...x, i]);
    setOpen((o) => (o.includes(i) ? o : [...o, i])); setViewer(true);
  };
  const viewDocs = sel.map((i) => ({ i, name: CHAT_DOCS[i][0], type: CHAT_DOCS[i][1] }));
  const send = (text) => {
    if (!text.trim() || busy || !sel.length) return;
    setMsgs((m) => [...m, { r: 'me', t: text }]); setInput(''); setBusy(true);
    setTimeout(() => {
      const a = answer(text);
      setMsgs((m) => [...m, { r: 'ai', t: a.t, src: a.src && [a.src.replace(/^Source: /, '').replace(/, page \d+$/, '')] }]);
      setBusy(false);
    }, 900);
  };
  const short = (n) => (n.length > 28 ? n.slice(0, 26) + '…' : n);
  return (
    <main className="chatPage">
      <header className="libraryHeader">
        <BrandLink go={go}><Logo sub /></BrandLink>
        <MainTabs active="workspace" go={go} className="libraryNav" />
        <ProfileMenu go={go} className="av" />
      </header>
      <p className="chatTagline">Invoices, bank statements and reports, answered in seconds.</p>
      <div className="chatBody">
        <aside className="chatLib" aria-label="Documents to chat with">
          <div className="chatLibHead"><h2>Library</h2><b>{sel.length} / 5</b>{sel.length > 0 && <button className="chatViewBtn" onClick={() => { setOpen(sel); setViewer(true); }}>View PDFs</button>}</div>
          <div className="chatLibList">
            {CHAT_DOCS.map(([name, type], i) => (
              <button key={name} className={sel.includes(i) ? 'on' : ''} aria-pressed={sel.includes(i)} disabled={!sel.includes(i) && sel.length >= 5} onClick={() => toggle(i)}>
                <i><FileIcon /></i><span><strong>{name}</strong><small>{type}</small></span>{sel.includes(i) && <Check />}
              </button>
            ))}
          </div>
          <small className="chatHint">Select up to 5 documents to chat with.</small>
        </aside>
        <section className="chatMain">
          <Suspense fallback={null}>{viewer && open.some((i) => !popped.includes(i)) && <PdfViewer docs={viewDocs} open={open} popped={popped} onToggle={toggleOpen} onPop={popOut} />}</Suspense>
          <h1>Chat with your <em>documents</em></h1>
          <div className="chatMsgs" aria-live="polite">
            {msgs.map((m, i) => m.r === 'me'
              ? <div key={i} className="chatUser">{m.t}</div>
              : (
                <div key={i} className="chatAnswer">
                  <small>✦ STG answer</small>
                  <p>{m.t}</p>
                  {m.src && <div className="chatSources"><span>Sources</span>{m.src.map((n) => <button key={n} onClick={() => showSource(n)}>{short(n)}</button>)}</div>}
                </div>
              ))}
            {busy && <div className="chatAnswer chatTyping">● ● ●</div>}
            <div ref={end} />
          </div>
          <div className="chatSugg">{['What is the total due?', 'Summarize September spending'].map((q) => <button key={q} onClick={() => send(q)}>✦ {q}</button>)}</div>
          <div className="chatComposer">
            <svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m16 9-6.3 6.3a3.2 3.2 0 0 1-4.5-4.5l6.6-6.6a2.1 2.1 0 0 1 3 3L8.2 13.8a1.1 1.1 0 0 1-1.5-1.5L12.5 6.5" /></svg>
            <input value={input} placeholder={`Ask anything across your ${sel.length} selected documents`} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && send(input)} />
            <button aria-label="Send" onClick={() => send(input)}>→</button>
          </div>
        </section>
      </div>
      <Suspense fallback={null}>{viewDocs.filter((d) => popped.includes(d.i) && open.includes(d.i)).map((d, slot) => <FloatPdf key={d.i} doc={d} slot={slot} onDock={() => dock(d.i)} onClose={() => toggleOpen(d.i)} />)}</Suspense>
    </main>
  );
}


export default Workspace;
