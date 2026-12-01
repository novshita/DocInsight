import { useEffect, useRef, useState } from 'react';
import { Icon } from './ui.jsx';

const fmt = (ds) => `${(ds / 10).toFixed(1)}s`;

export default function Thinking({ steps }) {
  const [ds, setDs] = useState(0);
  const [open, setOpen] = useState(true);
  useEffect(() => {
    const t0 = performance.now();
    const id = setInterval(() => setDs(Math.floor((performance.now() - t0) / 100)), 100);
    return () => clearInterval(id);
  }, []);
  const shown = Math.min(steps.length, 1 + Math.floor(ds / 7));
  const box = useRef(null);
  useEffect(() => { box.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }, [shown, open]);
  return (
    <div className="think" ref={box} role="status" aria-label="DocInsight is thinking">
      <button type="button" className="thinkHead" aria-expanded={open} onClick={() => setOpen(!open)}>
        <Icon n="spark" size={16} />
        <span className="thinkLabel">Thinking…</span>
        <span className="thinkTime">{fmt(ds)}</span>
        <span className={'thinkChev' + (open ? ' open' : '')}><Icon n="down" size={14} /></span>
      </button>
      {open && (
        <div className="thinkSteps">
          {steps.slice(0, shown).map((s, i) => (
            <div key={s} className={i < shown - 1 ? 'done' : ''}>
              <span className="mark">{i < shown - 1 ? <Icon n="check" size={13} /> : <i />}</span>{s}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
