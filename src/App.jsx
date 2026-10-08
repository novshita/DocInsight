import { useEffect, useState } from 'react';
import { Login, Home, Upload, Workspace, Library } from './Screens.jsx';
import BatchResults from './BatchResults.jsx';
import Recents from './Recents.jsx';

const SCREENS = { login: Login, home: Home, upload: Upload, workspace: Workspace, batch: BatchResults, recents: Recents, library: Library };

export default function App() {
  const [v, setV] = useState('b');
  const [s, setS] = useState('login');
  const [history, setHistory] = useState([]);
  const [homeScale, setHomeScale] = useState(() => Math.min(window.innerWidth / 1440, window.innerHeight / 1024));
  useEffect(() => {
    const updateHomeScale = () => setHomeScale(Math.min(window.innerWidth / 1440, window.innerHeight / 1024));
    window.addEventListener('resize', updateHomeScale);
    return () => window.removeEventListener('resize', updateHomeScale);
  }, []);
  const go = (x) => {
    if (x === s) return;
    setHistory((items) => [...items, s]);
    setS(x);
  };
  const back = () => {
    if (!history.length) return;
    setS(history[history.length - 1]);
    setHistory((items) => items.slice(0, -1));
  };

  if (!v) {
    return (
      <div className="pick">
        <div>
          <h1>STG Document Management</h1>
          <p className="sub">Frontend prototype. Choose a design direction to explore.</p>
        </div>
        <div className="cards">
          {[['a', 'Option A', 'Clean cards', 'Soft panels, tidy three-card workspace, chat card on the sign-in page.'],
          ['b', 'Option B', 'Orbs and floating', 'Large blue orbs, floating chips, grouped fields and a pipeline view.']].map(([k, t, h, d]) => (
            <button key={k} className="opt" onClick={() => { setV(k); go('login'); }}>
              <span className="pill">{t}</span><h2>{h}</h2><p>{d}</p><span className="open">Open prototype</span>
            </button>
          ))}
        </div>
      </div>
    );
  }
  const Screen = SCREENS[s];
  if (s === 'home' && v === 'b') {
    return (
      <main className="prototype homePrototype">
        <div className="getStartedViewport">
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
