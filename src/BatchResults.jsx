import ProfileMenu, { BrandLink } from './ProfileMenu.jsx';
import { useMemo, useState } from 'react';
import { DOCS, fieldsFor } from './data.js';

const files = [
    { name: 'Meridian-Logistics-Invoice-8842.pdf', type: 'Invoice', status: 'Done', state: 'done' },
    { name: 'Q3-Financial-Report.pdf', type: 'Report', status: 'Done', state: 'done' },
    { name: 'Atlas-Mutual-NDA.pdf', type: 'NDA', status: '2 to review', state: 'review' },
    { name: 'Harbor-Freight-Invoice-7710.pdf', type: 'Invoice', status: 'Processing', state: 'processing', locked: true },
    { name: 'Orion-Services-Agreement.pdf', type: 'Contract', status: 'Upgrade to extract', state: 'locked', locked: true },
];

function Brand() {
    return (
        <div className="batchBrand">
            <span className="batchLogo">STG</span>
            <span>Document<br />Management</span>
        </div>
    );
}

function Status({ state, children }) {
    return <span className={`batchStatus ${state}`}>{state === 'processing' && <i />}<span>{children}</span></span>;
}

export default function BatchResults({ go, back, canGoBack }) {
    const [selected, setSelected] = useState(0);
    const [view, setView] = useState('table');
    const [previewOpen, setPreviewOpen] = useState(false);
    const [saved, setSaved] = useState(false);
    const [picked, setPicked] = useState([0, 1]);
    const togglePick = (index) => { setSaved(false); setPicked((items) => (items.includes(index) ? items.filter((i) => i !== index) : [...items, index])); };
    const docIds = [0, 1, 2, 4, 6];
    const fields = useMemo(() => fieldsFor(DOCS[docIds[selected]]), [selected]);
    const json = Object.fromEntries(fields.map(({ k, v }) => [k, k === 'subtotal' || k === 'tax' || k === 'total_due' ? Number(v.replace(/[$,]/g, '')) : v]));

    return (
        <div className="batchPage">
            <div className="batchBackdrop" aria-hidden="true"><i /><b /></div>
            <header className="batchHeader">
                <div className="batchBrandGroup">
                    {canGoBack && <button className="backButton" onClick={back} aria-label="Go back">← <span>Back</span></button>}
                    <BrandLink go={go}><Brand /></BrandLink>
                </div>
                <div className="batchHeaderRight"><ProfileMenu go={go} className="batchAvatar" /></div>
            </header>

            <section className="batchIntro">
                <div>
                    <h1>Review your <em>extractions</em></h1>
                    <p>5 documents processed. Check the fields, then save them to your library.</p>
                </div>
            </section>

            <section className="batchContent">
                <article className="surfaceCard documentCard">
                    <header className="cardHeading"><h2>Documents</h2><span className="fileCount">5 files</span></header>
                    <div className="documentRows">
                        {files.map((file, index) => (
                            <button key={file.name} className={`documentRow${selected === index ? ' selected' : ''}${file.locked ? ' locked' : ''}`} onClick={() => setSelected(index)}>
                                <span className="fileGlyph" aria-hidden="true">▤</span>
                                <span className="documentDetails"><strong title={file.name}>{file.name}</strong><span className="documentMeta"><span className={`typeChip ${file.type.toLowerCase()}`}>{file.type}</span><Status state={file.state}>{file.status}</Status></span></span>
                                {file.locked
                                    ? <span className="rowLock" aria-label="Locked">⌑</span>
                                    : <span role="checkbox" aria-checked={picked.includes(index)} aria-label={`Save ${file.name}`} tabIndex={0} className={`rowPick${picked.includes(index) ? ' on' : ''}`}
                                        onClick={(event) => { event.stopPropagation(); togglePick(index); }}
                                        onKeyDown={(event) => { if (event.key === ' ' || event.key === 'Enter') { event.preventDefault(); event.stopPropagation(); togglePick(index); } }}>{picked.includes(index) ? '✓' : ''}</span>}
                            </button>
                        ))}
                    </div>
                    <button className="addDocuments" onClick={() => { }}>+ Add more documents</button>
                </article>

                <article className="surfaceCard resultsCard">
                    <header className="resultsHeading">
                        <div className="selectedFile"><strong>{files[selected].name}</strong><span>{files[selected].type} · {selected === 0 ? '10 extracted fields' : files[selected].status}</span></div>
                        <div className="viewToggle" role="tablist" aria-label="Extraction display">
                            <button className={view === 'table' ? 'active' : ''} onClick={() => setView('table')} role="tab" aria-selected={view === 'table'}>Table</button>
                            <button className={view === 'json' ? 'active' : ''} onClick={() => setView('json')} role="tab" aria-selected={view === 'json'}>{'{ }'} JSON</button>
                        </div>
                    </header>
                    {view === 'table' ? (
                        <>
                            <div className="fieldsTable" role="table" aria-label="Extracted fields">
                                <div className="fieldTableHead" role="row"><span role="columnheader">FIELD</span><span role="columnheader">VALUE</span><span role="columnheader">CONF.</span></div>
                                {fields.map((field) => (
                                    <div key={field.k} className={`fieldTableRow${field.k === 'tax' ? ' warningRow' : ''}`} role="row">
                                        <code role="cell">{field.k}</code><span className="fieldValue" role="cell">{field.v}</span>
                                        <span className={`confidenceBadge${field.c < 95 ? ' needsReview' : ''}`} role="cell">{field.c}%</span>
                                    </div>
                                ))}
                            </div>
                            <button className={`jsonPreview${previewOpen ? ' expanded' : ''}`} onClick={() => setPreviewOpen((open) => !open)} aria-expanded={previewOpen}>
                                <span><i>{previewOpen ? '⌄' : '›'}</i><strong>JSON preview</strong></span><small>{previewOpen ? 'Collapse' : 'Preview extracted JSON'}</small>
                            </button>
                            {previewOpen && <pre className="inlineJson">{JSON.stringify(json, null, 2)}</pre>}
                        </>
                    ) : (
                        <pre className="jsonPanel"><span className="jsonBrace">{'{'}</span>{fields.map((field, index) => {
                            const value = json[field.k];
                            const rendered = typeof value === 'number' ? String(value.toFixed(2)) : JSON.stringify(value);
                            return <span className="jsonLine" key={field.k}><span className="jsonKey">  &quot;{field.k}&quot;</span><span className="jsonPunctuation">: </span><span className={typeof value === 'number' ? 'jsonNumber' : 'jsonString'}>{rendered}</span>{index < fields.length - 1 && <span className="jsonPunctuation">,</span>}</span>;
                        })}<span className="jsonBrace">{' }'}</span></pre>
                    )}
                </article>
            </section>

            <footer className="batchFooter">
                <div className="actionBar">
                    <button className="libraryLink" onClick={() => go('library')}><svg className="libraryBankIcon" viewBox="0 0 32 32" width="32" height="32" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3.5 12.5 16 4.5l12.5 8M5 12.5h22M7 12.5v10M12 12.5v10M17 12.5v10M22 12.5v10M26 12.5v10M4.5 22.5h23M3 26.5h26" /></svg><strong>Library</strong></button>
                    <details className="actionDropdown exportDropdown"><summary><span className="dropdownMeta"><strong>Export</strong><small>JSON · CSV · Excel</small></span><svg className="exportFolderIcon" viewBox="0 0 32 32" width="32" height="32" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3.5 9.5a2 2 0 0 1 2-2h6l2.5 3h12a2 2 0 0 1 2 2V14M3.5 9.5v14a2 2 0 0 0 2 2H15" /><circle cx="24" cy="22.5" r="2.6" /><path d="M24 17.2v1.7M24 26.1v1.7M18.7 22.5h1.7M27.6 22.5h1.7M20.3 18.8l1.2 1.2M26.5 25l1.2 1.2M27.7 18.8l-1.2 1.2M21.5 25l-1.2 1.2" /></svg></summary><div className="dropdownMenu"><button>JSON</button><button>CSV</button><button>Excel</button></div></details>
                    <div className="actionSpacer" />
                    <button className="discardButton" onClick={() => { setSaved(false); setSelected(0); setPicked([]); }}>Discard all</button>
                    <button className={`primaryButton${saved ? ' saved' : ''}`} disabled={!picked.length} onClick={() => { setSaved(true); setTimeout(() => go('library'), 500); }}>{saved ? '✓ Saved to library' : `✓ Save ${picked.length} document${picked.length === 1 ? '' : 's'} to library`}</button>
                </div>
            </footer>
        </div>
    );
}
