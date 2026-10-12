import { useState, useEffect, useRef } from 'react';
import ProfileMenu, { BrandLink, MainTabs } from './ProfileMenu.jsx';
import PdfViewer, { FloatPdf } from './PdfViewer.jsx';
import useHomeFlow from './HomeFlow.jsx';
import { fieldsFor, answer } from './data.js';

const Logo = ({ sub }) => (
  <div className={'brand' + (sub ? ' brandSub' : '')}>
    <div className="logo">{sub ? 'STG' : <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round"><path d="M3 9c3-4 6-4 9 0s6 4 9 0M3 16c3-4 6-4 9 0s6 4 9 0" /></svg>}</div>
    {sub ? <span className="brandName">Document<br />Management</span> : <div><b>STG</b></div>}
  </div>
);
const Invoice = () => (
  <div className="paper">
    <div className="ph"><span><i className="sq" />Meridian Logistics</span><span className="inv">INVOICE<small>INV-8842</small></span></div>
    <div className="meta"><div><small>ISSUED</small>2026-09-28</div><div className="hl"><small>DUE</small>2026-10-28</div><div><small>TERMS</small>Net 30</div></div>
    <div className="lines"><u /><u /><u /></div>
    <div className="tot"><div><span>Subtotal</span><span>$44,680.00</span></div><div><span>Tax</span><span>$3,570.00</span></div><div><b>Total due (USD)</b><b>$48,250.00</b></div></div>
  </div>
);

/* Login: looping product demo. A batch of documents is dumped in (paper pile), the invoice uncrumples into a holo card
   and is scanned, its fields decode into JSON (tech text) next to it, then you chat with it. */
const DEMO_Q = 'When is the Meridian invoice due?';
const DEMO_A = 'Invoice INV-8842 is due on 2026-10-28 (Net 30). Total due is $48,250.00.';
const DEMO_JSON = [['"vendor"', '"Meridian Logistics"'], ['"invoice_number"', '"INV-8842"'], ['"total_due"', '48250.00'], ['"due_date"', '"2026-10-28"']];
// kind, x, y (from the centre), rotation, drop delay (s), width, height, tint, printed text
const DEMO_PILE = [
  ['sheet', -150, 40, -14, 0, 150, 190, '#ffffff', { t: 'INVOICE', rows: ['Harbor Freight Co.', 'INV-7710 · Net 30', 'Ocean freight  $24,300.00', 'Port handling   $6,200.00'], total: 'TOTAL  $32,710.00' }],
  ['sheet', 120, 60, 11, 0.12, 140, 180, '#f4f7fd', { t: 'NDA', rows: ['Mutual Non-Disclosure', 'Atlas Mutual · STG Labs', 'Term: 3 years', 'Karnataka, India'], total: 'Cap  $500,000' }],
  ['sheet', -20, -10, -4, 0.28, 160, 200, '#ffffff', { t: 'BANK STATEMENT', rows: ['HDFC · Sep 2026', 'Opening  $182,400.00', 'Payroll   -$48,000.00', 'Rent      -$12,500.00'], total: 'Closing  $151,920.00' }],
  ['ball', -170, -120, 0, 0.4, 84, 84, null, ['INV-77', 'Net 30']],
  ['sheet', 70, -80, 17, 0.52, 130, 170, '#eef3fc', { t: 'Q3 REPORT', rows: ['Finance Team', 'Revenue  $1,280,000', 'Opex     $1,010,400'], total: 'Net  $214,300' }],
  ['ball', 150, -140, 0, 0.64, 76, 76, null, ['$48,2', 'Due']],
  ['ball', -60, 150, 0, 0.76, 90, 90, null, ['NDA', '3 yrs']],
  ['sheet', 10, 120, 7, 0.88, 150, 190, '#ffffff', { t: 'CONTRACT', rows: ['Master Services Agmt', 'Northwind Traders', 'Start 2026-10-01', 'End   2027-09-30'], total: 'Value  $320,000' }],
];
const DEMO_DATE = '2026-10-28';
const DEMO_STATUS = ['Reading 3 documents', 'Finding due dates', 'Matching sources'];
const DEMO_STEPS = ['Upload', 'Extract', 'Compare', 'Chat'];
const GLYPHS = '01<>{}[]#$%&*?ABCDEF';

// Text that scrambles into place, left to right, each time `run` turns on.
function TechText({ text, run }) {
  const [out, setOut] = useState(text);
  useEffect(() => {
    if (!run || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) { setOut(text); return undefined; }
    let frame = 0;
    const total = 22;
    const iv = setInterval(() => {
      frame += 1;
      const reveal = Math.floor((frame / total) * text.length);
      setOut(frame >= total ? text : text.split('').map((c, i) => (i < reveal || c === ' ' || c === '"' ? c : GLYPHS[Math.floor(Math.random() * GLYPHS.length)])).join(''));
      if (frame >= total) clearInterval(iv);
    }, 35);
    return () => clearInterval(iv);
  }, [run, text]);
  return out;
}

function LoginDemo() {
  const [scene, setScene] = useState('idle'); // idle, dump, pdf, json, chat, out
  const [phase, setPhase] = useState(1);     // 1 upload, 2 extract, 3 compare, 4 chat
  const [hl, setHl] = useState(0);
  const [lines, setLines] = useState(0);
  const [ask, setAsk] = useState(0);         // characters typed into the message box
  const [cur, setCur] = useState(false);     // ghost cursor on its way to Send
  const [pressed, setPressed] = useState(false);
  const [sent, setSent] = useState(false);
  const [stat, setStat] = useState(0);       // 'searching' steps shown / finished
  const [answer, setAnswer] = useState(false);
  const [chars, setChars] = useState(0);
  const [src, setSrc] = useState(false);       // proof card + highlighted date
  const [tilt, setTilt] = useState(null);
  useEffect(() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) { setScene('json'); setPhase(3); setHl(3); setLines(DEMO_JSON.length); return undefined; }
    const timers = [];
    const at = (ms, fn) => timers.push(setTimeout(fn, ms));
    const run = () => {
      setScene('idle'); setPhase(1); setHl(0); setLines(0); setAsk(0); setCur(false); setPressed(false); setSent(false); setStat(0); setAnswer(false); setChars(0); setSrc(false);
      at(400, () => setScene('dump'));
      at(2700, () => { setScene('pdf'); setPhase(2); });
      [3900, 4500, 5100].forEach((ms, i) => at(ms, () => setHl(i + 1)));
      at(6100, () => { setScene('json'); setPhase(3); });
      [6700, 7400, 8100, 8800].forEach((ms, i) => at(ms, () => setLines(i + 1)));
      const C = 11300; // chat scene: type, click send, search, answer, prove
      at(C, () => { setScene('chat'); setPhase(4); });
      at(C + 500, () => {
        let n = 0;
        const iv = setInterval(() => { n += 1; setAsk(n); if (n >= DEMO_Q.length) clearInterval(iv); }, 45);
        timers.push(iv);
      });
      at(C + 1900, () => setCur(true));
      at(C + 2450, () => setPressed(true));
      at(C + 2750, () => { setPressed(false); setSent(true); });
      [3300, 3900, 4500, 5100].forEach((ms, i) => at(C + ms, () => setStat(i + 1)));
      at(C + 5800, () => {
        setAnswer(true); setCur(false);
        let n = 0;
        const iv = setInterval(() => { n += 1; setChars(n); if (n >= DEMO_A.length) clearInterval(iv); }, 28);
        timers.push(iv);
      });
      at(C + 8100, () => setSrc(true));
      at(C + 11200, () => setScene('out'));
      at(C + 12200, run);
    };
    run();
    return () => timers.forEach((t) => { clearTimeout(t); clearInterval(t); });
  }, []);
  const chatIn = scene === 'chat';
  const pre = DEMO_A.slice(0, DEMO_A.indexOf(DEMO_DATE)), dateEnd = pre.length + DEMO_DATE.length;
  const onTilt = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    setTilt({ rx: (0.5 - y) * 18, ry: (x - 0.5) * 22, x: x * 100, y: y * 100 });
  };
  const holoStyle = tilt ? { transform: `perspective(700px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`, '--gx': tilt.x + '%', '--gy': tilt.y + '%' } : undefined;
  return (
    <div className={`loginR demo s-${scene}`} aria-hidden="true">
      <div className="orb big" />
      <div className="demoSteps">{DEMO_STEPS.map((label, i) => <span key={label} className={phase === i + 1 ? 'on' : phase > i + 1 ? 'done' : ''}><i>{phase > i + 1 ? '✓' : i + 1}</i>{label}</span>)}</div>
      <div className="demoStage">
        {DEMO_PILE.map(([kind, x, y, r, d, w, h, tone, text], i) => (
          <div key={i} className={'piece ' + kind} style={{ left: 309 + x - w / 2, top: 300 + y - h / 2, width: w, height: h, '--x': x + 'px', '--y': y + 'px', '--r': r + 'deg', '--d': d + 's' }}>
            {kind === 'sheet'
              ? <i style={{ backgroundColor: tone }}><b>{text.t}</b>{text.rows.map((row) => <span key={row}>{row}</span>)}<em>{text.total}</em></i>
              : <><i /><u>{text[0]}</u><u>{text[1]}</u></>}
          </div>
        ))}
        <span className="pileTag">8 documents dropped</span>
        <div className="demoPdf" onPointerMove={onTilt} onPointerLeave={() => setTilt(null)}>
          <div className={'holo' + (tilt ? ' hov' : '')} style={holoStyle}>
            <div className={'demoScan' + (phase === 2 ? ' go' : '')} />
            <small>MERIDIAN LOGISTICS</small>
            <h4>Invoice</h4>
            <span className={'demoMark' + (hl >= 2 ? ' on' : '')}><TechText text="INV-8842" run={hl >= 2} /></span>
            <hr />
            <p>Freight &amp; logistics services<br />Due 28 Oct 2026 · Net 30</p>
            <small className="tl">TOTAL DUE</small>
            <strong className={'demoMark' + (hl >= 3 ? ' on' : '')}><TechText text="$48,250.00" run={hl >= 3} /></strong>
            <em className="pdfTag">INV-8842.pdf</em>
            <div className="holoSheen" />
          </div>
        </div>
        <div className="demoJson">
          <header><b>{'{ }'} JSON</b><small>Ready to use</small></header>
          <pre>
            <span>{'{'}</span>
            {DEMO_JSON.map(([k, v], i) => <span key={k} className={'demoLine' + (lines > i ? ' on' : '')}>{'  '}{k}: <TechText text={v} run={lines > i} />{i < DEMO_JSON.length - 1 ? ',' : ''}</span>)}
            <span>{'}'}</span>
          </pre>
        </div>
      </div>
      <span className="chip loginFileChip bob">INV-8842.pdf · Invoice</span>
      <span className="chip loginContractChip bob b2">Contract</span>
      <div className={'demoComposer demoItem' + (chatIn ? ' in' : '')}>
        <svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="m16 9-6.3 6.3a3.2 3.2 0 0 1-4.5-4.5l6.6-6.6a2.1 2.1 0 0 1 3 3L8.2 13.8a1.1 1.1 0 0 1-1.5-1.5L12.5 6.5" /></svg>
        <span className="cText">{!sent && ask > 0 ? <>{DEMO_Q.slice(0, ask)}<i className="caret" /></> : <span className="ph">Ask anything across your documents</span>}</span>
        <b className={'cSend' + (pressed ? ' press' : '')}>→</b>
      </div>
      <svg className={'demoCursor' + (chatIn && cur ? ' go' : '')} viewBox="0 0 20 24" width="20" height="24"><path d="M3 2v17l4.6-4.2L10.8 22l2.9-1.3-3.2-7.1H17z" fill="#14123a" stroke="#fff" strokeWidth="1.4" strokeLinejoin="round" /></svg>
      <div className={'bub u fl loginUserBubble demoItem' + (chatIn && sent ? ' in' : '')}>{DEMO_Q}</div>
      <div className={'demoStatus demoItem' + (chatIn && sent && !answer ? ' in' : '')}>
        {DEMO_STATUS.map((label, i) => (
          <div key={label} className={'st' + (stat > i ? ' shown' : '') + (stat > i + 1 ? ' done' : '')}><i>{stat > i + 1 ? '✓' : ''}</i><span><TechText text={label} run={stat > i} /></span></div>
        ))}
      </div>
      <div className={'bub a fl loginAnswerBubble demoItem' + (chatIn && answer ? ' in' : '') + (src ? ' hlOn' : '')}>
        <span className="ghost">{DEMO_A}</span>
        <span className="typed">{DEMO_A.slice(0, Math.min(chars, pre.length))}<mark>{DEMO_A.slice(pre.length, Math.min(Math.max(chars, pre.length), dateEnd))}</mark>{DEMO_A.slice(dateEnd, Math.max(chars, dateEnd))}</span>
      </div>
      <i className={'demoLink demoItem' + (chatIn && src ? ' in' : '')} />
      <div className={'demoProof demoItem' + (chatIn && src ? ' in' : '')}>
        <header><b>INV-8842.pdf</b><small>Invoice</small></header>
        <div className="pr hit"><span>Due date</span><b>{DEMO_DATE}</b></div>
        <div className="pr"><span>Total due</span><b>$48,250.00</b></div>
      </div>
      <div className={'demoSource demoItem' + (chatIn && src ? ' in' : '')}><span>Source</span><b>INV-8842.pdf</b></div>
      <span className="chip loginNdaChip bob b3">NDA</span>
      <span className="chip loginReportChip bob b4">Report</span>
    </div>
  );
}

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
        <LoginDemo />
      )}
    </div>
  );
}

