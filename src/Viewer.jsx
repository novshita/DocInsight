import { useEffect } from 'react';
import { DocView } from './Paper.jsx';
import { Icon } from './ui.jsx';

// The original document, full screen. Shrink returns it to the small window.
export function Viewer({ doc, onShrink, onClose }) {
  useEffect(() => {
    const h = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', h);
    return () => document.removeEventListener('keydown', h);
  }, [onClose]);
  return (
    <div className="viewer" role="dialog" aria-modal="true" aria-label={doc.name}>
      <div className="vTools">
        <button onClick={onShrink} aria-label="Shrink to a small window" title="Small window"><Icon n="shrink" size={17} /></button>
        <button onClick={onClose} aria-label="Close full screen view" title="Close (Esc)"><Icon n="close" size={18} /></button>
      </div>
      <div className="vBody"><DocView doc={doc} /></div>
    </div>
  );
}
