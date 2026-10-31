import { useEffect, useRef, useState } from 'react';
import { GROUPS, makeDoc } from './data.js';
import { docObject, effFields } from './lib.js';
import { Conf, ExportMenu, Icon, TypeChip, plural } from './ui.jsx';

const SAMPLES = [['Lumen-Invoice-5120.pdf'], ['Beacon-NDA-Mutual.pdf', true], ['Kestrel-Freight-Invoice-5207.pdf'], ['Summit-Bank-Statement-Oct-2026.pdf'], ['Annual-Audit-Summary.pdf']];
const stage = (p) => (p >= 100 ? 'Done' : p > 66 ? 'Extracting fields' : p > 33 ? 'Classifying' : 'Reading pages');
const noEdits = {};

// Upload, extraction progress and review in one sheet over the workspace.
export default function UploadSheet({ initialFiles, nextId, onClose, onSave }) {
  const [items, setItems] = useState([]); // { doc, progress }
  const [phase, setPhase] = useState('pick'); // pick, work, review
  const [drag, setDrag] = useState(false);
  const [focus, setFocus] = useState(0);
  const [picked, setPicked] = useState([]);
  const [view, setView] = useState('table');
  const idRef = useRef(nextId);
  const input = useRef(null);

  const add = (specs) => {
    if (!specs.length) return;
    const docs = specs.map(([name, flag]) => makeDoc({ id: idRef.current++, name, flag }));
    setItems((cur) => [...cur, ...docs.map((doc) => ({ doc, progress: 0 }))]);
    setPhase('work');
  };
  const addFiles = (files) => add([...files].map((f) => [f.name.toLowerCase().endsWith('.pdf') ? f.name : f.name + '.pdf']));
  useEffect(() => { if (initialFiles?.length) addFiles(initialFiles); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Simulated extraction: each file advances at its own pace.
  const allDone = items.length > 0 && items.every((i) => i.progress >= 100);
  useEffect(() => {
    if (phase !== 'work' || allDone) return undefined;
    const iv = setInterval(() => setItems((cur) => cur.map(({ doc, progress }, i) => ({ doc, progress: Math.min(100, progress + 7 + ((doc.id + i) % 5) * 2) }))), 140);
    return () => clearInterval(iv);
  }, [phase, allDone]);
  useEffect(() => {
    if (phase !== 'work' || !allDone) return undefined;
    const t = setTimeout(() => { setPhase('review'); setPicked((p) => [...new Set([...p, ...items.map((i) => i.doc.id)])]); }, 450);
    return () => clearTimeout(t);
  }, [phase, allDone, items]);
  useEffect(() => { const k = (e) => e.key === 'Escape' && onClose(); document.addEventListener('keydown', k); return () => document.removeEventListener('keydown', k); }, [onClose]);

  const cur = items[Math.min(focus, items.length - 1)]?.doc;
  const chosen = items.map((i) => i.doc).filter((d) => picked.includes(d.id));
  const flagsOf = (d) => effFields(d, noEdits).filter((f) => f.flag).length;
  const toggle = (id) => setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));
  const drop = (e) => { e.preventDefault(); setDrag(false); addFiles(e.dataTransfer.files); };

  return (
    <div className="modal" role="dialog" aria-modal="true" aria-label="Upload documents" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className={'sheet ' + phase}>
        <header className="sHead">
          <div>
            <h2>{phase === 'pick' ? 'Add documents' : phase === 'work' ? 'Reading your documents' : 'Review extractions'}</h2>
            <p>{phase === 'pick' ? 'PDFs are classified and their fields extracted automatically.' : phase === 'work' ? `${plural(items.length, 'document')} in progress` : `${plural(items.length, 'document')} processed. Check the flagged fields, then save.`}</p>
          </div>
          <button className="iconBtn" aria-label="Close" onClick={onClose}><Icon n="close" /></button>
        </header>

        {phase === 'pick' && (
          <div className="sBody">
            <div className={'drop' + (drag ? ' over' : '')} onDragOver={(e) => { e.preventDefault(); setDrag(true); }} onDragLeave={() => setDrag(false)} onDrop={drop}>
              <span className="dropIcon"><Icon n="upload" size={26} /></span>
              <strong>Drop PDFs here</strong>
              <p>or</p>
              <button className="btn primary" onClick={() => input.current?.click()}>Browse files</button>
              <input ref={input} type="file" accept="application/pdf,.pdf" multiple hidden onChange={(e) => { addFiles(e.target.files); e.target.value = ''; }} />
            </div>
            <button className="sample" onClick={() => add(SAMPLES)}><Icon n="spark" size={16} />No files handy? Try 5 sample documents</button>
          </div>
        )}

        {phase === 'work' && (
          <div className="sBody">
            <ul className="progList">
              {items.map(({ doc, progress }) => (
                <li key={doc.id}>
                  <Icon n={progress >= 100 ? 'check' : 'file'} size={18} className={progress >= 100 ? 'okIcon' : ''} />
                  <span className="pn"><strong>{doc.name}</strong><small>{stage(progress)}</small></span>
                  <div className="bar"><i style={{ width: progress + '%' }} /></div>
                </li>
              ))}
            </ul>
          </div>
        )}

        {phase === 'review' && cur && (
          <div className="sReview">
            <ul className="rList" aria-label="Documents">
              {items.map(({ doc }, i) => (
                <li key={doc.id} className={i === focus ? 'focus' : ''} onClick={() => setFocus(i)}>
                  <button className="chk" role="checkbox" aria-checked={picked.includes(doc.id)} aria-label={`Save ${doc.name}`} onClick={(e) => { e.stopPropagation(); toggle(doc.id); }}>{picked.includes(doc.id) && <Icon n="check" size={13} strokeWidth="2.4" />}</button>
                  <span className="pn"><strong title={doc.name}>{doc.name}</strong><span><TypeChip type={doc.type} />{flagsOf(doc) ? <em className="st needsreview"><i />{flagsOf(doc)} to review</em> : <em className="st extracted"><i />Ready</em>}</span></span>
                </li>
              ))}
              <li className="addMore"><button onClick={() => input.current?.click()}><Icon n="plus" size={15} />Add more</button><input ref={input} type="file" accept="application/pdf,.pdf" multiple hidden onChange={(e) => { addFiles(e.target.files); e.target.value = ''; }} /></li>
            </ul>
            <div className="rDetail">
              <div className="rBar"><strong>{cur.name}</strong>
                <div className="seg" role="tablist" aria-label="Extraction display"><button role="tab" aria-selected={view === 'table'} className={view === 'table' ? 'on' : ''} onClick={() => setView('table')}>Table</button><button role="tab" aria-selected={view === 'json'} className={view === 'json' ? 'on' : ''} onClick={() => setView('json')}>{'{ }'} JSON</button></div>
              </div>
              {view === 'table' ? (
                <div className="rTable">
                  {GROUPS.map((g) => <div key={g}><h3>{g}</h3>{effFields(cur, noEdits).filter((f) => f.g === g).map((f) => <div key={f.k} className={'rRow' + (f.flag ? ' flag' : '')}><code>{f.k}</code><span>{f.v}</span><Conf value={f.c} flag={f.flag} /></div>)}</div>)}
                </div>
              ) : <pre className="json rJson">{JSON.stringify(docObject(cur, noEdits), null, 2)}</pre>}
            </div>
          </div>
        )}

        {phase === 'review' && (
          <footer className="sFoot">
            <button className="btn quiet" onClick={onClose}>Discard all</button>
            <span className="grow" />
            <ExportMenu up disabled={!chosen.length} onExport={(fmt) => onSave.export(chosen, fmt)} />
            <button className="btn primary" disabled={!chosen.length} onClick={() => onSave.save(chosen)}><Icon n="check" size={16} />Save {plural(chosen.length, 'document')}</button>
          </footer>
        )}
      </div>
    </div>
  );
}
