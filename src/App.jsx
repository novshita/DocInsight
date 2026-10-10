import { useEffect, useState } from 'react';
import { Login, Home, Workspace, Library } from './Screens.jsx';
import BatchResults from './BatchResults.jsx';
import Recents from './Recents.jsx';

const SCREENS = { login: Login, home: Home, workspace: Workspace, batch: BatchResults, recents: Recents, library: Library };

// Fixed-position 1440x1024 canvases: scaled to fit the window (content column <= 1290px, ~12% side gaps on wide windows), so they never scroll
const FIT = ['login', 'home'];
const CANVAS_W = 1440, CANVAS_H = 1024, MAX_SCALE = 0.977;
const FLUID_H = 1000; // shortest window height (px) at which the fluid screens show at 100%; shorter windows shrink them
// Home's content ends ~940px down its 1440x1024 canvas, so it can be scaled up a little more than login
const CANVAS_USED_H = { home: 940 };
const canvasScale = (screen, w, h) => Math.min(w / CANVAS_W, h / (CANVAS_USED_H[screen] || CANVAS_H), MAX_SCALE);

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
  const homeScale = canvasScale(s, win.w, win.h);
  const fit = Math.min(1, winH / FLUID_H);
  if (FIT.includes(s)) {
    return (
      <main className={`prototype${s === 'login' ? ' v' + v : ''} homePrototype fit-${s}`}>
        <div className="getStartedViewport" style={{ height: CANVAS_H * homeScale }}>
          <div className="getStartedStage" style={{ transform: `scale(${homeScale})` }}>
            <Screen v={v} go={go} back={back} canGoBack={history.length > 0} />
          </div>
        </div>
      </main>
    );
  }
  return (
    <main className={'prototype v' + v}>
      <div className="fitScale" style={{ width: `${100 / fit}%`, height: winH / fit, transform: `scale(${fit})` }}>
        <Screen v={v} go={go} back={back} canGoBack={history.length > 0} />
      </div>
    </main>
  );
}
