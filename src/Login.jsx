import { useEffect, useState } from 'react';
import { USER } from './data.js';
import { Icon, Logo, ThemeToggle } from './ui.jsx';
import ShinyText from './ShinyText.jsx';

const STEPS = [['1 · Upload', 'Drop in any PDF.'], ['2 · Extract', 'Key fields, pulled and checked.'], ['3 · Ask', 'Answers that cite their source.']];
const LABELS = ['01 · UPLOAD', '02 · EXTRACT', '03 · ASK'];
const FIELDS = [['Vendor', 'Meridian Logistics'], ['Invoice no.', 'INV-8842'], ['Due date', '2026-10-28'], ['Total', '$48,250.00']];
const STEP_MS = 1800; // three steps, so one full loop is 5.4s

// A card the step is not on shows three grey lines, so the deck reads as paper behind paper.
const Skeleton = ({ w }) => <div className="dkSkel">{w.map((x) => <i key={x} style={{ width: x }} />)}</div>;

function Card({ n, step }) {
  const on = step === n;
  const pos = 'p' + ((n - step + 3) % 3);
  return (
    <div className={'dkCard ' + pos} aria-hidden={!on}>
      <span className="dkLab">{LABELS[n]}</span>
      {on && n === 0 && (
        <div className="dkBody dkUp">
          <div className="dkDrop"><div className="dkFile"><span className="dkPdf">PDF</span><span><b>Meridian-Logistics-Invoice-8842.pdf</b><small>214 KB</small></span></div></div>
          <div className="dkProg"><div><i /></div><span>Classified: Invoice</span></div>
        </div>
      )}
      {on && n === 1 && (
        <>
          <div className="dkBody dkFields">{FIELDS.map(([k, v], i) => <div key={k} style={{ '--k': i }}><span>{k}</span><b>{v}</b>{i > 1 && <em className={'dkPop' + (i === 2 ? ' l' : '')}><small>{k}</small>{v}</em>}</div>)}</div>
          <div className="dkScan" />
        </>
      )}
      {on && n === 2 && (
        <div className="dkBody dkAsk">
          <div className="dkQ">When is the Meridian invoice due?</div>
          <div className="dkA">
            <small>DocInsight</small>
            <p>Invoice INV-8842 is due on <mark>2026-10-28</mark> (Net 30). Total due: $48,250.00.</p>
            <em className="dkPop l" style={{ top: 4, '--k': 0 }}><small>Due date</small>2026-10-28</em><em className="dkPop" style={{ top: 58, '--k': 1 }}><small>Total</small>$48,250.00</em>
            <span className="dkSrc"><em>SOURCE</em><b>Meridian-Logistics-Invoice-8842</b></span>
          </div>
        </div>
      )}
      {!on && <Skeleton w={[['70%', '90%', '55%'], ['60%', '85%', '72%'], ['50%', '88%', '66%']][n]} />}
    </div>
  );
}

// Three-beat product loop: upload, extract, ask. Pauses on hover and respects reduced motion.
function Demo() {
  const [i, setI] = useState(0);
  const [hold, setHold] = useState(false);
  useEffect(() => {
    if (hold || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return undefined;
    const t = setInterval(() => setI((x) => (x + 1) % 3), STEP_MS);
    return () => clearInterval(t);
  }, [hold]);
  return (
    <div className={'dk' + (hold ? ' hold' : '')} onMouseEnter={() => setHold(true)} onMouseLeave={() => setHold(false)} style={{ '--step': STEP_MS + 'ms' }}>
      <div className="dkGlow g1" aria-hidden="true" /><div className="dkGlow g2" aria-hidden="true" />
      {/* Each floating piece belongs to one step and pops in with it. */}
      {i === 0 && <>
      <div className="dkFloat fFiles" aria-hidden="true">
        <span className="fStack"><i /><i /><i /></span><span><b>8 files</b><small>merged into one</small></span>
      </div>
      <div className="dkFloat fSafe" aria-hidden="true"><span className="fLock" /><span><b>Stored securely</b><small>encrypted · 214 KB</small></span></div>
      </>}
      {i === 1 && <>
      <div className="dkFloat fConf" aria-hidden="true"><span className="fRing"><b>98%</b></span><span><b>Verified</b><small>matches source</small></span></div>
      </>}
      {i === 2 && <>
      <div className="dkFloat fRead" aria-hidden="true">
        <small>Reading…</small>
        <span className="fLine" /><span className="fLine hl"><u /></span><span className="fLine s" />
      </div>
      <div className="dkFloat fQuote" aria-hidden="true">
        <span className="fPage"><i /><i className="hl" /><i className="hl s" /><i /></span>
        <span><b>Quote found</b><small>page 3 · line 12</small></span>
      </div>
      </>}
      <div className="dkDeck" role="img" aria-label="DocInsight in three steps: upload a PDF, extract its fields, ask a question and get a cited answer">
        {[2, 1, 0].map((n) => <Card key={n} n={n} step={i} />)}
      </div>
      <div className="dkSteps" role="tablist" aria-label="How DocInsight works">
        {STEPS.map(([t, sub], n) => (
          <button key={t} role="tab" aria-selected={i === n} className={i === n ? 'on' : ''} onClick={() => setI(n)}>
            <span className="dkSeg">{n < i ? <i className="full" /> : i === n && <i key={i} />}</span>
            <b>{t}</b><span>{sub}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

export function Login({ onSignIn }) {
  const [email, setEmail] = useState(USER.email);
  const [pw, setPw] = useState('');
  const [show, setShow] = useState(false);
  return (
    <main className="login">
      <form className="loginForm" onSubmit={(e) => { e.preventDefault(); onSignIn(); }}>
        <ThemeToggle />
        <Logo size={40} />
        <h1>Welcome <em>back</em></h1>
        <p className="lead">Sign in to search your library and ask questions across your documents.</p>
        <label className="fld">Work email<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="username" /></label>
        <label className="fld">Password
          <span className="pw"><input type={show ? 'text' : 'password'} value={pw} onChange={(e) => setPw(e.target.value)} placeholder="Any password works" autoComplete="current-password" /><button type="button" onClick={() => setShow(!show)}>{show ? 'Hide' : 'Show'}</button></span>
        </label>
        <div className="between"><label className="remember"><input type="checkbox" defaultChecked /> Keep me signed in</label><a href="#forgot" onClick={(e) => e.preventDefault()}>Forgot password?</a></div>
        <button className="btn primary lg" type="submit">Sign in</button>
        <div className="or"><span>or</span></div>
        <button type="button" className="btn ghost lg" onClick={onSignIn}>Continue with SSO</button>
        <button type="button" className="guest" onClick={onSignIn}>Explore without signing in <Icon n="right" size={14} /></button>
      </form>
      <section className="loginHero" aria-label="Product preview">
        <p className="eyebrow">Document workspace</p>
        <h2>Upload a document.<br /><em><ShinyText color="#8fb4f2" shineColor="#ffffff" speed={2.4} delay={0.8} glow={0.6}>Get answers.</ShinyText></em></h2>
        <Demo />
      </section>
    </main>
  );
}
