import { lazy, Suspense, useEffect, useState } from 'react';
import { Login } from './Login.jsx';

// Login is the first screen so it loads with the app; every other screen is split out and fetched on first visit.
const BatchResults = lazy(() => import('./BatchResults.jsx'));
const Recents = lazy(() => import('./Recents.jsx'));
const Library = lazy(() => import('./Library.jsx'));
const Workspace = lazy(() => import('./Workspace.jsx'));

// Soft abstract waves behind every screen. Each wave repeats every 1440 units so the drift loops seamlessly.
const wave = (base, a1, a2, ph) => {
  const pts = [];
  for (let x = 0; x <= 2880; x += 24) pts.push(`${x} ${(base + a1 * Math.sin(((x / 1440) * 2 * Math.PI) + ph) + a2 * Math.sin(((x / 1440) * 4 * Math.PI) + ph * 2)).toFixed(1)}`);
  return `M${pts.join(' L')} L2880 400 L0 400 Z`;
};
const WAVES = [
  { d: wave(120, 38, 14, 0), cls: 'w1' },
  { d: wave(170, 30, 12, 2), cls: 'w2' },
  { d: wave(215, 24, 10, 4), cls: 'w3' },
];
function Backdrop() {
  return (
    <div className="bgWaves" aria-hidden="true">
      <div className="bgBlob" />
      {WAVES.map(({ d, cls }) => (
        <svg key={cls} className={`bgWave ${cls}`} viewBox="0 0 2880 400" preserveAspectRatio="none"><path d={d} /></svg>
      ))}
      <svg className="bgWave top" viewBox="0 0 2880 400" preserveAspectRatio="none"><path d={wave(150, 34, 12, 1)} /></svg>
    </div>
  );
}

const SCREENS = { login: Login, workspace: Workspace, batch: BatchResults, recents: Recents, library: Library };

// Fixed-position 1440x1024 canvases: scaled to fit the window (content column <= 1290px, ~12% side gaps on wide windows), so they never scroll
const FIT = ['login'];
const CANVAS_W = 1440, CANVAS_H = 1024, MAX_SCALE = 0.977;
const FLUID_H = 1000; // shortest window height (px) at which the fluid screens show at 100%; shorter windows shrink them
const canvasScale = (w, h) => Math.min(w / CANVAS_W, h / CANVAS_H, MAX_SCALE);

export default function App() {
  const v = 'b'; // Option A is parked until the Option B prototype is finished
  const [s, setS] = useState(() => (location.hash.slice(1) in SCREENS ? location.hash.slice(1) : 'login'));
  const [history, setHistory] = useState([]);
  const [win, setWin] = useState({ w: window.innerWidth, h: window.innerHeight });
  const winH = win.h;
  useEffect(() => {
    const updateHomeScale = () => setWin({ w: window.innerWidth, h: window.innerHeight });
    window.addEventListener('resize', updateHomeScale);
    return () => window.removeEventListener('resize', updateHomeScale);
  }, []);
  const go = (x, { reset } = {}) => {
    if (reset) { setHistory([]); setS(x); return; }
    if (x === s) return;
    setHistory((items) => [...items, s]);
    setS(x);
  };
  const back = () => {
    if (!history.length) return;
    setS(history[history.length - 1]);
    setHistory((items) => items.slice(0, -1));
  };

  const Screen = SCREENS[s];
  const homeScale = canvasScale(win.w, win.h);
  const fit = Math.min(1, winH / FLUID_H);
  if (FIT.includes(s)) {
    return (
      <>
      <Backdrop />
      <main className={`prototype${s === 'login' ? ' v' + v : ''} homePrototype fit-${s}`}>
        <div className="getStartedViewport" style={{ height: CANVAS_H * homeScale }}>
          <div className="getStartedStage" style={{ transform: `scale(${homeScale})` }}>
            <Screen v={v} go={go} back={back} canGoBack={history.length > 0} />
          </div>
        </div>
      </main>
      </>
    );
  }
  return (
    <>
    <Backdrop />
    <main className={'prototype v' + v}>
      <div className="fitScale" style={{ width: `${100 / fit}%`, height: winH / fit, transform: `scale(${fit})` }}>
        <Suspense fallback={<div className="screenLoading" role="status" aria-label="Loading"><i /></div>}>
          <Screen v={v} go={go} back={back} canGoBack={history.length > 0} />
        </Suspense>
      </div>
    </main>
    </>
  );
}
