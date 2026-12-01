import { useEffect, useId, useRef, useState } from 'react';
import { REVIEW_BELOW } from './data.js';

const P = {
  file: <path d="M5 2.5h6.5L15 6v11.5H5zM11.5 2.5V6H15" />,
  trash: <path d="M4 5.5h12M8 5.5V3.5h4v2M5.5 5.5l.7 11h7.6l.7-11M8.5 9v5M11.5 9v5" />,
  search: <><circle cx="9" cy="9" r="5.5" /><path d="m13.5 13.5 3.5 3.5" /></>,
  upload: <path d="M10 13V3.5m0 0L6.5 7M10 3.5 13.5 7M3.5 13.5v3h13v-3" />,
  download: <path d="M10 3v9m0 0 3.5-3.5M10 12 6.5 8.5M3.5 13.5v3h13v-3" />,
  star: <path d="m10 2.8 2.2 4.6 5 .7-3.6 3.5.9 5-4.5-2.4-4.5 2.4.9-5L2.8 8.1l5-.7z" />,
  chat: <path d="M3.5 4.5h13v9h-6l-3.5 3v-3h-3.5z" />,
  close: <path d="M5 5l10 10M15 5 5 15" />,
  check: <path d="m4.5 10.5 3.5 3.5 7.5-8" />,
  down: <path d="m5 8 5 5 5-5" />,
  right: <path d="m8 5 5 5-5 5" />,
  grid: <><rect x="3.5" y="3.5" width="5" height="5" rx="1" /><rect x="11.5" y="3.5" width="5" height="5" rx="1" /><rect x="3.5" y="11.5" width="5" height="5" rx="1" /><rect x="11.5" y="11.5" width="5" height="5" rx="1" /></>,
  list: <path d="M4 5.5h12M4 10h12M4 14.5h12" />,
  copy: <><rect x="7" y="7" width="9.5" height="9.5" rx="1.5" /><path d="M13 7V4.5A1 1 0 0 0 12 3.5H4.5a1 1 0 0 0-1 1V12a1 1 0 0 0 1 1H7" /></>,
  expand: <path d="M3.5 8V3.5H8M16.5 8V3.5H12M3.5 12v4.5H8M16.5 12v4.5H12" />,
  shrink: <path d="M8 3.5V8H3.5M12 3.5V8h4.5M8 16.5V12H3.5M12 16.5V12h4.5" />,
  moon: <path d="M16.5 11.5A6.5 6.5 0 0 1 8.5 3.5a6.5 6.5 0 1 0 8 8z" />,
  sun: <><circle cx="10" cy="10" r="3.5" /><path d="M10 2.5v1.8M10 15.7v1.8M2.5 10h1.8M15.7 10h1.8M4.7 4.7l1.3 1.3M14 14l1.3 1.3M15.3 4.7 14 6M6 14l-1.3 1.3" /></>,
  popout: <path d="M11 3.5h5.5V9M16.5 3.5 9.5 10.5M8 5H4.5v10.5H15V12" />,
  clock: <><circle cx="10" cy="10" r="7" /><path d="M10 6v4.5l3 1.5" /></>,
  alert: <path d="M10 3 18 16.5H2zM10 8v4M10 14.2v.1" />,
  send: <path d="M3.5 10 16.5 3.5 12 16.5l-2-5.5z" />,
  menu: <path d="M3.5 6h13M3.5 10h13M3.5 14h13" />,
  folder: <path d="M2.5 5.5a1 1 0 0 1 1-1h4l1.6 1.8h7.4a1 1 0 0 1 1 1v7.7a1 1 0 0 1-1 1h-13a1 1 0 0 1-1-1z" />,
  spark: <path d="M10 2.5 11.8 8l5.7 2-5.7 2L10 17.5 8.2 12 2.5 10l5.7-2z" />,
  plus: <path d="M10 4v12M4 10h12" />,
  spin: <path d="M10 3a7 7 0 1 0 7 7" />,
};
export const Icon = ({ n, size = 18, fill, ...rest }) => (
  <svg viewBox="0 0 20 20" width={size} height={size} fill={fill || 'none'} stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...rest}>{P[n]}</svg>
);

