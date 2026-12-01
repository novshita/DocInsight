import { useState } from 'react';
import { TYPES, USER } from './data.js';
import { Icon, Logo, ThemeToggle, useDismiss } from './ui.jsx';

export const VIEW_TITLE = { chat: 'Chat', recents: 'Recents', all: 'All documents', review: 'Needs review', favorites: 'Favorites', processing: 'Processing',
  Invoice: 'Invoices', 'Bank statement': 'Bank statements', Report: 'Reports', Contract: 'Contracts', NDA: 'NDAs' };

export function Topbar({ query, setQuery, searchRef, onUpload, onSignOut, onHome, onMenu }) {
  const [open, setOpen] = useState(false);
  const ref = useDismiss(open, () => setOpen(false));
  return (
    <header className="topbar">
      <button className="iconBtn menuBtn" aria-label="Open navigation" onClick={onMenu}><Icon n="menu" /></button>
      <button className="brandBtn" onClick={onHome} aria-label="DocInsight, back to the landing page" title="Back to the landing page"><Logo /></button>
      <label className="search">
        <Icon n="search" size={17} />
        <input ref={searchRef} value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search all documents" aria-label="Search all documents" />
        {query ? <button type="button" aria-label="Clear search" onClick={() => setQuery('')}><Icon n="close" size={14} /></button> : <kbd>/</kbd>}
      </label>
      <button className="btn primary" onClick={onUpload}><Icon n="upload" size={16} />Upload</button>
      <ThemeToggle />
      <div className="menuWrap" ref={ref}>
        <button className="avatar" aria-haspopup="menu" aria-expanded={open} aria-label="Account menu" onClick={() => setOpen(!open)}>{USER.initials}</button>
        {open && (
          <div className="menu right" role="menu">
            <div className="who"><strong>{USER.name}</strong><small>{USER.email}</small></div>
            <button role="menuitem" onClick={onSignOut}>Sign out</button>
          </div>
        )}
      </div>
    </header>
  );
}

export function Sidebar({ view, setView, counts, open, onClose }) {
  const Item = ({ id, label, icon, dot }) => (
    <button className={view === id ? 'on' : ''} aria-current={view === id ? 'page' : undefined} onClick={() => { setView(id); onClose(); }}>
      {dot ? <i className="dot" style={{ background: dot }} /> : <Icon n={icon} size={17} />}<span>{label}</span><b>{counts[id] ?? 0}</b>
    </button>
  );
  return (
    <>
      {open && <div className="scrim" onClick={onClose} />}
      <nav className={'side' + (open ? ' open' : '')} aria-label="Views">
        <Item id="chat" label="Chat" icon="spark" />
        <Item id="recents" label="Recents" icon="clock" />
        <Item id="all" label="All documents" icon="folder" />
        <small>Types</small>
        {TYPES.map((t) => <Item key={t} id={t} label={VIEW_TITLE[t]} icon="file" />)}
        <small>Status</small>
        <Item id="review" label="Needs review" dot="#d99a2b" />
        <Item id="favorites" label="Favorites" dot="#4f7fd1" />
        <Item id="processing" label="Processing" dot="#7e8595" />
        <div className="storage"><div><span>Storage</span><b>2.1 / 5 GB</b></div><div className="bar"><i style={{ width: '42%' }} /></div></div>
      </nav>
    </>
  );
}
