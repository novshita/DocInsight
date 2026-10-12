import ProfileMenu, { BrandLink, MainTabs } from './ProfileMenu.jsx';
import { useEffect, useMemo, useRef, useState } from 'react';
import { fieldsFor } from './data.js';

const recentFiles = [
    { id: 1, name: 'Meridian-Logistics-Invoice-8842.pdf', type: 'Invoice', pages: '16 pages', date: '10:42 AM', group: 'TODAY' },
    { id: 2, name: 'Q3-Financial-Report.pdf', type: 'Report', pages: '4 pages', date: '3:45 PM', group: 'TODAY' },
    { id: 3, name: 'Cobalt-Invoice-3391.pdf', type: 'Invoice', pages: '10 pages', date: '6:14 PM', group: 'TODAY' },
    { id: 4, name: 'Atlas-Mutual-NDA.pdf', type: 'NDA', pages: '3 pages', date: '11:32 AM', group: 'YESTERDAY' },
    { id: 5, name: 'Northwind-MSA-2026.pdf', type: 'Contract', pages: '22 pages', date: '2:33 PM', group: 'YESTERDAY' },
    { id: 6, name: 'HDFC-Statement-Sep.pdf', type: 'Bank statement', pages: '2 pages', date: '10:05 AM', group: 'THIS WEEK' },
];
const GROUPS = ['TODAY', 'YESTERDAY', 'THIS WEEK'];

function FileIcon() {
    return <svg width="20" height="22" viewBox="0 0 20 22" fill="none" aria-hidden="true"><path d="M4 1.5h7l5 5V20a.5.5 0 0 1-.5.5h-11A1.5 1.5 0 0 1 3 19V3a1.5 1.5 0 0 1 1-1.5Z" stroke="currentColor" strokeWidth="1.5" /><path d="M11 2v5h5M6 11h7M6 14h7M6 17h5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" /></svg>;
}

function Brand() {
    return <div className="recentBrand"><span className="recentLogo">STG</span><span>Document<br />Management</span></div>;
}

function Timeline({ selected, onSelect }) {
    return (
        <aside className="recentTimeline" aria-label="Recent documents">
            <div className="timelineRail" />
            {GROUPS.map((group) => {
                const items = recentFiles.filter((file) => file.group === group);
                return <section className="timelineGroup" key={group}>
                    <h2>{group}</h2>
                    {items.map((file) => <button className={`timelineItem${selected === file.id ? ' selected' : ''}`} key={file.id} onClick={() => onSelect(file.id)}>
                        <i className="timelineDot" />
                        <span className="timelineIcon"><FileIcon /></span>
                        <span className="timelineCopy"><strong title={file.name}>{file.name}</strong><small>{file.type} · {file.pages}</small></span>
                        {selected === file.id ? <span className="timelineCheck" aria-label="Selected">✓</span> : <time>{file.date}</time>}
                    </button>)}
                </section>;
            })}
        </aside>
    );
}

function InvoicePaper({ selected, onFieldPointerDown }) {
    const invoice = selected.type === 'Invoice';
    const dueDate = selected.id === 1 ? '2026-10-28' : selected.id === 3 ? '2026-11-02' : '2026-10-28';
    const total = selected.id === 1 ? '$48,250.00' : '$32,710.00';
    return (
        <article className={`invoiceSheet ${invoice ? '' : 'genericDocument'}`} aria-label={`${selected.type} document preview`}>
            <header className="invoiceSheetHeader">
                <div className="invoiceCompanyMark">ML</div>
                <div className="invoiceCompany"><strong>{selected.id === 1 ? 'MERIDIAN LOGISTICS' : selected.type === 'Report' ? 'STG FINANCE' : 'ATLAS PARTNERS'}</strong><small>Freight · Finance · Services</small></div>
                <div className="invoiceStamp"><small>DOCUMENT</small><strong>{selected.type.toUpperCase()}</strong><span>INV-8842</span></div>
            </header>
            <div className="invoiceRule" />
            <div className="invoiceAddresses"><div><small>PREPARED FOR</small><strong>STG Labs Pvt. Ltd.</strong><span>Innovation Park, Bengaluru</span></div><div><small>DOCUMENT DATE</small><strong>2026-09-28</strong><span>Reference: STG-2026-8842</span></div></div>
            <h3>{selected.type === 'Invoice' ? 'Invoice' : selected.type}</h3>
            <p className="invoiceDescription">Logistics and freight services · September 2026</p>
            <div className="invoiceTableHead"><span>DESCRIPTION</span><span>AMOUNT</span></div>
            <div className="invoiceLine"><span>International freight services</span><span>$38,900.00</span></div>
            <div className="invoiceLine"><span>Handling and customs</span><span>$5,780.00</span></div>
            <div className="invoiceLine mutedLine"><span>Service period</span><span>Sep 01 — Sep 28</span></div>
            <div className="invoiceDates">
                <div><small>ISSUED</small><strong>2026-09-28</strong></div>
                <div className="highlightBox dueHighlight" onPointerDown={onFieldPointerDown}><small>DUE DATE</small><strong>{dueDate}</strong></div>
                <div><small>TERMS</small><strong>Net 30</strong></div>
            </div>
            <div className="invoiceTotals">
                <div><span>Subtotal</span><strong>$44,680.00</strong></div>
                <div><span>Tax</span><strong>$3,570.00</strong></div>
                <div className="highlightBox totalHighlight" onPointerDown={onFieldPointerDown}><span>TOTAL DUE</span><strong>{total}</strong></div>
            </div>
            <div className="invoiceFooter"><span>Thank you for your business</span><span>Page 1 of 2</span></div>
        </article>
    );
}

