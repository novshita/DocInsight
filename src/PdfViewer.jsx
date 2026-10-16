import { useEffect, useLayoutEffect, useRef, useState } from 'react';

// Each document's real file lives at public/pdfs/<same name> and is shown in the browser's own PDF viewer.
export function useRealPdf(name) {
  const [url, setUrl] = useState(null);
  useEffect(() => {
    let live = true;
    const href = `/pdfs/${encodeURIComponent(name)}`;
    fetch(href, { method: 'HEAD' })
      .then((r) => { if (live && r.ok && (r.headers.get('content-type') || '').includes('pdf')) setUrl(href); })
      .catch(() => {});
    return () => { live = false; };
  }, [name]);
  return url;
}

function Missing({ doc }) {
  return <p className="pdfMissing">No PDF found for <b>{doc.name}</b>. Add the file to <code>public/pdfs/</code> with this exact name.</p>;
}

function PdfColumn({ doc, onHide, onPop }) {
  const url = useRealPdf(doc.name);
  return (
    <section className="pdfCol" aria-label={doc.name}>
      <header onDoubleClick={onPop} title="Double-click to pop out"><strong title={doc.name}>{doc.name}</strong><span>{doc.type}</span><button aria-label={`Pop out ${doc.name}`} title="Pop out to a bigger window" onClick={onPop}>⤢</button><button aria-label={`Hide ${doc.name}`} onClick={onHide}>×</button></header>
      <div className="pdfBody">{url ? <iframe loading="lazy" title={doc.name} src={`${url}#navpanes=0&view=FitH`} /> : <Missing doc={doc} />}</div>
    </section>
  );
}

export default function PdfViewer({ docs, open, popped, onToggle, onPop }) {
  const shown = docs.filter((d) => open.includes(d.i) && !popped.includes(d.i));
  return (
    <div className="pdfViewer" role="dialog" aria-label="Document viewer">
      <div className="pdfCols">
        {shown.length ? shown.map((d) => <PdfColumn key={d.i} doc={d} onHide={() => onToggle(d.i)} onPop={() => onPop(d.i)} />) : null}
      </div>
    </div>
  );
}

// A PDF taken out of the Documents box: its own window that can be dragged, resized, enlarged or docked back.
export function FloatPdf({ doc, slot, onDock, onClose }) {
  const url = useRealPdf(doc.name);
  const ref = useRef(null);
  const [pos, setPos] = useState({ x: 20, y: 70, right: slot % 2 === 0 });
  const [big, setBig] = useState(false);
  const W = 560, H = 740;
  // First window opens on the right edge, the next on the left, so both stay clear of the chat in the middle.
  useLayoutEffect(() => { setPos({ x: 20, y: 70 + Math.floor(slot / 2) * 36, right: slot % 2 === 0 }); }, [slot]);
  const startDrag = (event) => {
    if (big || event.target.closest('button')) return;
    const el = ref.current, page = el.parentElement;
    const scale = el.getBoundingClientRect().width / el.offsetWidth || 1;
    const clamp = (x, y) => ({ x: Math.min(page.offsetWidth - 100, Math.max(100 - el.offsetWidth, x)), y: Math.min(page.offsetHeight - 60, Math.max(0, y)) });
    const start = { cx: event.clientX, cy: event.clientY, x: el.offsetLeft, y: el.offsetTop };
    el.setPointerCapture(event.pointerId);
    const onMove = (e) => setPos({ ...clamp(start.x + (e.clientX - start.cx) / scale, start.y + (e.clientY - start.cy) / scale), right: false });
    const onUp = () => { el.removeEventListener('pointermove', onMove); el.removeEventListener('pointerup', onUp); };
    el.addEventListener('pointermove', onMove); el.addEventListener('pointerup', onUp);
  };
  return (
    <div ref={ref} className={`pdfFloat${big ? ' big' : ''}`} style={big ? undefined : { ...(pos.right ? { right: pos.x } : { left: pos.x }), top: pos.y, width: W, height: H }} role="dialog" aria-label={doc.name}>
      <header onPointerDown={startDrag} onDoubleClick={(e) => { if (!e.target.closest('button')) setBig(!big); }}>
        <strong title={doc.name}>{doc.name}</strong><span>{doc.type}</span>
        <button aria-label="Dock back into the viewer" title="Dock back into the viewer" onClick={onDock}>⤡</button>
        <button aria-label={big ? 'Restore size' : 'Enlarge'} title={big ? 'Restore size' : 'Enlarge'} onClick={() => setBig(!big)}>{big ? '❐' : '□'}</button>
        <button aria-label={`Close ${doc.name}`} onClick={onClose}>×</button>
      </header>
      <div className="pdfBody">{url ? <iframe loading="lazy" title={doc.name} src={`${url}#navpanes=0&view=FitH`} /> : <Missing doc={doc} />}</div>
    </div>
  );
}
