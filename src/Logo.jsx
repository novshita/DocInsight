export const Logo = ({ sub }) => (
  <div className={'brand' + (sub ? ' brandSub' : '')}>
    <div className="logo">{sub ? 'STG' : <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round"><path d="M3 9c3-4 6-4 9 0s6 4 9 0M3 16c3-4 6-4 9 0s6 4 9 0" /></svg>}</div>
    {sub ? <span className="brandName">Document<br />Management</span> : <div><b>STG</b></div>}
  </div>
);
export const FileIcon = () => <svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" aria-hidden="true"><path d="M5 2.5h6.5L15 6v11.5H5zM11.5 2.5V6H15" /></svg>;
