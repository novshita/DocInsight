import { useEffect, useMemo, useState } from 'react';
import { TYPES } from './data.js';
import { GROUP_ORDER, viewFilter } from './lib.js';
import { ExportMenu, Icon, Signal, StatusBadge, TypeChip, plural } from './ui.jsx';
import { VIEW_TITLE } from './Shell.jsx';

const PAGE = 40;
const SORTS = ['Newest first', 'Oldest first', 'Name A–Z', 'Lowest confidence'];

export default function DocList({ dupes, docs, view, query, picks, focusId, onFocus, onView, onPick, onStar, onAsk, onExport, onDelete, onClear, onUpload }) {
  const [typeF, setTypeF] = useState('All types');
  const [statusF, setStatusF] = useState('Any status');
  const [sort, setSort] = useState('Newest first');
  const [layout, setLayout] = useState('list');
  const [limit, setLimit] = useState(PAGE);
  const q = query.trim().toLowerCase();
  const isType = TYPES.includes(view) && !q;

  const rows = useMemo(() => {
    let r = docs.filter(q ? (d) => d.name.toLowerCase().includes(q) || d.type.toLowerCase().includes(q) : viewFilter(view));
    if (!isType && typeF !== 'All types') r = r.filter((d) => d.type === typeF);
    if (statusF !== 'Any status') r = r.filter((d) => d.status === statusF);
    if (sort === 'Oldest first') r = [...r].sort((a, b) => b.ts - a.ts);
    else if (sort === 'Name A–Z') r = [...r].sort((a, b) => a.name.localeCompare(b.name));
    else if (sort === 'Lowest confidence') r = [...r].sort((a, b) => (a.status === 'Processing') - (b.status === 'Processing') || a.conf - b.conf);
    else r = [...r].sort((a, b) => a.ts - b.ts);
    return r;
  }, [docs, view, q, typeF, statusF, sort, isType]);
  useEffect(() => setLimit(PAGE), [view, q, typeF, statusF, sort]);

  const shown = rows.slice(0, limit);
  const sections = sort === 'Newest first' ? GROUP_ORDER.map((g) => [g, shown.filter((d) => d.group === g)]).filter(([, r]) => r.length) : [[null, shown]];
  const filtered = typeF !== 'All types' || statusF !== 'Any status';

  useEffect(() => { document.querySelector(`[data-id="${focusId}"]`)?.scrollIntoView({ block: 'nearest' }); }, [focusId]);
  const onKeyDown = (e) => {
    if (e.target.closest('button')) return;
    const i = shown.findIndex((d) => d.id === focusId);
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); const n = shown[Math.max(0, Math.min(shown.length - 1, i + (e.key === 'ArrowDown' ? 1 : -1)))]; if (n) onFocus(n.id); }
    if (e.key === 'Enter' && i >= 0) { e.preventDefault(); onView(focusId); }
    if (e.key === ' ' && i >= 0) { e.preventDefault(); onPick(focusId); }
  };

  const row = (d) => {
    const picked = picks.includes(d.id);
    return (
      <div key={d.id} role="option" aria-selected={d.id === focusId} data-id={d.id} className={`row${d.id === focusId ? ' focus' : ''}${picked ? ' picked' : ''}`} onClick={() => onFocus(d.id)} onDoubleClick={() => onView(d.id)} title="Double-click to view the original">
        <button className="chk" role="checkbox" aria-checked={picked} aria-label={`Select ${d.name}`} onClick={(e) => { e.stopPropagation(); onPick(d.id); }}>{picked && <Icon n="check" size={13} strokeWidth="2.4" />}</button>
        <span className={`rowIcon t-${d.type.toLowerCase().replace(/\s/g, '')}`}><Icon n="file" size={18} /></span>
        <span className="rowName"><strong title={d.name}>{d.name}</strong><small>{d.type} · {plural(d.pages, 'page')}{dupes.has(d.name.toLowerCase()) && <b className="dup" title="Another file in your library has this name">Same name</b>}</small></span>
        <StatusBadge status={d.status} />
        <Signal doc={d} />
        <span className="when">{d.time}</span>
        <button className={'star' + (d.star ? ' on' : '')} aria-label={d.star ? 'Remove favorite' : 'Add favorite'} aria-pressed={d.star} onClick={(e) => { e.stopPropagation(); onStar(d.id); }}><Icon n="star" size={17} fill={d.star ? 'currentColor' : 'none'} /></button>
      </div>
    );
  };
  const card = (d) => {
    const picked = picks.includes(d.id);
    return (
      <div key={d.id} role="option" aria-selected={d.id === focusId} data-id={d.id} className={`card${d.id === focusId ? ' focus' : ''}${picked ? ' picked' : ''}`} onClick={() => onFocus(d.id)} onDoubleClick={() => onView(d.id)} title="Double-click to view the original">
        <button className="chk" role="checkbox" aria-checked={picked} aria-label={`Select ${d.name}`} onClick={(e) => { e.stopPropagation(); onPick(d.id); }}>{picked && <Icon n="check" size={13} strokeWidth="2.4" />}</button>
        <span className={`rowIcon big t-${d.type.toLowerCase().replace(/\s/g, '')}`}><Icon n="file" size={22} /></span>
        <strong title={d.name}>{d.name}</strong>
        <small>{d.type} · {d.time}{dupes.has(d.name.toLowerCase()) && <b className="dup" title="Another file in your library has this name">Same name</b>}</small>
        <div className="cardFoot"><StatusBadge status={d.status} /><Signal doc={d} /></div>
      </div>
    );
  };

  return (
    <section className="list" aria-label="Documents">
      <div className="listHead">
        <div><h1>{q ? 'Search results' : VIEW_TITLE[view]}</h1><p>{plural(rows.length, 'document')}{q ? ` matching “${query.trim()}”` : view === 'recents' ? ' from the last week' : ''} · tick up to 5 to ask questions or export</p></div>
      </div>
      <div className="tools">
        {!isType && <select className={typeF !== 'All types' ? 'on' : ''} value={typeF} onChange={(e) => setTypeF(e.target.value)} aria-label="Filter by type"><option>All types</option>{TYPES.map((t) => <option key={t}>{t}</option>)}</select>}
        <select className={statusF !== 'Any status' ? 'on' : ''} value={statusF} onChange={(e) => setStatusF(e.target.value)} aria-label="Filter by status"><option>Any status</option><option>Extracted</option><option>Needs review</option><option>Processing</option></select>
        <span className="grow" />
        <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort documents">{SORTS.map((s) => <option key={s}>{s}</option>)}</select>
        <div className="seg" role="group" aria-label="Layout">
          <button className={layout === 'list' ? 'on' : ''} aria-label="List view" aria-pressed={layout === 'list'} onClick={() => setLayout('list')}><Icon n="list" size={16} /></button>
          <button className={layout === 'grid' ? 'on' : ''} aria-label="Grid view" aria-pressed={layout === 'grid'} onClick={() => setLayout('grid')}><Icon n="grid" size={16} /></button>
        </div>
      </div>

      <div className="listBody" role="listbox" aria-label="Documents" aria-multiselectable="true" tabIndex={0} onKeyDown={onKeyDown}>
        {sections.map(([g, items]) => (
          <div key={g || 'all'}>
            {g && <h2 className="group">{g}<span>{items.length}</span></h2>}
            <div className={layout === 'grid' ? 'grid' : 'rows'}>{items.map((d) => (layout === 'grid' ? card(d) : row(d)))}</div>
          </div>
        ))}
        {!rows.length && (
          <div className="empty">
            <Icon n="search" size={28} />
            <strong>{q ? 'No documents match your search' : 'Nothing here yet'}</strong>
            <p>{q ? 'Try a different name or document type.' : filtered ? 'No documents match these filters.' : 'Upload documents and they will show up here.'}</p>
            {filtered ? <button className="btn ghost" onClick={() => { setTypeF('All types'); setStatusF('Any status'); }}>Clear filters</button> : !q && <button className="btn primary" onClick={onUpload}>Upload documents</button>}
          </div>
        )}
        {rows.length > limit && <button className="more" onClick={() => setLimit(limit + PAGE)}>Show {Math.min(PAGE, rows.length - limit)} more · {rows.length - limit} left</button>}
      </div>

      {picks.length > 0 && (
        <div className="selbar" role="region" aria-label="Selection">
          <b>{picks.length} selected</b><span>{picks.length === 5 ? 'maximum reached' : `up to ${5 - picks.length} more`}</span>
          <span className="grow" />
          <button className="btn primary" onClick={onAsk}><Icon n="spark" size={16} />Ask AI</button>
          <ExportMenu up onExport={onExport} />
          <button className="btn quiet" onClick={onDelete}><Icon n="trash" size={16} />Delete</button>
          <button className="btn quiet" onClick={onClear}>Clear</button>
        </div>
      )}
    </section>
  );
}
