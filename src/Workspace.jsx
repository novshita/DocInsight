import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { DOCS, SEED_CHAT, answer } from './data.js';
import { confOf, effFields, exportDocs, statusOf, viewFilter } from './lib.js';
import { Sidebar, Topbar } from './Shell.jsx';
import DocList from './DocList.jsx';
import Detail from './Detail.jsx';
import Chat from './Chat.jsx';
import UploadSheet from './UploadSheet.jsx';
import { FloatDoc } from './Paper.jsx';
import { Icon, plural } from './ui.jsx';

const MAX_PICKS = 5;
const COUNT_VIEWS = ['recents', 'all', 'review', 'favorites', 'processing', 'Invoice', 'Bank statement', 'Report', 'Contract', 'NDA'];

export default function Workspace({ onSignOut }) {
  const [base, setBase] = useState(DOCS);
  const [edits, setEdits] = useState({});
  const [view, setView] = useState('recents');
  const [query, setQuery] = useState('');
  const [picks, setPicks] = useState([1, 7, 6]);
  const [focusId, setFocusId] = useState(1);
  const [panel, setPanel] = useState('doc');
  const [drawer, setDrawer] = useState(false); // right panel as a drawer on narrow screens
  const [nav, setNav] = useState(false);
  const [floats, setFloats] = useState([]);
  const [upload, setUpload] = useState(null); // null, or { files }
  const [msgs, setMsgs] = useState(SEED_CHAT);
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState('');
  const searchRef = useRef(null);
  const timers = useRef([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const docs = useMemo(() => base.map((d) => ({ ...d, status: statusOf(d, edits), conf: confOf(d, edits) })), [base, edits]);
  const byId = useMemo(() => new Map(docs.map((d) => [d.id, d])), [docs]);
  const counts = useMemo(() => Object.fromEntries(COUNT_VIEWS.map((v) => [v, docs.filter(viewFilter(v)).length])), [docs]);
  const focus = byId.get(focusId) || docs[0];
  const chatDocs = (picks.length ? picks : [focus.id]).map((id) => byId.get(id)).filter(Boolean);
  const say = useCallback((t) => { setToast(t); timers.current.push(setTimeout(() => setToast(''), 2800)); }, []);

  const openDoc = (id) => { setFocusId(id); setPanel('doc'); setDrawer(true); };
  const togglePick = (id) => setPicks((p) => {
    if (p.includes(id)) return p.filter((x) => x !== id);
    if (p.length >= MAX_PICKS) { say(`You can chat with up to ${MAX_PICKS} documents at a time`); return p; }
    return [...p, id];
  });
  const toggleStar = (id) => setBase((b) => b.map((d) => (d.id === id ? { ...d, star: !d.star } : d)));
  const confirm = (id, k, v) => setEdits((e) => ({ ...e, [id + ':' + k]: { v } }));
  const confirmAll = (id) => setEdits((e) => ({ ...e, ...Object.fromEntries(effFields(byId.get(id), e).filter((f) => f.flag).map((f) => [id + ':' + f.k, { v: f.v }])) }));
  const popOut = (id) => setFloats((f) => (f.includes(id) ? f : [...f, id]));
  const askAbout = (ids) => { if (ids) setPicks(ids); setPanel('chat'); setDrawer(true); };
  const exportIds = (ids, fmt) => exportDocs(ids.map((id) => byId.get(id)).filter(Boolean), edits, fmt);

  const send = (text) => {
    setMsgs((m) => [...m, { r: 'me', t: text }]);
    setBusy(true);
    const ds = chatDocs;
    timers.current.push(setTimeout(() => {
      const a = answer(text, ds, (d) => effFields(d, edits));
      setMsgs((m) => [...m, { r: 'ai', t: a.t, src: a.src }]);
      setBusy(false);
    }, 850));
  };

  const saveUploads = {
    save: (list) => {
      const fresh = list.map((d, i) => ({ ...d, group: 'Today', ts: -(list.length - i) }));
      setBase((b) => [...fresh, ...b]);
      setView('recents'); setQuery(''); setFocusId(fresh[0].id); setPanel('doc'); setUpload(null);
      say(`${plural(fresh.length, 'document')} saved to Recents`);
    },
    export: (list, fmt) => exportDocs(list, {}, fmt),
  };

  // Dropping files anywhere opens the upload sheet.
  useEffect(() => {
    const over = (e) => { if (e.dataTransfer?.types?.includes('Files')) e.preventDefault(); };
    const drop = (e) => { if (e.dataTransfer?.files?.length && !upload) { e.preventDefault(); setUpload({ files: [...e.dataTransfer.files] }); } };
    window.addEventListener('dragover', over); window.addEventListener('drop', drop);
    return () => { window.removeEventListener('dragover', over); window.removeEventListener('drop', drop); };
  }, [upload]);
  useEffect(() => {
    const k = (e) => { if (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName)) { e.preventDefault(); searchRef.current?.focus(); } };
    document.addEventListener('keydown', k);
    return () => document.removeEventListener('keydown', k);
  }, []);

  return (
    <div className="app">
      <Topbar query={query} setQuery={setQuery} searchRef={searchRef} onUpload={() => setUpload({ files: null })} onSignOut={onSignOut} onHome={onSignOut} onMenu={() => setNav(true)} />
      <div className="body">
        <Sidebar view={view} setView={(v) => { setView(v); setQuery(''); }} counts={counts} open={nav} onClose={() => setNav(false)} />
        <DocList docs={docs} view={view} query={query} picks={picks} focusId={focus.id}
          onFocus={openDoc} onPick={togglePick} onStar={toggleStar} onUpload={() => setUpload({ files: null })}
          onAsk={() => askAbout()} onExport={(fmt) => exportIds(picks, fmt)} onClear={() => setPicks([])} />
        <aside className={'panel' + (drawer ? ' open' : '')} aria-label="Document and chat">
          <div className="panelTabs" role="tablist">
            <button role="tab" aria-selected={panel === 'doc'} className={panel === 'doc' ? 'on' : ''} onClick={() => setPanel('doc')}><Icon n="file" size={16} />Document</button>
            <button role="tab" aria-selected={panel === 'chat'} className={panel === 'chat' ? 'on' : ''} onClick={() => setPanel('chat')}><Icon n="spark" size={16} />Ask AI<b>{chatDocs.length}</b></button>
          </div>
          {panel === 'doc'
            ? <Detail doc={focus} edits={edits} onConfirm={(k, v) => confirm(focus.id, k, v)} onConfirmAll={() => confirmAll(focus.id)} onStar={() => toggleStar(focus.id)}
                onAsk={() => askAbout([focus.id])} onExport={(fmt) => exportIds([focus.id], fmt)} onPop={() => popOut(focus.id)} onClose={() => setDrawer(false)} />
            : <Chat docs={chatDocs} fromList={picks.length > 0} msgs={msgs} busy={busy} onSend={send} onRemove={(id) => setPicks((p) => p.filter((x) => x !== id))}
                onSource={popOut} onClose={() => setDrawer(false)} />}
        </aside>
      </div>
      {floats.map((id, i) => byId.get(id) && <FloatDoc key={id} doc={byId.get(id)} index={i} onClose={() => setFloats((f) => f.filter((x) => x !== id))} />)}
      {upload && <UploadSheet initialFiles={upload.files} nextId={Math.max(...base.map((d) => d.id)) + 1} onClose={() => setUpload(null)} onSave={saveUploads} />}
      {toast && <div className="toast" role="status"><Icon n="check" size={16} />{toast}</div>}
    </div>
  );
}
