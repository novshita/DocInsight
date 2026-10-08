import { useState, useEffect, useRef } from 'react';
import { DOCS, TYPES, GROUPS, fieldsFor, answer } from './data.js';

const Logo = ({ sub }) => (
  <div className={'brand' + (sub ? ' brandSub' : '')}>
    <div className="logo">{sub ? 'STG' : <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round"><path d="M3 9c3-4 6-4 9 0s6 4 9 0M3 16c3-4 6-4 9 0s6 4 9 0" /></svg>}</div>
    {sub ? <span className="brandName">Document<br />Management</span> : <div><b>STG</b></div>}
  </div>
);
const Conf = ({ c }) => <span className={'conf ' + (c < 95 ? 'amber' : 'green')}>{c < 95 && '⚠ '}{c}%</span>;
const Invoice = () => (
  <div className="paper">
    <div className="ph"><span><i className="sq" />Meridian Logistics</span><span className="inv">INVOICE<small>INV-8842</small></span></div>
    <div className="meta"><div><small>ISSUED</small>2026-09-28</div><div className="hl"><small>DUE</small>2026-10-28</div><div><small>TERMS</small>Net 30</div></div>
    <div className="lines"><u /><u /><u /></div>
    <div className="tot"><div><span>Subtotal</span><span>$44,680.00</span></div><div><span>Tax</span><span>$3,570.00</span></div><div><b>Total due (USD)</b><b>$48,250.00</b></div></div>
  </div>
);

function Fields({ fields, grouped, view }) {
  if (view === 'json') return <pre className="json">{JSON.stringify(Object.fromEntries(fields.map((f) => [f.k, f.v])), null, 2)}</pre>;
  const rows = (g) => fields.filter((f) => !g || f.g === g).map((f) => (
    <div key={f.k} className={'row' + (f.c < 90 ? ' warn' : '')}><code>{f.k}</code><span>{f.v}</span><Conf c={f.c} /></div>));
  if (grouped) return GROUPS.map((g) => <div className="grp" key={g}><h6>{g}</h6>{rows(g)}</div>);
  return <div className="tbl"><div className="row head"><span>FIELD</span><span>VALUE</span><span>CONF.</span></div>{rows()}</div>;
}
const Toggle = ({ view, set }) => (
  <div className="toggle"><button className={view === 'table' ? 'on' : ''} onClick={() => set('table')}>Table</button><button className={view === 'json' ? 'on' : ''} onClick={() => set('json')}>{'{ } JSON'}</button></div>
);

/* ---------------- Login ---------------- */
export function Login({ v, go, back, canGoBack }) {
  const [email, setEmail] = useState('novshita.a@stglabs.in');
  const [pw, setPw] = useState('');
  const [show, setShow] = useState(false);
  return (
    <div className="login">
      <form className="loginL" onSubmit={(e) => { e.preventDefault(); go('home'); }}>
        <div className="loginBrandRow">{canGoBack && <button type="button" className="backButton" onClick={back}>← <span>Back</span></button>}<Logo sub /></div>
        <h1>Welcome <em>back</em></h1>
        <p className="lead">Sign in to open your library and chat with your documents.</p>
        <label className="field">Work email<div><input value={email} onChange={(e) => setEmail(e.target.value)} /></div></label>
        <label className="field">Password
          <div><input type={show ? 'text' : 'password'} value={pw} onChange={(e) => setPw(e.target.value)} placeholder={v === 'b' ? '••••••' : 'Any password works'} />
            <button type="button" className="link" onClick={() => setShow(!show)}>{show ? 'Hide' : 'Show'}</button></div></label>
        <div className="between"><label className="chk"><input type="checkbox" defaultChecked /> Keep me signed in on this device</label><a className="link">Forgot password?</a></div>
        <button className="btn" type="submit">Sign in →</button>
        <div className="or"><span>or</span></div>
        <button type="button" className="btn ghost" onClick={() => go('home')}>Continue with company SSO</button>
        <p className="safe">🛡 Documents stay inside your workspace.</p>
      </form>
      {v === 'a' ? (
        <div className="loginR">
          <div className="fcard"><div><b>INV-8842.pdf</b><small>Uploaded · 2 pages</small></div><span className="conf green">Invoice</span></div>
          <div className="ask">
            <div className="askh"><b>✦ Ask your documents</b><small>12 files in library</small></div>
            <div className="bub u">When is the Meridian invoice due?</div>
            <div className="bub a">Invoice INV-8842 is due on 2026-10-28 (Net 30). Total due is $48,250.00.</div>
            <div className="mono"><small>EXTRACTED FIELDS</small>vendor: Meridian Logistics<br />invoice_number: INV-8842<br />total_due: 48250.00</div>
            <div className="fake">Ask anything across your documents</div>
          </div>
          <p className="tag"><b>Classify. Extract. Ask.</b> Every PDF, one library.</p>
        </div>
      ) : (
        <div className="loginR">
          <div className="orb big" />
          <span className="chip loginFileChip">INV-8842.pdf · Invoice</span>
          <span className="chip loginContractChip">Contract</span>
          <div className="bub u fl loginUserBubble">When is the Meridian invoice due?</div>
          <div className="bub a fl loginAnswerBubble">Invoice INV-8842 is due on 2026-10-28 (Net 30). Total due is $48,250.00.</div>
          <div className="mono fl loginFieldsCard">vendor: Meridian Logistics<br />invoice_number: INV-8842<br />total_due: 48250.00</div>
          <span className="chip loginNdaChip">NDA</span>
          <span className="chip loginReportChip">Report</span>
        </div>
      )}
    </div>
  );
}

/* ---------------- Home ---------------- */
export function Home({ v, go, back, canGoBack }) {
  if (v === 'b') return (
    <div className="home homeB fixedCanvas">
      <header className="welcomeHead">
        <div className="welcomeBrandGroup">{canGoBack && <button className="backButton" onClick={back}>← <span>Back</span></button>}<Logo sub /></div>
        <span className="signedIn"><i>✓</i> You’re signed in. Let’s get started.</span>
      </header>
      <section className="welcomeIntro">
        <span className="pill">How it works</span>
        <h1>Your documents. <em>Structured in seconds.</em></h1>
        <p>Turn invoices, PDFs, Word documents and bank statements into ready-to-use tables and JSON.</p>
        <div className="process"><span><i>1</i>Upload</span><b /><span><i>2</i>Extract</span><b /><span><i>3</i>Structure</span></div>
      </section>
      <section className="welcomeWorkflow">
        <svg className="workflowConnectors" viewBox="0 0 1100 440" preserveAspectRatio="none" aria-hidden="true">
          <path d="M235 180 C285 180 310 210 365 210" />
          <path d="M640 210 C690 210 705 105 750 105" />
          <path d="M640 210 C690 210 705 335 750 335" />
        </svg>
        <div className="sampleColumn">
          <small className="eyebrow">YOUR DOCUMENTS</small>
          <div className="sampleHalo" />
          <article className="sampleInvoice">
            <small>MERIDIAN LOGISTICS</small><h3>Invoice</h3><span>INV-8842</span>
            <hr /><p>Freight &amp; logistics services<br />Due 28 Oct 2026 · Net 30</p>
            <small className="totalLabel">TOTAL DUE</small><strong>$48,250.00</strong>
            <span className="pdfTag">Invoice · PDF</span>
          </article>
          <div className="queued"><i>3</i> documents queued for extraction</div>
        </div>
        <div className="extractVisual">
          <div className="extractHalo"><div className="extractCore"><strong>10</strong><span>fields · 2 to review</span></div></div>
        </div>
        <div className="resultColumn">
          <article className="resultCard structured">
            <header><b>▦ &nbsp;Structured table</b><small>4 fields</small></header>
            <div className="resultHead"><span>FIELD</span><span>VALUE</span></div>
            {[['Vendor', 'Meridian Logistics'], ['Invoice number', 'INV-8842'], ['Total due', '$48,250.00'], ['Due date', '2026-10-28']].map(([k, val]) => <div className="resultRow" key={k}><span>{k}</span><b>{val}</b></div>)}
          </article>
          <article className="resultCard jsonCard"><header><b><code>{'{ }'}</code> &nbsp;JSON</b><small>Ready to use</small></header><pre>{`{\n  "vendor": "Meridian Logistics",\n  "invoice_number": "INV-8842",\n  "total_due": 48250.00,\n  "due_date": "2026-10-28"\n}`}</pre></article>
        </div>
      </section>
      <button className="btn welcomeCta" onClick={() => go('upload')}>Try for free <span>→</span></button>
      <div className="welcomeWave" />
    </div>
  );
  return (
    <div className="home">
      <div className="homeL">
        <span className="pill">Library · 400 documents</span>
        <h1>Turn any PDF into <em>data</em></h1>
        <p className="lead">Pick a document from your library. STG classifies it, extracts the key fields and lets you ask questions about it.</p>
        <div className="btns">
          <button className="btn" onClick={() => go('workspace')}>Choose from library →</button>
          <button className="btn ghost" onClick={() => go('upload')}>⬆ Upload a PDF</button>
        </div>
        <p className="safe">🛡 Documents stay inside your workspace.</p>
      </div>
      <div className="homeR">
        <div className="orb huge" />
        <div className="tilt"><Invoice /></div>
        <span className="chip" style={{ top: '34%', right: '2%' }}><code>invoice_number:</code> INV-8842</span>
        <span className="chip" style={{ top: '66%', left: '6%' }}><code>due_date:</code> 2026-10-28</span>
        <span className="chip" style={{ top: '76%', right: '6%' }}><code>total_due:</code> 48250.00</span>
        {v === 'b' && <span className="chip dark" style={{ bottom: '5%', left: '38%' }}>✦ Click to extract a document</span>}
      </div>
    </div>
  );
}

/* ---------------- Library ---------------- */
export function Library({ go }) {
  const [query, setQuery] = useState('');
  const [type, setType] = useState('All types');
  const [selected, setSelected] = useState(1);
  const documents = DOCS.filter((doc) =>
    doc.name.toLowerCase().includes(query.toLowerCase()) && (type === 'All types' || doc.type === type),
  );
  const selectedDocument = DOCS.find((doc) => doc.id === selected);

  return (
    <main className="libraryPage">
      <header className="libraryHeader">
        <Logo sub />
        <nav className="libraryNav" aria-label="Main navigation">
          <button className="active" aria-current="page">Library</button>
          <button onClick={() => go('recents')}>Recents</button>
          <button onClick={() => go('workspace')}>Chat</button>
        </nav>
        <div className="av">NA</div>
      </header>

      <section className="libraryIntro">
        <div><span className="pill">450 documents</span><h1>Your library</h1><p>Browse and organize your extracted documents.</p></div>
        <button className="btn" onClick={() => go('upload')}>＋ Upload documents</button>
      </section>

      <section className="libraryCard">
        <div className="libraryTools">
          <label className="librarySearch"><span aria-hidden="true">⌕</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search documents" /></label>
          <select value={type} onChange={(event) => setType(event.target.value)} aria-label="Filter documents by type">
            <option>All types</option>{TYPES.map((item) => <option key={item}>{item}</option>)}
          </select>
          <span className="libraryResultCount">{documents.length} shown</span>
        </div>
        <div className="libraryTable" role="table" aria-label="Document library">
          <div className="libraryTableHead" role="row"><span>DOCUMENT</span><span>TYPE</span><span>ADDED</span><span>STATUS</span></div>
          {documents.slice(0, 12).map((doc) => (
            <button className={`libraryDocumentRow${selected === doc.id ? ' selected' : ''}`} key={doc.id} onClick={() => setSelected(doc.id)} role="row">
              <span className="libraryDocName"><i aria-hidden="true">▤</i><strong>{doc.name.endsWith('.pdf') ? doc.name : `${doc.name}.pdf`}</strong></span>
              <span><i className={`dotc ${doc.type}`} />{doc.type}</span>
              <span>{doc.when}</span>
              <span><i className="libraryDone">✓</i> Extracted</span>
            </button>
          ))}
          {!documents.length && <p className="empty">No documents match your search.</p>}
        </div>
        <footer className="libraryFooter"><span>{documents.length ? `Showing ${Math.min(documents.length, 12)} of ${documents.length} documents` : 'No documents'}</span><button className="libraryOpenChat" disabled={!selectedDocument} onClick={() => go('workspace')}>Open selected in chat →</button></footer>
      </section>
    </main>
  );
}

/* ---------------- Upload & extract ---------------- */
export function Upload({ v, go, back, canGoBack }) {
  const [step, setStep] = useState(0);
  const [view, setView] = useState('table');
  const [saved, setSaved] = useState(false);
  const fields = fieldsFor(DOCS[0]);
  const review = fields.filter((f) => f.c < 95).length;
  useEffect(() => {
    const a = setTimeout(() => setStep(1), 1200), b = setTimeout(() => setStep(2), 3200);
    return () => { clearTimeout(a); clearTimeout(b); };
  }, []);
  const steps = ['Upload', 'Extract', 'Review & save'];
  const stages = ['Uploading', 'Reading text (OCR)', 'Classifying document', 'Extracting fields'];
  return (
    <div className="up">
      <div className="rail">
        <Logo />
        <button onClick={() => go('recents')}>🕘<small>Recents</small></button>
        <button className="on" onClick={() => go('library')}>📚<small>Library</small></button>
        <div className="av">NA</div>
      </div>
      <div className="upMain">
        <div className="upHead">
          {canGoBack && <button className="backButton" onClick={back}>← <span>Back</span></button>}
          <h2>Upload &amp; <em>extract</em></h2>
          <div className="steps">{steps.map((s, i) => (
            <span key={s} className={i < step + 1 ? 'done' : ''}><i className={'dot' + (i === step ? ' cur' : '')}>{i < step ? '✓' : i + 1}</i>{s}</span>))}</div>
        </div>
        <div className="upBody">
          <div className="upL">
            {step > 0 && <span className="conf green big">Invoice · 99%</span>}
            <Invoice />
            <small className="fname">📄 Meridian-Logistics-Invoice-8842.pdf · 2 pages · 1.2 MB</small>
          </div>
          <div className="upM">
            {v === 'b' ? (
              <div className="ring"><div className="orb" /><div className="core"><b>{step === 2 ? fields.length : '…'}</b><span>fields</span>{step === 2 && <em>{review} to review</em>}</div></div>
            ) : (<div className="orb mid" />)}
            {v === 'b'
              ? stages.map((t, i) => { const done = step === 2 || (step === 1 && i < 2); return <span key={t} className={'chip st' + i + (done ? '' : ' off')}>{done ? '✔' : '○'} {t}</span>; })
              : step === 2 && <><span className="chip" style={{ top: '30%' }}>✦ {fields.length} fields extracted</span><span className="chip warnc" style={{ top: '70%' }}>⚠ 1 needs review</span></>}
            {step < 2 && <p className="busy">{step === 0 ? 'Uploading…' : 'Extracting fields…'}</p>}
          </div>
          <div className="upR">
            {step < 2 ? <div className="card load"><div className="bar2"><i style={{ width: step === 0 ? '30%' : '75%' }} /></div><p>{step === 0 ? 'Uploading your PDF' : 'Reading text and extracting fields'}</p></div> : (
              <div className="card">
                <div className="between"><div><h3>Extracted fields</h3><small>Meridian-Logistics-Invoice-8842.pdf</small></div><Toggle view={view} set={setView} /></div>
                <Fields fields={fields} view={view} />
                <div className="btns2"><button className="btn ghost sm" onClick={() => go('home')}>🗑 Discard</button>
                  <button className="btn grow" onClick={() => { setSaved(true); setTimeout(() => go('batch'), 500); }}>{saved ? '✓ Continue to review' : 'Review batch'}</button></div>
                <small className="cen">Saves {fields.length} fields to the document record</small>
              </div>)}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------------- Workspace ---------------- */
export function Workspace({ v, back, canGoBack }) {
  const [sel, setSel] = useState([1, 2, 3]);
  const [q, setQ] = useState('');
  const [tab, setTab] = useState('all');
  const [type, setType] = useState('Type');
  const [limit, setLimit] = useState(10);
  const [active, setActive] = useState(1);
  const [view, setView] = useState('table');
  const [saved, setSaved] = useState(false);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [msgs, setMsgs] = useState([{ r: 'ai', t: 'Hi Novshita, I can answer questions across the selected documents. What would you like to know?' }]);
  const end = useRef();
  useEffect(() => { end.current?.scrollIntoView({ behavior: 'smooth' }); }, [msgs, busy]);

  const list = DOCS.filter((d) => d.name.toLowerCase().includes(q.toLowerCase()) && (tab === 'all' || sel.includes(d.id)) && (type === 'Type' || d.type === type));
  const toggle = (id) => setSel((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  const cur = sel.includes(active) ? active : sel[0];
  const fields = cur ? fieldsFor(DOCS[cur - 1]) : [];
  const short = (id) => DOCS[id - 1].name.split('-')[0];
  const send = (text) => {
    if (!text.trim() || busy) return;
    setMsgs((m) => [...m, { r: 'me', t: text }]); setInput(''); setBusy(true);
    setTimeout(() => { const a = answer(text); setMsgs((m) => [...m, { r: 'ai', t: a.t, src: a.src }]); setBusy(false); }, 900);
  };
  return (
    <div className="ws">
      <section className="panel docs">
        <div className="ph2">{canGoBack && <button className="backButton" onClick={back}>← <span>Back</span></button>}<Logo /><b className="h">Documents</b><span className="pill">{sel.length}/5 selected</span></div>
        <input className="search" placeholder="Search 400 documents..." value={q} onChange={(e) => setQ(e.target.value)} />
        <div className="filters">
          <div className="seg"><button className={tab === 'all' ? 'on' : ''} onClick={() => setTab('all')}>All</button><button className={tab === 'sel' ? 'on' : ''} onClick={() => setTab('sel')}>Selected</button></div>
          <select value={type} onChange={(e) => setType(e.target.value)}><option>Type</option>{TYPES.map((t) => <option key={t}>{t}</option>)}</select>
        </div>
        <div className="list">{list.slice(0, limit).map((d) => (
          <label key={d.id} className={'doc' + (sel.includes(d.id) ? ' on' : '')}>
            <input type="checkbox" checked={sel.includes(d.id)} disabled={!sel.includes(d.id) && sel.length >= 5} onChange={() => toggle(d.id)} />
            <span><b>{d.name}</b><small><i className={'dotc ' + d.type} />{d.type}<em>{d.when}</em></small></span>
          </label>))}
          {!list.length && <p className="empty">No documents match. Clear the search or filter.</p>}
        </div>
        <div className="foot"><small>1–{Math.min(limit, list.length)} of {list.length}</small><button className="link" onClick={() => setLimit(limit + 10)}>Load more</button></div>
      </section>

      <section className="panel chat">
        <div className="chead"><b>AI Chat</b><span>Meridian invoice: payment terms</span>
          <button className="btn ghost sm" onClick={() => setMsgs(msgs.slice(0, 1))}>+ New chat</button><div className="av">NA</div></div>
        <div className="asking"><small>Asking about</small>{sel.map((id) => <span key={id} className="tagx">{DOCS[id - 1].name.slice(0, 14)}… <button onClick={() => toggle(id)}>×</button></span>)}</div>
        <div className="msgs">
          {msgs.map((m, i) => (
            <div key={i} className={'m ' + m.r}><div className={'bub ' + (m.r === 'me' ? 'u' : 'a')}>{m.t}</div>{m.src && <span className="src">📄 {m.src}</span>}</div>))}
          {busy && <div className="m ai"><div className="bub a typing">● ● ●</div></div>}
          <div ref={end} />
        </div>
        <div className="sugg">{['What is the total due?', 'Compare outstanding amounts across these invoices'].map((s) => <button key={s} onClick={() => send(s)}>✦ {s}</button>)}</div>
        <div className="composer"><input value={input} placeholder="Ask anything across your documents" onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && send(input)} /><button onClick={() => send(input)}>↑</button></div>
      </section>

      <section className="panel fld">
        <div className="between"><h3>Extracted fields</h3><span className="conf green">Completed</span></div>
        <small>{cur ? DOCS[cur - 1].name : 'Select a document'}</small>
        <div className="between tabs"><div>{sel.map((id) => <button key={id} className={'tabp' + (id === cur ? ' on' : '')} onClick={() => setActive(id)}>{short(id)}</button>)}</div><Toggle view={view} set={setView} /></div>
        <div className="fscroll"><Fields fields={fields} grouped={v === 'b'} view={view} /></div>
        <button className="btn" onClick={() => { setSaved(true); setTimeout(() => setSaved(false), 1500); }}>{saved ? '✓ Saved' : 'Save'}</button>
        <small className="cen">Saves {fields.length} fields to the document record</small>
      </section>
    </div>
  );
}
