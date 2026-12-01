import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { DOCS, SEED_CHAT, answer } from './data.js';
import { confOf, effFields, exportDocs, flagged, statusOf, viewFilter } from './lib.js';
import { Sidebar, Topbar } from './Shell.jsx';
import DocList from './DocList.jsx';
import { ChatPage } from './ChatPage.jsx';
import Detail from './Detail.jsx';
import Chat from './Chat.jsx';
import UploadSheet from './UploadSheet.jsx';
import { FloatDoc } from './Paper.jsx';
import { Viewer } from './Viewer.jsx';
import { Icon, plural } from './ui.jsx';

const MAX_PICKS = 5;
const MAX_CHATS = 20;

// Past chats survive a refresh. Storage can be blocked, so it is always optional.
function loadChats() {
  try { const s = JSON.parse(localStorage.getItem('docinsight-chats')); if (s?.list?.length && s.list.some((c) => c.id === s.active)) return s; } catch { /* start fresh */ }
  return { list: [{ id: 1, msgs: SEED_CHAT }], active: 1 };
}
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
  const [viewId, setViewId] = useState(null); // document open full screen
  const [upload, setUpload] = useState(null); // null, or { files }
  const [chat, setChat] = useState(loadChats); // { list: [{ id, msgs }], active }
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState('');
  const [gone, setGone] = useState(null); // documents just deleted, kept for Undo
  const searchRef = useRef(null);
  const timers = useRef([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const docs = useMemo(() => base.map((d) => ({ ...d, status: statusOf(d, edits), conf: confOf(d, edits), flags: flagged(d, edits) })), [base, edits]);
  const byId = useMemo(() => new Map(docs.map((d) => [d.id, d])), [docs]);
  const counts = useMemo(() => Object.fromEntries(COUNT_VIEWS.map((v) => [v, docs.filter(viewFilter(v)).length])), [docs]);
  const focus = byId.get(focusId) || docs[0];
  const msgs = (chat.list.find((c) => c.id === chat.active) || chat.list[0]).msgs;
  const history = chat.list.map((c) => ({ id: c.id, n: c.msgs.filter((m) => m.r === 'me').length, title: c.msgs.find((m) => m.r === 'me')?.t || 'New chat' }));
  // Files that share a name with another file, so a stale copy is easy to spot before it reaches the chat.
  const dupes = useMemo(() => {
    const seen = new Map();
    base.forEach((d) => seen.set(d.name.toLowerCase(), (seen.get(d.name.toLowerCase()) || 0) + 1));
    return new Set([...seen].filter(([, n]) => n > 1).map(([k]) => k));
  }, [base]);
  const chatDocs = (picks.length ? picks : view === 'chat' ? [] : [focus.id]).map((id) => byId.get(id)).filter(Boolean);
  const say = useCallback((t) => { setToast(t); timers.current.push(setTimeout(() => setToast(''), 2800)); }, []);

  const openDoc = (id) => { setFocusId(id); setPanel('doc'); setDrawer(true); };
  const togglePick = (id) => setPicks((p) => {
    if (p.includes(id)) return p.filter((x) => x !== id);
    if (p.length >= MAX_PICKS) { say(`You can chat with up to ${MAX_PICKS} documents at a time`); return p; }
    const d = byId.get(id);
    if (d && dupes.has(d.name.toLowerCase())) say('Another file has this name. Double-click to compare before you ask.');
    return [...p, id];
  });
  const toggleStar = (id) => setBase((b) => b.map((d) => (d.id === id ? { ...d, star: !d.star } : d)));
  const confirm = (id, k, v) => setEdits((e) => ({ ...e, [id + ':' + k]: { v } }));
  const confirmAll = (id) => setEdits((e) => ({ ...e, ...Object.fromEntries(effFields(byId.get(id), e).filter((f) => f.flag).map((f) => [id + ':' + f.k, { v: f.v }])) }));
  const removeDocs = (ids) => {
    const del = base.filter((d) => ids.includes(d.id));
    if (!del.length || del.length >= base.length) return;
    setBase((b) => b.filter((d) => !ids.includes(d.id)));
    setPicks((p) => p.filter((x) => !ids.includes(x)));
    setFloats((f) => f.filter((x) => !ids.includes(x)));
    if (ids.includes(viewId)) setViewId(null);
    setDrawer(false);
    setGone(del);
    timers.current.push(setTimeout(() => setGone(null), 7000));
  };
  const undoRemove = () => { setBase((b) => [...gone, ...b]); setGone(null); };
  const popOut = (id) => setFloats((f) => (f.includes(id) ? f : [...f, id]));
  const askAbout = (ids) => { if (ids) setPicks(ids); setPanel('chat'); setDrawer(true); };
  const exportIds = (ids, fmt) => exportDocs(ids.map((id) => byId.get(id)).filter(Boolean), edits, fmt);

  useEffect(() => { try { localStorage.setItem('docinsight-chats', JSON.stringify(chat)); } catch { /* optional */ } }, [chat]);

  const addMsg = (id, m) => setChat((c) => ({ ...c, list: c.list.map((x) => (x.id === id ? { ...x, msgs: [...x.msgs, m] } : x)) }));
  const newChat = () => setChat((c) => {
    if (!msgs.length) return c;
    const id = Math.max(...c.list.map((x) => x.id)) + 1;
    return { list: [{ id, msgs: [] }, ...c.list].slice(0, MAX_CHATS), active: id };
  });
  const deleteChat = (id) => setChat((c) => {
    const list = c.list.filter((x) => x.id !== id);
    if (!list.length) return { list: [{ id: Math.max(...c.list.map((x) => x.id)) + 1, msgs: [] }], active: Math.max(...c.list.map((x) => x.id)) + 1 };
    return { list, active: c.active === id ? list[0].id : c.active };
  });

  const send = (text) => {
    const id = chat.active;
    addMsg(id, { r: 'me', t: text });
    setBusy(true);
    const ds = chatDocs;
    timers.current.push(setTimeout(() => {
      const a = answer(text, ds, (d) => effFields(d, edits));
      addMsg(id, { r: 'ai', t: a.t, src: a.src });
      setBusy(false);
    }, 2600));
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
      <Topbar query={query} setQuery={(q) => { setQuery(q); if (q && view === 'chat') setView('all'); }} searchRef={searchRef} onUpload={() => setUpload({ files: null })} onSignOut={onSignOut} onHome={onSignOut} onMenu={() => setNav(true)} />
      <div className="body">
        <Sidebar view={view} setView={(v) => { setView(v); setQuery(''); }} counts={{ ...counts, chat: chat.list.filter((c) => c.msgs.length).length }} open={nav} onClose={() => setNav(false)} />
        {view === 'chat'
          ? <ChatPage allDocs={docs} picks={picks} onPick={togglePick} maxPicks={MAX_PICKS} docs={chatDocs} msgs={msgs} history={history} activeId={chat.active}
              onNew={newChat} onSwitch={(id) => setChat((c) => ({ ...c, active: id }))} onDelete={deleteChat} busy={busy} onSend={send} onRemove={(id) => setPicks((p) => p.filter((x) => x !== id))} onSource={popOut} />
          : <>
            <DocList dupes={dupes} docs={docs} view={view} query={query} picks={picks} focusId={focus.id}
              onFocus={openDoc} onView={setViewId} onPick={togglePick} onStar={toggleStar} onUpload={() => setUpload({ files: null })}
              onAsk={() => askAbout()} onExport={(fmt) => exportIds(picks, fmt)} onDelete={() => removeDocs(picks)} onClear={() => setPicks([])} />
            <aside className={'panel' + (drawer ? ' open' : '')} aria-label="Document and chat">
              <div className="panelTabs" role="tablist">
                <button role="tab" aria-selected={panel === 'doc'} className={panel === 'doc' ? 'on' : ''} onClick={() => setPanel('doc')}><Icon n="file" size={16} />Document</button>
                <button role="tab" aria-selected={panel === 'chat'} className={panel === 'chat' ? 'on' : ''} onClick={() => setPanel('chat')}><Icon n="spark" size={16} />Ask AI<b>{chatDocs.length}</b></button>
              </div>
              {panel === 'doc'
                ? <Detail doc={focus} edits={edits} onConfirm={(k, v) => confirm(focus.id, k, v)} onConfirmAll={() => confirmAll(focus.id)} onStar={() => toggleStar(focus.id)} onDelete={() => removeDocs([focus.id])}
                    onAsk={() => askAbout([focus.id])} onExport={(fmt) => exportIds([focus.id], fmt)} onPop={() => popOut(focus.id)} onView={() => setViewId(focus.id)} onClose={() => setDrawer(false)} />
                : <Chat docs={chatDocs} fromList={picks.length > 0} msgs={msgs} history={history} activeId={chat.active} onNew={newChat} onSwitch={(id) => setChat((c) => ({ ...c, active: id }))} onDelete={deleteChat} busy={busy} onSend={send} onRemove={(id) => setPicks((p) => p.filter((x) => x !== id))}
                    onExpand={() => { setView('chat'); setQuery(''); setDrawer(false); }} onSource={popOut} onClose={() => setDrawer(false)} />}
            </aside>
          </>}
      </div>
      {floats.map((id, i) => byId.get(id) && <FloatDoc key={id} doc={byId.get(id)} index={i} onExpand={() => { setFloats((f) => f.filter((x) => x !== id)); setViewId(id); }} onClose={() => setFloats((f) => f.filter((x) => x !== id))} />)}
      {viewId && byId.get(viewId) && <Viewer doc={byId.get(viewId)} onShrink={() => { popOut(viewId); setViewId(null); }} onClose={() => setViewId(null)} />}
      {upload && <UploadSheet initialFiles={upload.files} nextId={Math.max(...base.map((d) => d.id)) + 1} onClose={() => setUpload(null)} onSave={saveUploads} />}
      {gone ? <div className="toast" role="status"><Icon n="trash" size={16} />{plural(gone.length, 'document')} deleted<button onClick={undoRemove}>Undo</button></div>
        : toast && <div className="toast" role="status"><Icon n="check" size={16} />{toast}</div>}
    </div>
  );
}
