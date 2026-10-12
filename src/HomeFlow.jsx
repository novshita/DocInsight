import { useEffect } from 'react';

/* "How it works" screen: text travels along the existing wires.
   Invoice text is highlighted, sent along wire-in into the orb (which pulses and counts to 10), then the values
   leave the orb along wire-table / wire-json and land in the table rows and the JSON card. */

export const TIMING = {
  travel: 600,       // ms each token takes along its wire
  highlightGap: 250, // ms between the four invoice highlights
  hold: 3000,        // ms the finished state stays before it fades and loops
  fade: 700,         // ms for the reset fade
};

export const HIGHLIGHTS = ['src-vendor', 'src-invno', 'src-due', 'src-total'];

// from / to are data-id values. `count` is what the orb's number counts up to when the token arrives.
export const FLOW = [
  // 1) invoice -> wire-in -> orb
  { from: 'src-vendor', via: 'wire-in', to: 'orb', text: 'MERIDIAN LOGISTICS', delay: 900, count: 3 },
  { from: 'src-invno', via: 'wire-in', to: 'orb', text: 'INV-8842', delay: 1200, count: 5 },
  { from: 'src-due', via: 'wire-in', to: 'orb', text: 'Due 28 Oct 2026', delay: 1500, count: 8 },
  { from: 'src-total', via: 'wire-in', to: 'orb', text: '$48,250.00', delay: 1800, count: 10 },
  // 2) orb -> wire-table -> rows
  { from: 'orb', via: 'wire-table', to: 'row-vendor', text: 'Meridian Logistics', delay: 3300 },
  { from: 'orb', via: 'wire-table', to: 'row-invno', text: 'INV-8842', delay: 3560 },
  { from: 'orb', via: 'wire-table', to: 'row-total', text: '$48,250.00', delay: 3820 },
  { from: 'orb', via: 'wire-table', to: 'row-due', text: '2026-10-28', delay: 4080 },
  // 3) orb -> wire-json -> JSON lines (typewriter on arrival)
  { from: 'orb', via: 'wire-json', to: 'json-0', text: '"vendor"', delay: 3430 },
  { from: 'orb', via: 'wire-json', to: 'json-1', text: '"invoice_number"', delay: 3690 },
  { from: 'orb', via: 'wire-json', to: 'json-2', text: '"total_due"', delay: 3950 },
  { from: 'orb', via: 'wire-json', to: 'json-3', text: '"due_date"', delay: 4210 },
];

const MAX_COUNT = 10;
const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - ((-2 * t + 2) ** 2) / 2);

