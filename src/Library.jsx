import { useState } from 'react';
import ProfileMenu, { BrandLink, MainTabs } from './ProfileMenu.jsx';
import { Logo, FileIcon } from './Logo.jsx';
import { fieldsFor } from './data.js';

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
const Star = ({ on }) => <svg viewBox="0 0 20 20" width="18" height="18" fill={on ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" aria-hidden="true"><path d="m10 2.8 2.2 4.6 5 .7-3.6 3.5.9 5-4.5-2.4-4.5 2.4.9-5L2.8 8.1l5-.7z" /></svg>;
const PAGE_SIZE = 8;

function Library({ go }) {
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


export default Library;
