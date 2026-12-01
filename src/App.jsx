import { useState } from 'react';
import { Login } from './Login.jsx';
import Workspace from './Workspace.jsx';

const KEY = 'docinsight-signed-in';
const read = () => { try { return sessionStorage.getItem(KEY) === '1' || location.hash === '#app'; } catch { return false; } };

export default function App() {
  const [authed, setAuthed] = useState(read);
  const set = (on) => { try { on ? sessionStorage.setItem(KEY, '1') : sessionStorage.removeItem(KEY); } catch { /* storage unavailable */ } setAuthed(on); };
  return authed ? <Workspace onSignOut={() => set(false)} /> : <Login onSignIn={() => set(true)} />;
}
