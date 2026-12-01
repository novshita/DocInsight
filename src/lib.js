import { fieldsFor, num, REVIEW_BELOW } from './data.js';

// A field with the user's corrections applied. Confirming a field clears its review flag.
export const effFields = (doc, edits) => fieldsFor(doc).map((f) => {
  const e = edits[doc.id + ':' + f.k];
  return e ? { ...f, v: e.v, c: 100, ok: true, edited: e.v !== f.v } : { ...f, flag: f.c < REVIEW_BELOW };
});
export const flagged = (doc, edits) => effFields(doc, edits).filter((f) => f.flag).length;
export const statusOf = (doc, edits) => (doc.processing ? 'Processing' : flagged(doc, edits) ? 'Needs review' : 'Extracted');
export const confOf = (doc, edits) => { const f = effFields(doc, edits); return Math.round(f.reduce((a, x) => a + x.c, 0) / f.length); };

const GROUP_ORDER = ['Today', 'Yesterday', 'This week', 'Earlier'];
export { GROUP_ORDER };
export const viewFilter = (view) => ({
  recents: (d) => d.group !== 'Earlier',
  all: () => true,
  review: (d) => d.status === 'Needs review',
  favorites: (d) => d.star,
  processing: (d) => d.status === 'Processing',
}[view] || ((d) => d.type === view));

const jsonVal = (f) => (/^\$[\d,.]+$/.test(f.v) ? num(f.v) : f.v);
export const docObject = (doc, edits) => Object.fromEntries(effFields(doc, edits).map((f) => [f.k, jsonVal(f)]));

function save(content, type, filename) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([content], { type }));
  a.download = filename;
  a.click();
  URL.revokeObjectURL(a.href);
}
// Prefix a leading =, +, - or @ with ' so spreadsheets treat the cell as text, not a formula.
const cell = (v) => { const s = String(v).replace(/"/g, '""'); return `"${/^[=+\-@]/.test(s) ? "'" + s : s}"`; };
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');

export function exportDocs(docs, edits, fmt) {
  if (!docs.length) return;
  const base = docs.length === 1 ? docs[0].name.replace(/\.pdf$/i, '') : 'docinsight-export';
  if (fmt === 'json') {
    const data = docs.length === 1 ? docObject(docs[0], edits) : Object.fromEntries(docs.map((d) => [d.name, docObject(d, edits)]));
    return save(JSON.stringify(data, null, 2), 'application/json', base + '.json');
  }
  const rows = docs.flatMap((d) => effFields(d, edits).map((f) => [d.name, f.k, f.v, f.c + '%']));
  if (fmt === 'csv') return save([['document', 'field', 'value', 'confidence'], ...rows].map((r) => r.map(cell).join(',')).join('\n'), 'text/csv', base + '.csv');
  const table = `<table><tr><th>document</th><th>field</th><th>value</th><th>confidence</th></tr>${rows.map((r) => `<tr>${r.map((c) => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</table>`;
  return save(`<html><head><meta charset="utf-8"></head><body>${table}</body></html>`, 'application/vnd.ms-excel', base + '.xls');
}