export default function useHomeFlow(rootRef) {
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;
    const q = (id) => root.querySelector(`[data-id="${id}"]`);
    const layer = root.querySelector('.flowTokens');
    const countEl = q('count');
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const timers = new Set(), rafs = new Set(), ivs = new Set();
    let shown = 0;

    const later = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); fn(); }, ms); timers.add(t); return t; };
    const frame = (fn) => { const id = requestAnimationFrame((now) => { rafs.delete(id); fn(now); }); rafs.add(id); };
    const cancelAll = () => { timers.forEach(clearTimeout); rafs.forEach(cancelAnimationFrame); ivs.forEach(clearInterval); timers.clear(); rafs.clear(); ivs.clear(); };

    // positions are read at launch time, relative to the canvas and divided by its scale, so they stay right at any window size
    const frameInfo = () => { const b = root.getBoundingClientRect(); return { b, s: b.width / root.offsetWidth || 1 }; };
    const center = (el) => { const { b, s } = frameInfo(); const r = el.getBoundingClientRect(); return [(r.left + r.width / 2 - b.left) / s, (r.top + r.height / 2 - b.top) / s]; };
    const wirePoints = (id) => {
      const path = root.querySelector('#' + id), svg = path.ownerSVGElement;
      const { b, s } = frameInfo(), r = svg.getBoundingClientRect(), vb = svg.viewBox.baseVal, len = path.getTotalLength(), pts = [];
      for (let i = 0; i <= 28; i += 1) {
        const p = path.getPointAtLength((len * i) / 28);
        pts.push([(r.left - b.left) / s + (p.x * r.width) / s / vb.width, (r.top - b.top) / s + (p.y * r.height) / s / vb.height]);
      }
      return pts;
    };

    const pulse = () => { const orb = q('orb'); orb.classList.add('pulse'); later(() => orb.classList.remove('pulse'), 190); };
    const countTo = (n) => {
      const from = shown, t0 = performance.now();
      const tick = (now) => {
        const p = Math.min(1, (now - t0) / 380);
        shown = Math.round(from + (n - from) * p);
        countEl.textContent = shown;
        if (p < 1) frame(tick); else if (n >= MAX_COUNT) q('sub').classList.add('on');
      };
      frame(tick);
    };
    const typeLine = (el) => {
      const full = el.dataset.text, t = el.querySelector('.t');
      let n = 0;
      const iv = setInterval(() => { n += 2; t.textContent = full.slice(0, n); if (n >= full.length) { clearInterval(iv); ivs.delete(iv); } }, 18);
      ivs.add(iv);
    };
    const arrive = (step) => {
      if (step.to === 'orb') { pulse(); countTo(step.count); return; }
      const el = q(step.to);
      if (step.to.startsWith('json-')) { typeLine(el); return; }
      el.classList.add('flash');
      el.querySelector('.flowVal').classList.add('on');
      later(() => el.classList.remove('flash'), 700);
    };
    const drawWire = (id) => {
      const trace = root.querySelector(`[data-trace="${id}"]`);
      if (trace.classList.contains('drawn')) return;
      trace.classList.add('drawn');
      later(() => trace.classList.add('rest'), 1100);
    };

    const launch = (step) => {
      const pts = [center(q(step.from)), ...wirePoints(step.via), center(q(step.to))];
      const cum = [0];
      for (let i = 1; i < pts.length; i += 1) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
      const total = cum[cum.length - 1];
      const el = document.createElement('span');
      el.className = 'flowToken';
      el.textContent = step.text;
      layer.appendChild(el);
      drawWire(step.via);
      const t0 = performance.now();
      const tick = (now) => {
        const p = Math.min(1, (now - t0) / TIMING.travel), d = ease(p) * total;
        let i = 1;
        while (i < cum.length - 1 && cum[i] < d) i += 1;
        const k = cum[i] === cum[i - 1] ? 0 : (d - cum[i - 1]) / (cum[i] - cum[i - 1]);
        el.style.transform = `translate(${pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * k}px, ${pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * k}px) translate(-50%, -50%)`;
        el.style.opacity = p < 0.08 ? p / 0.08 : p > 0.92 ? (1 - p) / 0.08 : 1;
        if (p < 1) frame(tick); else { el.remove(); arrive(step); }
      };
      frame(tick);
    };

    const clearAll = () => {
      cancelAll();
      layer.innerHTML = '';
      root.querySelectorAll('.hlTxt.on, .pulse, .flash, .flowVal.on, .flowSub.on, .wireTrace.drawn, .wireTrace.rest').forEach((el) => el.classList.remove('on', 'pulse', 'flash', 'drawn', 'rest'));
      root.querySelectorAll('.jl .t').forEach((t) => { t.textContent = ''; });
      shown = 0;
      countEl.textContent = '0';
    };
    const showFinal = () => {
      root.querySelectorAll('.flowVal, .flowSub').forEach((el) => el.classList.add('on'));
      root.querySelectorAll('.wireTrace').forEach((el) => el.classList.add('drawn', 'rest'));
      root.querySelectorAll('.jl').forEach((el) => { el.querySelector('.t').textContent = el.dataset.text; });
      countEl.textContent = String(MAX_COUNT);
    };

    const run = () => {
      HIGHLIGHTS.forEach((id, i) => later(() => q(id).classList.add('on'), i * TIMING.highlightGap));
      FLOW.forEach((step) => later(() => launch(step), step.delay));
      const end = Math.max(...FLOW.map((s) => s.delay)) + TIMING.travel + 700;
      later(() => {
        root.classList.add('flowFade');
        later(() => { clearAll(); root.classList.remove('flowFade'); later(run, 300); }, TIMING.fade + 50);
      }, end + TIMING.hold);
    };
    const restart = () => { clearAll(); root.classList.remove('flowFade'); if (!reduce) run(); else showFinal(); };

    clearAll();
    if (reduce) showFinal(); else run();
    const orb = q('orb');
    orb.addEventListener('click', restart);
    return () => { orb.removeEventListener('click', restart); cancelAll(); layer.innerHTML = ''; };
  }, [rootRef]);
}
