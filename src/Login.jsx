import { useEffect, useState } from 'react';
import { USER } from './data.js';
import { Icon, Logo, ThemeToggle } from './ui.jsx';

const STEPS = [['Upload', 'Drop a pile of PDFs'], ['Extract', 'Fields, structured and scored'], ['Ask', 'Answers that cite their source']];
const FILES = [['Meridian-Logistics-Invoice-8842.pdf', 'Invoice'], ['Atlas-Mutual-NDA.pdf', 'NDA'], ['Summit-Bank-Statement-Sep-2026.pdf', 'Bank statement'], ['Northwind-MSA-2026.pdf', 'Contract']];
const FIELDS = [['vendor', 'Meridian Logistics', 99], ['invoice_number', 'INV-8842', 99], ['due_date', '2026-10-28', 97], ['total_due', '$48,250.00', 98]];

// Three-beat product loop: upload, extract, ask. Pauses on hover and respects reduced motion.
function Demo() {
  const [i, setI] = useState(0);
  const [hold, setHold] = useState(false);
  useEffect(() => {
    if (hold || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return undefined;
    const t = setInterval(() => setI((x) => (x + 1) % 3), 4200);
    return () => clearInterval(t);
  }, [hold]);
  return (
    <div className="demo" onMouseEnter={() => setHold(true)} onMouseLeave={() => setHold(false)}>
      <div className="demoTabs" role="tablist" aria-label="How DocInsight works">
        {STEPS.map(([t], n) => <button key={t} role="tab" aria-selected={i === n} className={i === n ? 'on' : n < i ? 'done' : ''} onClick={() => setI(n)}><i>{n < i ? <Icon n="check" size={12} strokeWidth="2.6" /> : n + 1}</i>{t}</button>)}
      </div>
      <div className="demoStage" key={i}>
        {i === 0 && FILES.map(([n, t], k) => <div key={n} className="dFile" style={{ '--k': k }}><Icon n="file" size={18} /><span>{n}</span><em>{t}</em></div>)}
        {i === 1 && (
          <div className="dCard">
            <header><strong>Meridian-Logistics-Invoice-8842.pdf</strong><em className="chip t-invoice">Invoice</em></header>
            {FIELDS.map(([k, v, c], n) => <div key={k} className="dField" style={{ '--k': n }}><code>{k}</code><span>{v}</span><em className="conf">{c}%</em></div>)}
          </div>
        )}
        {i === 2 && (
          <div className="dChat">
            <div className="me" style={{ '--k': 0 }}>When is the Meridian invoice due?</div>
            <div className="ai" style={{ '--k': 2 }}><small><Icon n="spark" size={13} />DocInsight</small><p>Invoice INV-8842 is due on <mark>2026-10-28</mark> (Net 30). The total due is $48,250.00.</p><div className="sources"><span>Sources</span><button tabIndex={-1}><Icon n="file" size={12} />Meridian-Logistics-Invoice-8842</button></div></div>
          </div>
        )}
      </div>
      <p className="demoCap"><b>{STEPS[i][0]}.</b> {STEPS[i][1]}</p>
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
        <Logo size={34} />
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
        <h2>Every document, <em>understood.</em></h2>
        <Demo />
      </section>
    </main>
  );
}