function FieldTable({ fields }) {
    return <div className="revealTable" role="table" aria-label="Extracted invoice fields">
        <div className="revealTableTitle"><span className="tableGlyph">▦</span><strong>Structured fields</strong><small>10 fields</small></div>
        <div className="revealTableHead" role="row"><span>FIELD</span><span>VALUE</span><span>CONF.</span></div>
        {fields.map((field) => <div key={field.k} className={`revealTableRow${field.k === 'due_date' || field.k === 'total_due' ? ' linkedField' : ''}${field.k === 'tax' ? ' reviewField' : ''}`} role="row">
            <code>{field.k}</code><span className="revealValue">{field.v}</span><span className={`recentConfidence${field.c < 95 ? ' caution' : ''}`}>{field.c}%</span>
        </div>)}
    </div>;
}

function JsonPanel({ fields }) {
    return <pre className="revealJson"><span className="jsonPunctuation">{'{'}</span>{fields.map((field, index) => { const value = jsonValue(field); return <span className="revealJsonLine" key={field.k}><span className="jsonKey">  &quot;{field.k}&quot;</span><span className="jsonPunctuation">: </span><span className={typeof value === 'number' ? 'jsonNumber' : 'jsonString'}>{JSON.stringify(value)}</span>{index !== fields.length - 1 && <span className="jsonPunctuation">,</span>}</span>; })}<span className="jsonPunctuation">{'  }'}</span></pre>;
}

function Pipeline() {
    return <div className="recentPipeline" aria-label="Document processing status">
        <div className="pipelineStep"><i className="pipelineIcon uploaded">✓</i><span><strong>Uploaded</strong><small>PDF · 2 pages</small></span></div>
        <b className="pipelineConnector" />
        <div className="pipelineStep"><i className="pipelineIcon classified">▤</i><span><strong>Classified</strong><small>Invoice · 99%</small></span></div>
        <b className="pipelineConnector" />
        <div className="pipelineStep"><i className="pipelineIcon extracted">↳</i><span><strong>Extracted</strong><small>10 fields</small></span></div>
        <b className="pipelineConnector" />
        <div className="pipelineStep"><i className="pipelineIcon verified">!</i><span><strong>Verified</strong><small>2 to review</small></span></div>
    </div>;
}

