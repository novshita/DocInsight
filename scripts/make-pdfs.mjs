// Regenerates public/pdfs/* from the mock data, using headless Chrome to print HTML to PDF.
// Usage: node scripts/make-pdfs.mjs [scratch-dir]
import { execFileSync } from 'node:child_process';
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { DOCS, paperFor } from '../src/data.js';

const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const work = resolve(process.argv[2] || tmpdir(), 'docinsight-pdf');
const out = resolve(import.meta.dirname, '../public/pdfs');
mkdirSync(work, { recursive: true });
mkdirSync(out, { recursive: true });

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const css = `
@page{size:Letter;margin:0}
*{box-sizing:border-box}body{margin:0;padding:56px 60px;font:13px/1.5 -apple-system,'Helvetica Neue',Arial,sans-serif;color:#0f1c36}
header{display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:28px}
.issuer{font-size:20px;font-weight:700;color:#0c2752}.sub{color:#6a7690;font-size:12px;margin-top:2px}
.kind{text-align:right;color:#6a7690;font-size:11px;letter-spacing:.12em}.num{font-size:24px;font-weight:700;color:#0f1c36;letter-spacing:0}
.meta{border:1px solid #e3e8f0;border-radius:10px;padding:14px 18px;margin-bottom:26px}.meta div{display:flex;gap:14px;padding:3px 0}.meta span{width:130px;color:#6a7690}.meta b{font-weight:600}
table{width:100%;border-collapse:collapse;margin-bottom:14px}th{text-align:left;background:#eef2f9;color:#38465f;font-size:10.5px;letter-spacing:.08em;padding:8px 10px}th:last-child,td:last-child{text-align:right}
td{padding:9px 10px;border-bottom:1px solid #eef1f6}
.totals{margin-left:auto;width:300px}.totals div{display:flex;justify-content:space-between;padding:7px 10px;border-bottom:1px solid #eef1f6}
.totals .strong{background:#e6eefa;color:#183d79;font-weight:700;font-size:15px;border:0}
h3{font-size:14px;margin:18px 0 4px;color:#0c2752}p{margin:0 0 8px;color:#38465f}
footer{position:fixed;bottom:36px;left:60px;right:60px;display:flex;justify-content:space-between;color:#98a2b8;font-size:10.5px}`;

for (const doc of DOCS.filter((d) => d.pdf)) {
  const p = paperFor(doc);
  const body = `<header><div><div class="issuer">${esc(p.issuer)}</div><div class="sub">Fictional document for the DocInsight prototype</div></div>
<div class="kind">${esc(p.kind)}<div class="num">${esc(p.number)}</div></div></header>
<div class="meta">${p.meta.map(([l, v]) => `<div><span>${esc(l)}</span><b>${esc(v)}</b></div>`).join('')}</div>
${p.lines ? `<table><tr><th>DESCRIPTION</th><th>AMOUNT (USD)</th></tr>${p.lines.map(([l, v]) => `<tr><td>${esc(l)}</td><td>${esc(v)}</td></tr>`).join('')}</table>` : ''}
${p.clauses ? p.clauses.map(([h, t]) => `<h3>${esc(h)}</h3><p>${esc(t)}</p>`).join('') : ''}
<div class="totals">${(p.totals || []).map(([l, v, s]) => `<div class="${s ? 'strong' : ''}"><span>${esc(l)}</span><span>${esc(v)}</span></div>`).join('')}</div>
<footer><span>${esc(doc.name)}</span><span>Page 1 of 1</span></footer>`;
  const html = join(work, doc.name.replace(/\.pdf$/, '.html'));
  writeFileSync(html, `<!doctype html><meta charset="utf-8"><title>${esc(doc.name)}</title><style>${css}</style>${body}`);
  execFileSync(CHROME, ['--headless=new', '--disable-gpu', '--no-pdf-header-footer', `--print-to-pdf=${join(out, doc.name)}`, pathToFileURL(html).href], { stdio: 'ignore' });
  console.log('wrote', doc.name);
}
rmSync(work, { recursive: true, force: true });
