import { useEffect, useRef, useState } from 'react';

export const EMAIL = 'novshita.a@stglabs.in';

export function MainTabs({ active, go, className }) {
  return (
    <nav className={className} aria-label="Main navigation">
      {[['library', 'Library'], ['recents', 'Recents'], ['workspace', 'Chat']].map(([key, label]) => (
        <button key={key} className={active === key ? 'active' : ''} aria-current={active === key ? 'page' : undefined} onClick={() => active !== key && go(key)}>{label}</button>
      ))}
    </nav>
  );
}

export default function ProfileMenu({ go, className }) {
  const [open, setOpen] = useState(false);
  const ref = useRef();
  useEffect(() => {
    if (!open) return;
    const close = (e) => { if (e.type === 'keydown' ? e.key === 'Escape' : !ref.current?.contains(e.target)) setOpen(false); };
    document.addEventListener('pointerdown', close);
    document.addEventListener('keydown', close);
    return () => { document.removeEventListener('pointerdown', close); document.removeEventListener('keydown', close); };
  }, [open]);
  return (
    <div className="profileWrap" ref={ref}>
      <button className={`${className} profileAvatar`} aria-haspopup="menu" aria-expanded={open} aria-label="Open profile menu" onClick={() => setOpen(!open)}>NA</button>
      {open && (
        <div className="profileMenu" role="menu">
          <small>Signed in as</small>
          <strong>{EMAIL}</strong>
          <button role="menuitem" onClick={() => go('login', { reset: true })}>Sign out</button>
        </div>
      )}
    </div>
  );
}
