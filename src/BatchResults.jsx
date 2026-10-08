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

function Stepper() {
    return (
        <div className="batchStepper" aria-label="Upload steps">
            <span className="complete"><i>✓</i>Upload</span><b />
            <span className="complete"><i>✓</i>Extract</span><b />
            <span className="active"><i>3</i>Review &amp; save</span>
        </div>
    );
}

export default function BatchResults({ back, canGoBack }) {
    const [selected, setSelected] = useState(0);
    const [view, setView] = useState('table');
    const [previewOpen, setPreviewOpen] = useState(false);
    const [saved, setSaved] = useState(false);
    const docIds = [0, 1, 2, 4, 6];
    const fields = useMemo(() => fieldsFor(DOCS[docIds[selected]]), [selected]);
    const json = Object.fromEntries(fields.map(({ k, v }) => [k, k === 'subtotal' || k === 'tax' || k === 'total_due' ? Number(v.replace(/[$,]/g, '')) : v]));

    return (
        <div className="batchPage">
            <div className="batchBackdrop" aria-hidden="true"><i /><b /></div>
            <header className="batchHeader">
                <div className="batchBrandGroup">
                    {canGoBack && <button className="backButton" onClick={back} aria-label="Go back">← <span>Back</span></button>}
                    <Brand />
                </div>
                <div className="batchHeaderRight"><Stepper /><div className="batchAvatar">NA</div></div>
            </header>

            <section className="batchIntro">
                <div>
                    <h1>Review your <em>extractions</em></h1>
                    <p>5 documents processed. Check the fields, then save them to your library.</p>
                </div>
            </section>

            <section className="usageBanner" aria-label="Free document usage">
                <div className="usageCopy"><span className="usageLock" aria-hidden="true">⌑</span><div><strong>3 of 3 free documents used</strong><div className="usageProgress"><i /></div></div></div>
                <button className="secondaryButton" onClick={() => { }}>Upgrade for unlimited</button>
            </section>

            <section className="batchContent">
                <article className="surfaceCard documentCard">
                    <header className="cardHeading"><h2>Documents</h2><span className="fileCount">5 files</span></header>
                    <div className="documentRows">
                        {files.map((file, index) => (
                            <button key={file.name} className={`documentRow${selected === index ? ' selected' : ''}${file.locked ? ' locked' : ''}`} onClick={() => setSelected(index)}>
                                <span className="fileGlyph" aria-hidden="true">▤</span>
                                <span className="documentDetails"><strong title={file.name}>{file.name}</strong><span className="documentMeta"><span className={`typeChip ${file.type.toLowerCase()}`}>{file.type}</span><Status state={file.state}>{file.status}</Status></span></span>
                                {file.locked && <span className="rowLock" aria-label="Locked">⌑</span>}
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
                    <details className="actionDropdown saveDropdown"><summary><span className="folderIcon">▱</span><span className="dropdownMeta"><small>Save to</small><strong>Library</strong></span><i>⌄</i></summary><div className="dropdownMenu"><button>Library</button></div></details>
                    <details className="actionDropdown exportDropdown"><summary><span className="dropdownMeta"><strong>Export</strong><small>JSON · CSV · Excel</small></span><i>⌄</i></summary><div className="dropdownMenu"><button>JSON</button><button>CSV</button><button>Excel</button></div></details>
                    <div className="actionSpacer" />
                    <button className="discardButton" onClick={() => { setSaved(false); setSelected(0); }}>Discard all</button>
                    <button className={`primaryButton${saved ? ' saved' : ''}`} onClick={() => setSaved(true)}>{saved ? '✓ Saved to library' : '✓ Save 3 documents to library'}</button>
                </div>
                <p className="footerNote">Saved documents can be searched and chatted with from your library.</p>
            </footer>
        </div>
    );
}