function downloadJson(fields, filename) {
    const object = Object.fromEntries(fields.map((field) => [field.k, jsonValue(field)]));
    const blob = new Blob([JSON.stringify(object, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = filename.replace(/\.pdf$/i, '.json');
    anchor.click();
    URL.revokeObjectURL(url);
}

function jsonValue(field) {
    return ['subtotal', 'tax', 'total_due', 'revenue', 'net_income', 'liability_cap', 'contract_value'].includes(field.k)
        ? Number(String(field.v).replace(/[$,]/g, ''))
        : field.v;
}

export default function Recents({ go }) {
    const [selectedId, setSelectedId] = useState(1);
    const [view, setView] = useState('table');
    const [split, setSplit] = useState(50);
    const revealRef = useRef(null);
    const cardRef = useRef(null);
    const [full, setFull] = useState(false);
    const stageRef = useRef(null);
    const [fit, setFit] = useState(1);
    // Native full screen on the comparison card (Esc or the same button exits).
    useEffect(() => {
        // the 892x560 comparison canvas is scaled to fill the full-screen stage
        const measure = () => {
            const st = stageRef.current;
            if (st) setFit(Math.max(1, Math.min(st.clientWidth / 892, st.clientHeight / 560)));
        };
        const sync = () => { setFull(document.fullscreenElement === cardRef.current); requestAnimationFrame(measure); };
        document.addEventListener('fullscreenchange', sync);
        window.addEventListener('resize', measure);
        return () => { document.removeEventListener('fullscreenchange', sync); window.removeEventListener('resize', measure); };
    }, []);
    const toggleFull = () => { if (document.fullscreenElement) document.exitFullscreen(); else cardRef.current?.requestFullscreen?.(); };
    const selected = recentFiles.find((file) => file.id === selectedId) || recentFiles[0];
    const sourceDoc = selected;
    const fields = useMemo(() => fieldsFor(sourceDoc), [sourceDoc]);

    const moveSlider = (event) => {
        if (!revealRef.current) return;
        const rect = revealRef.current.getBoundingClientRect();
        setSplit(Math.min(98, Math.max(2, ((event.clientX - rect.left) / rect.width) * 100)));
    };
    const onSliderKeyDown = (event) => {
        if (event.key === 'ArrowLeft') { event.preventDefault(); setSplit((value) => Math.max(2, value - 2)); }
        if (event.key === 'ArrowRight') { event.preventDefault(); setSplit((value) => Math.min(98, value + 2)); }
        if (event.key === 'Home') { event.preventDefault(); setSplit(2); }
        if (event.key === 'End') { event.preventDefault(); setSplit(98); }
    };

    return <main className="recentPage">
        <div className="recentOrbs" aria-hidden="true"><i className="orbTop" /><i className="orbBlueLight" /></div>
        <svg className="recentWaves" viewBox="0 0 1440 150" preserveAspectRatio="none" aria-hidden="true"><path className="tintWave" d="M0 65C220 14 337 121 565 73s367-20 504 18 245 18 371-14v73H0z" /><path className="blueWave" d="M0 98c206-49 376 22 580-4s336-28 502-1 247 29 358 7v50H0z" /></svg>
        <header className="recentHeader">
            <BrandLink go={go}><Brand /></BrandLink>
            <MainTabs active="recents" go={go} className="recentNav" />
            <ProfileMenu go={go} className="recentAvatar" />
        </header>
        <section className="recentTitle"><h1>Recents</h1><p>450 documents extracted · tap one to compare</p></section>

        <div className="recentLayout">
            <Timeline selected={selectedId} onSelect={setSelectedId} />
            <section className={`recentMainCard${full ? ' isFull' : ''}`} ref={cardRef} aria-label="Document reveal comparison">
                <header className="revealCardHeader">
                    <div className="revealDocumentTitle"><h2>{selected.name}</h2><p>Drag the reveal handle to compare the source document with its extracted data.</p></div>
                    <button className="fullToggle" onClick={toggleFull} aria-label={full ? 'Exit full screen' : 'View full screen'} title={full ? 'Exit full screen (Esc)' : 'View full screen'}>
                        {full
                            ? <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M8 3v4a1 1 0 0 1-1 1H3M12 3v4a1 1 0 0 0 1 1h4M8 17v-4a1 1 0 0 0-1-1H3M12 17v-4a1 1 0 0 1 1-1h4" /></svg>
                            : <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 8V4a1 1 0 0 1 1-1h4M17 8V4a1 1 0 0 0-1-1h-4M3 12v4a1 1 0 0 0 1 1h4M17 12v4a1 1 0 0 1-1 1h-4" /></svg>}
                    </button>
                    <div className="revealToggle" role="tablist" aria-label="Preview format">
                        <button className={view === 'table' ? 'active' : ''} role="tab" aria-selected={view === 'table'} onClick={() => setView('table')}>Table</button>
                        <button className={view === 'json' ? 'active' : ''} role="tab" aria-selected={view === 'json'} onClick={() => setView('json')}>{'{ }'} JSON</button>
                    </div>
                </header>
                <div className="revealStage" ref={stageRef}>
                    <div className="revealCanvas" ref={revealRef} style={full ? { transform: `scale(${fit})` } : undefined}>
                    <div className="revealLabel beforeLabel">BEFORE <span>Original PDF</span></div>
                    <div className="revealLabel afterLabel">AFTER <span>Extracted data</span></div>
                    <InvoicePaper selected={selected} />
                    <svg className="connectionLines" viewBox="0 0 892 560" preserveAspectRatio="none" aria-hidden="true">
                        <path d="M 394 222 C 428 222, 442 248, 487 256" />
                        <path d="M 394 429 C 430 429, 442 496, 487 509" />
                    </svg>
                    <div className={`tableReveal${view === 'json' ? ' isJson' : ''}`} style={{ '--split': `${split}%` }}>
                        <div className="tableRevealInner">{view === 'table' ? <FieldTable fields={fields} /> : <JsonPanel fields={fields} />}</div>
                    </div>
                    <div className="revealDivider" style={{ left: `${split}%` }} aria-hidden="true"><span className="dividerLine" /><span className="dividerHandle">‹ <i>›</i></span></div>
                    <input className="revealRange" type="range" min="2" max="98" value={split} onChange={(event) => setSplit(Number(event.target.value))} onKeyDown={onSliderKeyDown} aria-label="Reveal extracted fields" aria-valuetext={`${Math.round(split)} percent reveal position`} />
                    </div>
                </div>
                <Pipeline />
                <div className="revealActions"><button className="downloadButton" onClick={() => downloadJson(fields, selected.name)}><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 2.5v9m0 0 3.5-3.5M10 11.5 6.5 8M3 13.5v3h14v-3" /></svg>Download JSON</button><button className="workspaceButton" onClick={() => go('workspace')}>Open in workspace <span>→</span></button></div>
            </section>
        </div>
    </main>;
}