export function Logo({ size = 30, text = true }) {
  const id = useId().replace(/:/g, '');
  return (
    <span className="logo">
      <svg viewBox="0 0 40 40" width={size} height={size} aria-hidden="true">
        <defs>
          <linearGradient id={id + 't'} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#2b64c1" /><stop offset=".55" stopColor="#183d79" /><stop offset="1" stopColor="#051742" /></linearGradient>
          <linearGradient id={id + 'e'} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#ffffff" /><stop offset="1" stopColor="#b9d0f7" /></linearGradient>
          <linearGradient id={id + 'p'} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#b9d0f7" /><stop offset="1" stopColor="#5e90e6" /></linearGradient>
        </defs>
        <rect width="40" height="40" rx="9" fill={`url(#${id}t)`} />
        <path d="M5.5 20c4.2-5.8 9-8.7 14.5-8.7S30.3 14.2 34.5 20c-4.2 5.8-9 8.7-14.5 8.7S9.7 25.8 5.5 20z" fill="none" stroke={`url(#${id}e)`} strokeWidth="2.8" strokeLinejoin="round" />
        <path d="M16.5 14.5h5.5l3 3v8.5h-8.5z" fill={`url(#${id}p)`} />
        <path d="M22 14.5v3.2h3" fill="none" stroke="#183d79" strokeWidth="1.4" strokeLinejoin="round" />
        <path d="M18.6 21h4.8M18.6 23.5h3" stroke="#183d79" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
      {text && <b>Doc<span>Insight</span></b>}
    </span>
  );
}

const slug = (s) => s.toLowerCase().replace(/\s+/g, '');
export const TypeChip = ({ type }) => <em className={`chip t-${slug(type)}`}>{type}</em>;
export const StatusBadge = ({ status }) => <em className={`st ${slug(status)}`}>{status === 'Processing' ? <Icon n="spin" size={12} className="spin" /> : <i />}{status}</em>;
export const Conf = ({ value, flag, quiet }) => <em className={`conf${flag || value < 92 ? ' low' : quiet ? ' quiet' : ''}`} title={quiet ? 'Extraction confidence' : undefined}>{value}%</em>;
// The number beside a status has to agree with it: why it needs review, how far along it is, or how sure the extraction is.
export const Signal = ({ doc }) => {
  if (doc.status === 'Processing') {
    const pct = 25 + (doc.id * 37) % 65;
    return <span className="prog" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Extraction progress" title={`Extracting · ${pct}%`}><i style={{ width: pct + '%' }} /></span>;
  }
  if (doc.status === 'Needs review') return <em className="conf low" title={`${doc.flags} ${doc.flags === 1 ? 'field is' : 'fields are'} below ${REVIEW_BELOW}% confidence`}>{doc.flags} {doc.flags === 1 ? 'field' : 'fields'}</em>;
  return <Conf value={doc.conf} />;
};
export const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;

// Light or dark. The choice is remembered, and the first visit follows the system setting.
export function ThemeToggle() {
  const [dark, setDark] = useState(() => document.documentElement.dataset.theme === 'dark');
  const flip = () => {
    const next = dark ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem('docinsight-theme', next); } catch { /* storage can be blocked */ }
    setDark(!dark);
  };
  return <button type="button" className="themeBtn" onClick={flip} aria-label={dark ? 'Switch to light theme' : 'Switch to dark theme'} title={dark ? 'Light theme' : 'Dark theme'}><Icon n={dark ? 'sun' : 'moon'} size={18} /></button>;
}

// Closes a popover on outside click or Escape.
export function useDismiss(open, onClose) {
  const ref = useRef(null);
  useEffect(() => {
    if (!open) return undefined;
    const h = (e) => { if (e.type === 'keydown' ? e.key === 'Escape' : !ref.current?.contains(e.target)) onClose(); };
    document.addEventListener('pointerdown', h);
    document.addEventListener('keydown', h);
    return () => { document.removeEventListener('pointerdown', h); document.removeEventListener('keydown', h); };
  }, [open, onClose]);
  return ref;
}

export function ExportMenu({ onExport, disabled, up, children }) {
  const [open, setOpen] = useState(false);
  const ref = useDismiss(open, () => setOpen(false));
  return (
    <div className="menuWrap" ref={ref}>
      <button className="btn ghost" disabled={disabled} aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen(!open)}><Icon n="download" size={16} />{children || 'Export'}<Icon n="down" size={14} /></button>
      {open && (
        <div className={'menu' + (up ? ' up' : '')} role="menu">
          {[['json', 'JSON'], ['csv', 'CSV'], ['xls', 'Excel']].map(([k, label]) => <button key={k} role="menuitem" onClick={() => { onExport(k); setOpen(false); }}>{label}</button>)}
        </div>
      )}
    </div>
  );
}
