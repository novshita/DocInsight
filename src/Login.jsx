import { useState, useEffect } from 'react';
import { BrandLink } from './ProfileMenu.jsx';
import { Logo } from './Logo.jsx';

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
      <form className="loginL" onSubmit={(e) => { e.preventDefault(); go('batch'); }}>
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
        <button type="button" className="btn ghost" onClick={() => go('batch')}>Continue with company SSO</button>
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