/* ---------------- Home ---------------- */
export function Home({ v, go, back, canGoBack }) {
  const flowRoot = useRef(null);
  useHomeFlow(flowRoot);
  if (v === 'b') return (
    <div className="home homeB fixedCanvas" ref={flowRoot}>
      <header className="welcomeHead">
        <div className="welcomeBrandGroup">{canGoBack && <button className="backButton" onClick={back}>← <span>Back</span></button>}<BrandLink go={go}><Logo sub /></BrandLink></div>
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
          <path id="wire-in" d="M235 180 C285 180 310 210 365 210" />
          <path id="wire-table" d="M640 210 C690 210 705 105 750 105" />
          <path id="wire-json" d="M640 210 C690 210 705 335 750 335" />
          <path className="wireTrace" data-trace="wire-in" pathLength="1" d="M235 180 C285 180 310 210 365 210" />
          <path className="wireTrace" data-trace="wire-table" pathLength="1" d="M640 210 C690 210 705 105 750 105" />
          <path className="wireTrace" data-trace="wire-json" pathLength="1" d="M640 210 C690 210 705 335 750 335" />
        </svg>
        <div className="sampleColumn">
          <small className="eyebrow">YOUR DOCUMENTS</small>
          <div className="sampleHalo" />
          <div className="docFan" aria-hidden="true">
            
            {[['DOCX', 'f1'], ['XLSX', 'f2'], ['JPG', 'f3'], ['CSV', 'f4']].map(([label, cls]) => (
              <div key={label} className={'fanSheet ' + cls}><em>{label}</em><i /><i /><i /><i /></div>
            ))}
            <span className="fanGlint" />
          </div>
          <article className="sampleInvoice">
            <small><span className="hlTxt" data-id="src-vendor">MERIDIAN LOGISTICS</span></small><h3>Invoice</h3><span><span className="hlTxt" data-id="src-invno">INV-8842</span></span>
            <hr /><p>Freight &amp; logistics services<br /><span className="hlTxt" data-id="src-due">Due 28 Oct 2026</span> · Net 30</p>
            <small className="totalLabel">TOTAL DUE</small><strong><span className="hlTxt" data-id="src-total">$48,250.00</span></strong>
            <span className="pdfTag">Invoice · PDF</span>
          </article>
          <div className="queued"><i>3</i> documents queued for extraction</div>
        </div>
        <div className="extractVisual">
          <div className="extractHalo" data-id="orb" title="Click to replay"><div className="extractCore"><strong data-id="count">0</strong><span className="flowSub" data-id="sub">fields · 2 to review</span></div></div>
        </div>
        <div className="resultColumn">
          <article className="resultCard structured">
            <header><b>▦ &nbsp;Structured table</b><small>4 fields</small></header>
            <div className="resultHead"><span>FIELD</span><span>VALUE</span></div>
            {[['Vendor', 'Meridian Logistics', 'row-vendor'], ['Invoice number', 'INV-8842', 'row-invno'], ['Total due', '$48,250.00', 'row-total'], ['Due date', '2026-10-28', 'row-due']].map(([k, val, id]) => <div className="resultRow" key={k} data-id={id}><span>{k}</span><b className="flowVal">{val}</b></div>)}
          </article>
          <article className="resultCard jsonCard"><header><b><code>{'{ }'}</code> &nbsp;JSON</b><small>Ready to use</small></header>
            <pre>
              <span className="jb">{'{'}</span>
              {['  "vendor": "Meridian Logistics",', '  "invoice_number": "INV-8842",', '  "total_due": 48250.00,', '  "due_date": "2026-10-28"'].map((text, i) => (
                <span className="jl" key={i} data-id={'json-' + i} data-text={text}><span className="g">{text}</span><span className="t" /></span>
              ))}
              <span className="jb">{'}'}</span>
            </pre></article>
        </div>
      </section>
      <div className="flowTokens" aria-hidden="true" />
      <button className="btn welcomeCta" onClick={() => go('batch')}>Try for free <span>→</span></button>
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
          <button className="btn ghost" onClick={() => go('batch')}>⬆ Upload a PDF</button>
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
const LIB_TYPES = ['Invoice', 'Bank statement', 'Report', 'Contract', 'NDA'];
const LIB_COLLECTIONS = [['All documents', null], ['Invoices', 'Invoice'], ['Bank statements', 'Bank statement'], ['Reports', 'Report'], ['Contracts', 'Contract'], ['NDAs', 'NDA']];
const LIB_FRAME = [
  ['Meridian-Logistics-Invoice-8842', 'Invoice', 2, 98, 'Extracted', 'Today', true], ['Q3-Financial-Report', 'Report', 18, 93, 'Extracted', 'Today', false],
  ['Cobalt-Invoice-3391', 'Invoice', 2, 99, 'Extracted', 'Today', false], ['Atlas-Mutual-NDA', 'NDA', 6, 91, 'Needs review', 'Yesterday', false],
  ['Northwind-MSA-2026', 'Contract', 22, 90, 'Needs review', 'Yesterday', false], ['HDFC-Statement-Sep', 'Bank statement', 2, 96, 'Extracted', 'Oct 7', true],
  ['Harbor-Freight-Invoice-7710', 'Invoice', 3, 97, 'Extracted', 'Oct 6', false], ['Orion-Services-Agreement', 'Contract', 12, 94, 'Extracted', 'Oct 5', false],
];
const LIB_COUNTS = { Invoice: 182, 'Bank statement': 96, Report: 74, Contract: 58, NDA: 40 };
const LIB_NAMES = ['Summit', 'Pioneer', 'Nimbus', 'Vertex', 'Lumen', 'Kestrel', 'Aurora', 'Zenith'];
const LIB_DOCS = (() => {
  const pool = LIB_TYPES.flatMap((t) => Array(LIB_COUNTS[t] - LIB_FRAME.filter((f) => f[1] === t).length).fill(t));
  const rest = pool.length;
  const docs = LIB_FRAME.map(([name, type, pages, conf, status, when, star], i) => ({ id: i + 1, name: name + '.pdf', type, pages, conf, status, when, star }));
  for (let i = 0; i < rest; i++) {
    const id = i + 9, type = pool[(i * 7) % rest];
    const status = id % 41 === 5 && id < 450 ? 'Needs review' : id % 149 === 3 ? 'Processing' : 'Extracted';
    docs.push({ id, name: `${LIB_NAMES[id % 8]}-${type.replace(' ', '-')}-${1000 + id}.pdf`, type, pages: 1 + ((id * 5) % 20), conf: status === 'Needs review' ? 86 + (id % 5) : 93 + (id % 7), status, when: 'Oct ' + (4 - (id % 4)) + (id > 60 ? ' ' : ''), star: id % 67 === 30 && id < 400 });
  }
  return docs;
})();
const LIB_SPECIAL = [['Needs review', (d) => d.status === 'Needs review', '#d4a24c'], ['Favorites', (d) => d.star, '#7ba3dc'], ['Processing', (d) => d.status === 'Processing', '#4a76b8']];
const FolderIcon = () => <svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" aria-hidden="true"><path d="M2.5 5.5a1 1 0 0 1 1-1h4l1.6 1.8h7.4a1 1 0 0 1 1 1v7.7a1 1 0 0 1-1 1h-13a1 1 0 0 1-1-1z" /></svg>;
const FileIcon = () => <svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" aria-hidden="true"><path d="M5 2.5h6.5L15 6v11.5H5zM11.5 2.5V6H15" /></svg>;
const Star = ({ on }) => <svg viewBox="0 0 20 20" width="18" height="18" fill={on ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" aria-hidden="true"><path d="m10 2.8 2.2 4.6 5 .7-3.6 3.5.9 5-4.5-2.4-4.5 2.4.9-5L2.8 8.1l5-.7z" /></svg>;
const PAGE_SIZE = 8;

export function Library({ go }) {
  const [query, setQuery] = useState('');
  const [type, setType] = useState('All types');
  const [status, setStatus] = useState('Status');
  const [collection, setCollection] = useState('All documents');
  const [sort, setSort] = useState('Newest first');
  const [layout, setLayout] = useState('list');
  const [page, setPage] = useState(1);
  const [picked, setPicked] = useState([1, 2, 3]);
  const [stars, setStars] = useState(() => new Set(LIB_DOCS.filter((d) => d.star).map((d) => d.id)));

  const special = LIB_SPECIAL.find(([n]) => n === collection);
  const coll = LIB_COLLECTIONS.find(([n]) => n === collection);
  let docs = LIB_DOCS.filter((d) => d.name.toLowerCase().includes(query.toLowerCase())
    && (type === 'All types' || d.type === type) && (status === 'Status' || d.status === status)
    && (special ? special[1]({ ...d, star: stars.has(d.id) }) : !coll?.[1] || d.type === coll[1]));
  if (sort === 'Oldest first') docs = [...docs].reverse();
  if (sort === 'Name A–Z') docs = [...docs].sort((a, b) => a.name.localeCompare(b.name));
  const pages = Math.max(1, Math.ceil(docs.length / PAGE_SIZE));
  const current = Math.min(page, pages);
  const rows = docs.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);
  const count = (fn) => LIB_DOCS.filter((d) => fn({ ...d, star: stars.has(d.id) })).length;
  const reset = (fn) => (e) => { fn(e.target.value); setPage(1); };
  const togglePick = (id) => setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : p.length < 5 ? [...p, id] : p));
  const toggleStar = (id) => setStars((s) => { const n = new Set(s); n.has(id) ? n.delete(id) : n.add(id); return n; });
  const downloadJson = () => {
    const out = Object.fromEntries(LIB_DOCS.filter((d) => picked.includes(d.id)).map((d) => [d.name, Object.fromEntries(fieldsFor(d).map((f) => [f.k, f.v]))]));
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify(out, null, 2)], { type: 'application/json' }));
    a.download = 'library-selection.json'; a.click(); URL.revokeObjectURL(a.href);
  };
  const statusClass = (st) => st.toLowerCase().replace(' ', '');
  const confClass = (c) => (c >= 95 ? 'good' : 'warn');

  return (
    <main className="libraryPage lbPage">
      <i className="lbOrb" aria-hidden="true" />
      <svg className="recentWaves" viewBox="0 0 1440 150" preserveAspectRatio="none" aria-hidden="true"><path className="tintWave" d="M0 65C220 14 337 121 565 73s367-20 504 18 245 18 371-14v73H0z" /><path className="blueWave" d="M0 98c206-49 376 22 580-4s336-28 502-1 247 29 358 7v50H0z" /></svg>
      <header className="libraryHeader">
        <BrandLink go={go}><Logo sub /></BrandLink>
        <MainTabs active="library" go={go} className="libraryNav" />
        <ProfileMenu go={go} className="av" />
      </header>

      <div className="lbBody">
        <aside className="lbSide" aria-label="Collections">
          <small className="lbEyebrow">COLLECTIONS</small>
          <div className="lbSideCard">
            <div className="lbSideList">
              {LIB_COLLECTIONS.map(([name, t]) => (
                <button key={name} className={collection === name ? 'on' : ''} onClick={() => { setCollection(name); setPage(1); }}>
                  <FolderIcon /><span>{name}</span><b>{t ? LIB_COUNTS[t] : LIB_DOCS.length}</b>
                </button>
              ))}
            </div>
            <hr />
            <div className="lbSideList lbSpecial">
              {LIB_SPECIAL.map(([name, fn, color]) => (
                <button key={name} className={collection === name ? 'on' : ''} onClick={() => { setCollection(name); setPage(1); }}>
                  <i style={{ background: color }} /><span>{name}</span><b>{count(fn)}</b>
                </button>
              ))}
            </div>
            <div className="lbStorage"><div><span>Storage</span><b>2.1 / 5 GB</b></div><div className="lbBar"><i style={{ width: '42%' }} /></div></div>
          </div>
        </aside>

        <section className="lbMain">
          <h1>Library</h1>
          <p className="lbSub">{LIB_DOCS.length} documents · pick up to 5 to chat with</p>
          <div className="lbTools">
            <label className="lbSearch"><svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true"><circle cx="9" cy="9" r="5.5" /><path d="m13.5 13.5 3.5 3.5" /></svg><input value={query} onChange={reset(setQuery)} placeholder={`Search ${LIB_DOCS.length} documents...`} /></label>
            <select className={'lbPill' + (type !== 'All types' ? ' on' : '')} value={type} onChange={reset(setType)} aria-label="Filter by type"><option>All types</option>{LIB_TYPES.map((t) => <option key={t}>{t}</option>)}</select>
            <select className={'lbPill' + (status !== 'Status' ? ' on' : '')} value={status} onChange={reset(setStatus)} aria-label="Filter by status"><option>Status</option><option>Extracted</option><option>Needs review</option><option>Processing</option></select>
            <span className="lbSpacer" />
            <select className="lbSort" value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort documents"><option>Newest first</option><option>Oldest first</option><option>Name A–Z</option></select>
            <div className="lbLayout" role="group" aria-label="Layout">
              <button className={layout === 'list' ? 'on' : ''} aria-label="List view" onClick={() => setLayout('list')}><svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M4 5.5h12M4 10h12M4 14.5h12" /></svg></button>
              <button className={layout === 'grid' ? 'on' : ''} aria-label="Grid view" onClick={() => setLayout('grid')}><svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.6"><rect x="3.5" y="3.5" width="5" height="5" rx="1" /><rect x="11.5" y="3.5" width="5" height="5" rx="1" /><rect x="3.5" y="11.5" width="5" height="5" rx="1" /><rect x="11.5" y="11.5" width="5" height="5" rx="1" /></svg></button>
            </div>
          </div>

          <div className="lbCard">
            {layout === 'list' && <div className="lbHead"><span /><span>NAME</span><span>TYPE</span><span>PAGES</span><span>CONFIDENCE</span><span>STATUS</span><span>ADDED</span><span /></div>}
            <div className={layout === 'grid' ? 'lbGrid' : 'lbRows'}>
              {rows.map((d) => (
                <div key={d.id} className={`lbRow${picked.includes(d.id) ? ' picked' : ''}`}>
                  <input type="checkbox" checked={picked.includes(d.id)} disabled={!picked.includes(d.id) && picked.length >= 5} onChange={() => togglePick(d.id)} aria-label={`Select ${d.name}`} />
                  <span className="lbName"><i><FileIcon /></i><span><strong>{d.name}</strong><small>{d.pages} pages</small></span></span>
                  <span><em className={`lbType t${d.type.replace(' ', '')}`}>{d.type}</em></span>
                  <span className="lbPages">{d.pages}</span>
                  <span><em className={`lbConf ${confClass(d.conf)}`}>{d.conf}%</em></span>
                  <span><em className={`lbStatus ${statusClass(d.status)}`}><i />{d.status}</em></span>
                  <span className="lbWhen">{d.when}</span>
                  <span className="lbActs"><button className={stars.has(d.id) ? 'on' : ''} aria-label={stars.has(d.id) ? 'Remove favorite' : 'Add favorite'} onClick={() => toggleStar(d.id)}><Star on={stars.has(d.id)} /></button><button aria-label="More actions">•••</button></span>
                </div>
              ))}
              {!rows.length && <p className="empty">No documents match your search.</p>}
            </div>
            <footer className="lbFoot">
              <span>{docs.length ? `Showing ${(current - 1) * PAGE_SIZE + 1}–${(current - 1) * PAGE_SIZE + rows.length} of ${docs.length}` : 'No documents'}</span>
              <span className="lbPager"><button disabled={current <= 1} onClick={() => setPage(current - 1)}>‹ Previous</button><b>{current} of {pages}</b><button disabled={current >= pages} onClick={() => setPage(current + 1)}>Next ›</button></span>
            </footer>
          </div>
          <div className="lbActions">
            <button disabled={!picked.length} onClick={downloadJson}>⤓ JSON</button>
          </div>
        </section>
      </div>
    </main>
  );
}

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

export function Workspace({ go }) {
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
          {viewer && open.some((i) => !popped.includes(i)) && <PdfViewer docs={viewDocs} open={open} popped={popped} onToggle={toggleOpen} onPop={popOut} />}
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
      {viewDocs.filter((d) => popped.includes(d.i) && open.includes(d.i)).map((d, slot) => <FloatPdf key={d.i} doc={d} slot={slot} onDock={() => dock(d.i)} onClose={() => toggleOpen(d.i)} />)}
    </main>
  );
}
