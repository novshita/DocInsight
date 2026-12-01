import { useState } from 'react';
import { GROUPS } from './data.js';
import { docObject, effFields } from './lib.js';
import { Conf, ExportMenu, Icon, StatusBadge, TypeChip, plural } from './ui.jsx';
import { DocView } from './Paper.jsx';

// The values someone scans for first, per document type.
const KEY = { Invoice: ['vendor', 'total_due', 'due_date'], 'Bank statement': ['account_holder', 'closing_balance'], Report: ['title', 'net_income'], Contract: ['counterparty', 'contract_value'], NDA: ['party_a', 'liability_cap'] };

const label = (k) => k.replaceAll('_', ' ').replace(/^./, (c) => c.toUpperCase());

function Pipeline({ doc, flags, confirmed }) {
  const proc = doc.status === 'Processing';
  const steps = [
    ['Uploaded', plural(doc.pages, 'page'), 'done'],
    ['Classified', doc.type, 'done'],
    ['Extracted', proc ? 'In progress' : 'Fields found', proc ? 'active' : 'done'],
    ['Reviewed', proc ? 'Waiting' : flags ? `${flags} to review` : confirmed ? `${confirmed} confirmed` : 'None needed', proc ? 'todo' : flags ? 'warn' : 'done'],
  ];
  return (
    <ol className="pipe" aria-label="Processing status">
      {steps.map(([t, s, st]) => <li key={t} className={st}><i>{st === 'done' ? <Icon n="check" size={12} strokeWidth="2.6" /> : st === 'warn' ? '!' : st === 'active' ? <Icon n="spin" size={12} className="spin" /> : ''}</i><strong>{t}</strong><small>{s}</small></li>)}
    </ol>
  );
}

function FieldRow({ f, tier, onConfirm, onSource }) {
  const [open, setOpen] = useState(false);
  const [val, setVal] = useState(f.v);
  const commit = () => { onConfirm(f.k, val.trim() || f.v); setOpen(false); };
  return (
    <div className={`field${f.flag ? ' flag' : ''}${tier ? ' ' + tier : ''}${open ? ' open' : ''}`}>
      <button className="fieldMain" title={open ? 'Hide details' : 'Show where this was found, and correct it'} aria-expanded={open} onClick={() => { setVal(f.v); setOpen(!open); }}>
        <code>{f.k}</code><span className="val">{f.v}{f.edited && <em className="tag">edited</em>}</span>
        {f.flag ? <em className="tag warn">Review</em> : f.ok ? <em className="tag ok"><Icon n="check" size={11} strokeWidth="2.6" />Confirmed</em> : <span />}
        <Conf value={f.c} flag={f.flag} quiet={!f.flag} />
        <Icon n={open ? 'down' : 'right'} size={14} />
      </button>
      {open && (
        <div className="fieldOpen">
          <p><small>Found on page {f.page}</small><q>{label(f.k)}: {f.v}</q><button className="btn ghost sm srcBtn" onClick={onSource}><Icon n="grid" size={14} />Show in document</button></p>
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

export default function Detail({ doc, edits, onConfirm, onConfirmAll, onStar, onDelete, onAsk, onExport, onPop, onView, onClose }) {
  const [tab, setTab] = useState('data');
  const [copied, setCopied] = useState(false);
  const fields = effFields(doc, edits);
  const flags = fields.filter((f) => f.flag).length;
  const proc = doc.status === 'Processing';
  const keys = KEY[doc.type] || [];
  const keyFields = keys.map((k) => fields.find((f) => f.k === k)).filter((f) => f && !f.flag);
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
        <button className="iconBtn" aria-label="Delete document" title="Delete document" onClick={onDelete}><Icon n="trash" size={18} /></button>
      </div>
      <Pipeline doc={doc} flags={flags} confirmed={fields.filter((f) => f.ok).length} />
      <div className="tabs" role="tablist" aria-label="Document view">
        {[['data', 'Data'], ['json', 'JSON'], ['original', 'Original']].map(([k, t]) => <button key={k} role="tab" aria-selected={tab === k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>{t}</button>)}
      </div>

      <div className="dBody">
        {proc && tab !== 'original' && <p className="procNote"><Icon n="spin" size={16} className="spin" />Still reading this document. Fields will appear here once extraction finishes.</p>}
        {!proc && tab === 'data' && (
          <>
            {flags > 0 && (
              <section className="fgroup attn">
                <div className="attnHead"><h3><Icon n="alert" size={15} />Needs your attention<b>{flags}</b></h3><button className="btn sm" onClick={onConfirmAll}>Confirm all</button></div>
                {fields.filter((f) => f.flag).map((f) => <FieldRow key={doc.id + f.k + f.v} f={f} onConfirm={onConfirm} onSource={onView} />)}
              </section>
            )}
            {keyFields.length > 0 && (
              <section className="fgroup">
                <h3>Key details</h3>
                {keyFields.map((f) => <FieldRow key={doc.id + f.k + f.v} f={f} tier="key" onConfirm={onConfirm} onSource={onView} />)}
              </section>
            )}
            {GROUPS.map((g) => {
              const rest = fields.filter((f) => f.g === g && !f.flag && !keys.includes(f.k));
              return rest.length > 0 && (
                <section key={g} className="fgroup">
                  <h3>{g}</h3>
                  {rest.map((f) => <FieldRow key={doc.id + f.k + f.v} f={f} tier="minor" onConfirm={onConfirm} onSource={onView} />)}
                </section>
              );
            })}
          </>
        )}
        {!proc && tab === 'json' && (
          <div className="jsonWrap">
            <button className="btn ghost sm copyBtn" onClick={copy}><Icon n={copied ? 'check' : 'copy'} size={14} />{copied ? 'Copied' : 'Copy'}</button>
            <Json obj={docObject(doc, edits)} />
          </div>
        )}
        {tab === 'original' && (
          <div className="orig">
            <div className="origBar"><span>{doc.pdf ? 'Original PDF' : 'Page preview'}</span><span><button className="btn ghost sm" onClick={onView}><Icon n="grid" size={14} />Full screen</button> <button className="btn ghost sm" onClick={onPop}><Icon n="popout" size={14} />Pop out</button></span></div>
            <div className="origView"><DocView doc={doc} /></div>
          </div>
        )}
      </div>
    </div>
  );
}
