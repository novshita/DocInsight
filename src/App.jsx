import { useEffect, useState } from 'react';
import { Login, Home, Workspace, Library } from './Screens.jsx';
import BatchResults from './BatchResults.jsx';
import Recents from './Recents.jsx';

const SCREENS = { login: Login, home: Home, workspace: Workspace, batch: BatchResults, recents: Recents, library: Library };

// Fixed-position 1440x1024 canvases: scaled by width only (content column <= 1290px, ~12% side gaps on wide windows); the page scrolls vertically
const FIT = ['login', 'home'];
const CANVAS_W = 1440, CANVAS_H = 1024, MAX_SCALE = 0.977;
const canvasScale = () => Math.min(window.innerWidth / CANVAS_W, MAX_SCALE);

export default function App() {
  const v = 'b'; // Option A is parked until the Option B prototype is finished
  const [s, setS] = useState(() => (location.hash.slice(1) in SCREENS ? location.hash.slice(1) : 'login'));
  const [history, setHistory] = useState([]);
  const [homeScale, setHomeScale] = useState(canvasScale);
  useEffect(() => {
    const updateHomeScale = () => setHomeScale(canvasScale());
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
      <Screen v={v} go={go} back={back} canGoBack={history.length > 0} />
    </main>
  );
}
