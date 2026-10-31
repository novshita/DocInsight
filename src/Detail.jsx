import { useState } from 'react';
import { GROUPS } from './data.js';
import { docObject, effFields } from './lib.js';
import { Conf, ExportMenu, Icon, StatusBadge, TypeChip, plural } from './ui.jsx';
import { DocView } from './Paper.jsx';

const label = (k) => k.replaceAll('_', ' ').replace(/^./, (c) => c.toUpperCase());

function Pipeline({ doc, flags }) {
  const proc = doc.status === 'Processing';
  const steps = [
    ['Uploaded', plural(doc.pages, 'page'), 'done'],
    ['Classified', doc.type, 'done'],
    ['Extracted', proc ? 'In progress' : 'Fields found', proc ? 'active' : 'done'],
    ['Verified', proc ? 'Waiting' : flags ? `${flags} to review` : 'All confirmed', proc ? 'todo' : flags ? 'warn' : 'done'],
  ];
  return (
    <ol className="pipe" aria-label="Processing status">
      {steps.map(([t, s, st]) => <li key={t} className={st}><i>{st === 'done' ? <Icon n="check" size={12} strokeWidth="2.6" /> : st === 'warn' ? '!' : st === 'active' ? <Icon n="spin" size={12} className="spin" /> : ''}</i><strong>{t}</strong><small>{s}</small></li>)}
    </ol>
  );
}

function FieldRow({ f, onConfirm }) {
  const [open, setOpen] = useState(false);
  const [val, setVal] = useState(f.v);
  const commit = () => { onConfirm(f.k, val.trim() || f.v); setOpen(false); };
  return (
    <div className={`field${f.flag ? ' flag' : ''}${open ? ' open' : ''}`}>
      <button className="fieldMain" aria-expanded={open} onClick={() => { setVal(f.v); setOpen(!open); }}>
        <code>{f.k}</code><span className="val">{f.v}{f.edited && <em className="tag">edited</em>}</span>
        {f.flag ? <em className="tag warn">Review</em> : f.ok ? <em className="tag ok"><Icon n="check" size={11} strokeWidth="2.6" />Confirmed</em> : <span />}
        <Conf value={f.c} flag={f.flag} />
        <Icon n={open ? 'down' : 'right'} size={14} />
      </button>
      {open && (
        <div className="fieldOpen">
          <p><small>Found on page {f.page}</small><q>{label(f.k)}: {f.v}</q></p>
          <div className="fix">
            <input value={val} onChange={(e) => setVal(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && commit()} aria-label={`Value for ${f.k}`} />
            <button className="btn primary sm" onClick={commit}>{val.trim() !== f.v ? 'Save correction' : 'Looks right'}</button>
          </div>
        </div>
      )}
    </div>
  );
}

function Json({ obj }) {
  const keys = Object.keys(obj);
  return (
    <pre className="json"><span className="jp">{'{'}</span>{keys.map((k, i) => <span className="jl" key={k}>{'  '}<span className="jk">&quot;{k}&quot;</span><span className="jp">: </span><span className={typeof obj[k] === 'number' ? 'jn' : 'js'}>{JSON.stringify(obj[k])}</span>{i < keys.length - 1 && <span className="jp">,</span>}</span>)}<span className="jp">{'}'}</span></pre>
  );
}

export default function Detail({ doc, edits, onConfirm, onConfirmAll, onStar, onAsk, onExport, onPop, onClose }) {
  const [tab, setTab] = useState('data');
  const [copied, setCopied] = useState(false);
  const fields = effFields(doc, edits);
  const flags = fields.filter((f) => f.flag).length;
  const copy = () => { navigator.clipboard?.writeText(JSON.stringify(docObject(doc, edits), null, 2)).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1400); }).catch(() => {}); };

  return (
    <div className="detail">
      <header className="dHead">
        <div className="dTitle"><h2 title={doc.name}>{doc.name}</h2><div><TypeChip type={doc.type} /><StatusBadge status={doc.status} /><small>{plural(doc.pages, 'page')} · {doc.time}</small></div></div>
        <button className="iconBtn closeBtn" aria-label="Close details" onClick={onClose}><Icon n="close" /></button>
      </header>
      <div className="dActions">
        <button className="btn primary" onClick={onAsk}><Icon n="spark" size={16} />Ask about this</button>
        <ExportMenu onExport={onExport} />
        <button className={'iconBtn star' + (doc.star ? ' on' : '')} aria-label={doc.star ? 'Remove favorite' : 'Add favorite'} aria-pressed={doc.star} onClick={onStar}><Icon n="star" size={18} fill={doc.star ? 'currentColor' : 'none'} /></button>
      </div>
      <Pipeline doc={doc} flags={flags} />
      <div className="tabs" role="tablist" aria-label="Document view">
        {[['data', 'Data'], ['json', 'JSON'], ['original', 'Original']].map(([k, t]) => <button key={k} role="tab" aria-selected={tab === k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>{t}</button>)}
      </div>

      <div className="dBody">
        {tab === 'data' && (
          <>
            {flags > 0 && <div className="banner"><Icon n="alert" size={18} /><span><b>{plural(flags, 'field')}</b> {flags === 1 ? 'needs' : 'need'} a quick check</span><button className="btn sm" onClick={onConfirmAll}>Confirm all</button></div>}
            {GROUPS.map((g) => (
              <section key={g} className="fgroup">
                <h3>{g}</h3>
                {fields.filter((f) => f.g === g).map((f) => <FieldRow key={doc.id + f.k + f.v} f={f} onConfirm={(k, v) => onConfirm(k, v)} />)}
              </section>
            ))}
          </>
        )}
        {tab === 'json' && (
          <div className="jsonWrap">
            <button className="btn ghost sm copyBtn" onClick={copy}><Icon n={copied ? 'check' : 'copy'} size={14} />{copied ? 'Copied' : 'Copy'}</button>
            <Json obj={docObject(doc, edits)} />
          </div>
        )}
        {tab === 'original' && (
          <div className="orig">
            <div className="origBar"><span>{doc.pdf ? 'Original PDF' : 'Page preview'}</span><button className="btn ghost sm" onClick={onPop}><Icon n="popout" size={14} />Pop out</button></div>
            <div className="origView"><DocView doc={doc} /></div>
          </div>
        )}
      </div>
    </div>
  );
}
