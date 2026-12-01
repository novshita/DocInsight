// All mock data for the DocInsight prototype. Every company, person and amount here is fictional.
export const TYPES = ['Invoice', 'Bank statement', 'Report', 'Contract', 'NDA'];
export const GROUPS = ['Document', 'Dates and terms', 'Amounts'];
export const COMPANY = 'Brightwell Studio Inc.';
export const ADDRESS = '200 Market Street, Austin, TX';
export const REVIEW_BELOW = 92; // fields under this confidence are flagged for a quick check
export const USER = { name: 'Novshita A', email: 'novshita@example.com', initials: 'NA' };

const usd = (n, cents = true) => '$' + n.toLocaleString('en-US', cents ? { minimumFractionDigits: 2, maximumFractionDigits: 2 } : { maximumFractionDigits: 0 });
export const num = (v) => Number(String(v).replace(/[$,]/g, ''));
const pad = (n) => String(n).padStart(2, '0');
const iso = (m, d) => `2026-${pad(m)}-${pad(d)}`;
const addDays = (s, n) => { const d = new Date(s + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const sum = (rows) => rows.reduce((a, r) => a + r[1], 0);

const VENDORS = ['Summit Supply', 'Pioneer Works', 'Nimbus Cloud', 'Vertex Labs', 'Lumen Retail', 'Kestrel Freight', 'Aurora Print', 'Zenith Tools'];
const LOW_KEY = { Invoice: 'tax', 'Bank statement': 'closing_balance', Report: 'net_income', Contract: 'contract_value', NDA: 'liability_cap' };
const PATTERN = ['Invoice', 'Invoice', 'Bank statement', 'Report', 'Contract', 'Invoice', 'NDA', 'Contract', 'Report', 'Invoice'];

export function typeFromName(name) {
  const s = name.toLowerCase();
  if (/nda|non-disclosure|confidential/.test(s)) return 'NDA';
  if (/statement|bank/.test(s)) return 'Bank statement';
  if (/invoice|inv-|bill|receipt/.test(s)) return 'Invoice';
  if (/contract|msa|agreement|services/.test(s)) return 'Contract';
  return 'Report';
}

// Values behind each generated document, so its fields, preview and answers always agree.
function makeP(type, id, vendor) {
  const issue = iso(7 + (id % 3), 1 + ((id * 7) % 26));
  const v = vendor || VENDORS[id % 8];
  if (type === 'Invoice') {
    const sub = 4000 + ((id * 937) % 38000), a = Math.round(sub * 0.8);
    return { vendor: v, number: 'INV-' + (1000 + id), issue, due: addDays(issue, 30), terms: 'Net 30', lines: [['Professional services', a], ['Materials and expenses', sub - a]], tax: Math.round(sub * 0.08) };
  }
  if (type === 'Bank statement') {
    const o = 90000 + id * 137;
    return { holder: COMPANY, account: '**** ' + (1000 + ((id * 13) % 9000)), start: iso(7 + (id % 3), 1), end: iso(7 + (id % 3), 28), opening: o, txns: [['02', 'Customer receipt', 24000 + id * 11], ['07', 'Payroll', -(31000 + id * 5)], ['12', 'Office rent', -12500], ['19', 'Software subscriptions', -(2100 + id * 3)], ['26', 'Customer receipt', 9000 + id * 7]] };
  }
  if (type === 'Report') return { title: v.split(' ')[0] + ' performance summary', preparedBy: 'Finance Team', start: '2026-07-01', end: '2026-09-30', published: iso(10, 1 + (id % 20)), revenue: 400000 + id * 3100, opex: 310000 + id * 2400, net: 70000 + id * 480 };
  if (type === 'Contract') return { title: 'Services Agreement', counterparty: v, id: 'C-2026-' + pad(id % 100), start: issue, end: addDays(issue, 365), terms: 'Net ' + (id % 2 ? 30 : 45), value: 24000 + ((id * 1900) % 280000) };
  return { party: v, effective: issue, term: id % 2 ? '2 years' : '3 years', jurisdiction: id % 3 ? 'Texas, USA' : 'Delaware, USA', cap: 100000 * (1 + (id % 5)) };
}

export function makeDoc({ id, name, type, flag, vendor }) {
  const t = type || typeFromName(name);
  const pages = { Invoice: 1 + (id % 3), 'Bank statement': 2 + (id % 3), Report: 6 + (id % 14), Contract: 8 + (id % 16), NDA: 3 + (id % 4) }[t];
  const low = flag || id % 7 === 3 ? { [LOW_KEY[t]]: 86 + (id % 5) } : {};
  const now = new Date();
  return { id, name, type: t, pages, p: makeP(t, id, vendor), low, group: 'Today', time: now.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }), ts: 0, star: false, pdf: false };
}

// Hand-written documents that also exist as real PDFs in public/pdfs (see scripts/make-pdfs.mjs).
const HAND = [
  { name: 'Meridian-Logistics-Invoice-8842.pdf', type: 'Invoice', pages: 1, group: 'Today', time: '4:20 PM', ts: 10, star: true, pdf: true, low: { tax: 88 },
    p: { vendor: 'Meridian Logistics', number: 'INV-8842', issue: '2026-09-28', due: '2026-10-28', terms: 'Net 30', lines: [['International freight services', 38900], ['Handling and customs', 5780]], tax: 3570 } },
  { name: 'Q3-Financial-Report.pdf', type: 'Report', pages: 1, group: 'Today', time: '1:05 PM', ts: 60, pdf: true,
    p: { title: 'Q3 Financial Report', preparedBy: 'Finance Team', start: '2026-07-01', end: '2026-09-30', published: '2026-10-02', revenue: 1280000, opex: 1010400, net: 214300 } },
  { name: 'Cobalt-Invoice-3391.pdf', type: 'Invoice', pages: 1, group: 'Today', time: '10:42 AM', ts: 150, pdf: true,
    p: { vendor: 'Cobalt Systems', number: 'INV-3391', issue: '2026-10-03', due: '2026-11-02', terms: 'Net 30', lines: [['Software licences', 8400], ['Priority support plan', 1600]], tax: 800 } },
  { name: 'Northwind-MSA-2026.pdf', type: 'Contract', pages: 1, group: 'Yesterday', time: '2:33 PM', ts: 1500, pdf: true, low: { contract_value: 90 },
    p: { title: 'Master Services Agreement', counterparty: 'Northwind Traders', id: 'C-2026-14', start: '2026-10-01', end: '2027-09-30', terms: 'Net 45', value: 320000 } },
  { name: 'Atlas-Mutual-NDA.pdf', type: 'NDA', pages: 1, group: 'Yesterday', time: '11:32 AM', ts: 1600, pdf: true, low: { liability_cap: 89, term: 91 },
    p: { party: 'Atlas Mutual', effective: '2026-10-03', term: '3 years', jurisdiction: 'Texas, USA', cap: 500000 } },
  { name: 'Summit-Bank-Statement-Sep-2026.pdf', type: 'Bank statement', pages: 1, group: 'This week', time: 'Oct 26', ts: 3000, star: true, pdf: true,
    p: { holder: COMPANY, account: '**** 4821', start: '2026-09-01', end: '2026-09-30', opening: 182400, txns: [['02', 'Customer receipt: Lumen Retail', 52000], ['05', 'Payroll', -48000], ['08', 'Office rent', -12500], ['12', 'Customer receipt: Pioneer Co.', 18020], ['15', 'Orion Services', -31200], ['19', 'Software subscriptions', -6300], ['22', 'Utilities', -2100], ['25', 'Customer receipt: Kestrel Ltd', 8000], ['29', 'Tax and fees', -8400]] } },
  { name: 'Tidewater-Freight-Invoice-7710.pdf', type: 'Invoice', pages: 1, group: 'This week', time: 'Oct 25', ts: 3400, pdf: true,
    p: { vendor: 'Tidewater Freight', number: 'INV-7710', issue: '2026-09-14', due: '2026-10-14', terms: 'Net 30', lines: [['Ocean freight', 24300], ['Port handling', 6200]], tax: 2210 } },
  { name: 'Orion-Services-Agreement.pdf', type: 'Contract', pages: 12, group: 'This week', time: 'Oct 24', ts: 4000, processing: true,
    p: { title: 'Services Agreement', counterparty: 'Orion Services', id: 'C-2026-09', start: '2026-09-15', end: '2027-09-14', terms: 'Net 30', value: 96000 } },
];

const fmtDay = (i) => new Date(Date.UTC(2026, 9, 23) - Math.floor(i / 5) * 86400000).toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
export const DOCS = [
  ...HAND.map((d, i) => ({ id: i + 1, star: false, low: {}, ...d })),
  ...Array.from({ length: 172 }, (_, i) => {
    const id = i + 9, type = PATTERN[id % 10], v = VENDORS[id % 8];
    const d = makeDoc({ id, name: `${v.split(' ')[0]}-${type.replace(' ', '-')}-${1000 + id}.pdf`, type });
    return { ...d, group: 'Earlier', time: fmtDay(i), ts: 5000 + i * 90, star: id % 67 === 30, processing: id % 53 === 9 };
  }),
];

// Extracted fields for a document: [{ k, v, g, c, page }]
const cache = new Map();
export function fieldsFor(doc) {
  const hit = cache.get(doc.id);
  if (hit) return hit;
  const p = doc.p;
  let rows;
  if (doc.type === 'Invoice') {
    const sub = sum(p.lines);
    rows = [['document_type', 'Invoice', 0], ['vendor', p.vendor, 0], ['invoice_number', p.number, 0], ['issue_date', p.issue, 1], ['due_date', p.due, 1], ['payment_terms', p.terms, 1],
      ['currency', 'USD', 2], ['subtotal', usd(sub), 2], ['tax', usd(p.tax), 2], ['total_due', usd(sub + p.tax), 2]];
  } else if (doc.type === 'Bank statement') {
    const cr = sum(p.txns.filter((t) => t[2] > 0).map((t) => [0, t[2]])), db = -sum(p.txns.filter((t) => t[2] < 0).map((t) => [0, t[2]]));
    rows = [['document_type', 'Bank statement', 0], ['bank', 'Summit Bank', 0], ['account_holder', p.holder, 0], ['account_number', p.account, 0], ['period_start', p.start, 1], ['period_end', p.end, 1],
      ['currency', 'USD', 2], ['opening_balance', usd(p.opening), 2], ['total_credits', usd(cr), 2], ['total_debits', usd(db), 2], ['closing_balance', usd(p.opening + cr - db), 2]];
  } else if (doc.type === 'Report') {
    rows = [['document_type', 'Report', 0], ['title', p.title, 0], ['prepared_by', p.preparedBy, 0], ['period_start', p.start, 1], ['period_end', p.end, 1], ['published', p.published, 1],
      ['currency', 'USD', 2], ['revenue', usd(p.revenue, false), 2], ['operating_expenses', usd(p.opex, false), 2], ['net_income', usd(p.net, false), 2]];
  } else if (doc.type === 'Contract') {
    rows = [['document_type', 'Contract', 0], ['counterparty', p.counterparty, 0], ['contract_id', p.id, 0], ['start_date', p.start, 1], ['end_date', p.end, 1], ['payment_terms', p.terms, 1],
      ['currency', 'USD', 2], ['contract_value', usd(p.value, false), 2]];
  } else {
    rows = [['document_type', 'NDA', 0], ['party_a', p.party, 0], ['party_b', COMPANY, 0], ['effective_date', p.effective, 1], ['term', p.term, 1], ['jurisdiction', p.jurisdiction, 1],
      ['currency', 'USD', 2], ['liability_cap', usd(p.cap, false), 2]];
  }
  const out = rows.map(([k, v, g], i) => ({ k, v, g: GROUPS[g], c: k === 'document_type' || k === 'currency' ? 99 : doc.low?.[k] ?? 94 + ((doc.id + i * 3) % 6), page: k === 'liability_cap' || k === 'jurisdiction' ? 2 : 1 }));
  cache.set(doc.id, out);
  return out;
}

// A structured description of the document's page, used by the in-app preview and by scripts/make-pdfs.mjs.
export function paperFor(doc) {
  const p = doc.p, f = Object.fromEntries(fieldsFor(doc).map((x) => [x.k, x.v]));
  if (doc.type === 'Invoice') return { kind: 'INVOICE', issuer: p.vendor, number: p.number, meta: [['Billed to', `${COMPANY}, ${ADDRESS}`], ['Issued', p.issue], ['Due', `${p.due} (${p.terms})`]],
    lines: p.lines.map(([l, n]) => [l, usd(n)]), totals: [['Subtotal', f.subtotal], ['Tax', f.tax], ['TOTAL DUE', f.total_due, true]] };
  if (doc.type === 'Bank statement') return { kind: 'STATEMENT', issuer: 'Summit Bank', number: p.account, meta: [['Account holder', p.holder], ['Period', `${p.start} to ${p.end}`], ['Opening balance', f.opening_balance]],
    lines: p.txns.map(([d, l, n]) => [`Sep ${d}   ${l}`, (n < 0 ? '-' : '') + usd(Math.abs(n))]), totals: [['Total credits', f.total_credits], ['Total debits', f.total_debits], ['CLOSING BALANCE', f.closing_balance, true]] };
  if (doc.type === 'Report') return { kind: 'REPORT', issuer: COMPANY, number: p.title, meta: [['Prepared by', p.preparedBy], ['Period', `${p.start} to ${p.end}`], ['Published', p.published]],
    lines: [['Revenue', f.revenue], ['Operating expenses', f.operating_expenses], ['Operating income', usd(p.revenue - p.opex, false)]], totals: [['NET INCOME', f.net_income, true]] };
  if (doc.type === 'Contract') return { kind: 'AGREEMENT', issuer: p.counterparty, number: p.id, meta: [['Between', `${COMPANY} and ${p.counterparty}`], ['Term', `${p.start} to ${p.end}`], ['Payment terms', p.terms]],
    clauses: [['1. Services', 'The Provider will deliver the services described in each statement of work.'], ['2. Fees', `The total contract value is ${f.contract_value}, invoiced on ${p.terms} terms.`], ['3. Termination', 'Either party may end this agreement with 30 days written notice.']], totals: [['CONTRACT VALUE', f.contract_value, true]] };
  return { kind: 'MUTUAL NDA', issuer: p.party, number: 'Effective ' + p.effective, meta: [['Between', `${p.party} and ${COMPANY}`], ['Effective', p.effective], ['Term', p.term]],
    clauses: [['1. Confidentiality', 'Each party will protect the other party’s confidential information with reasonable care.'], ['2. Liability cap', `Each party’s liability under this agreement is capped at ${f.liability_cap}.`], ['3. Governing law', `This agreement is governed by the laws of ${p.jurisdiction}.`]] };
}

// A small rule-based stand-in for the AI: answers from the fields of the documents in the chat.
export function answer(q, docs, fieldsOf = fieldsFor) {
  const s = q.toLowerCase(), has = (...w) => w.some((x) => s.includes(x));
  const get = (d, k) => fieldsOf(d).find((f) => f.k === k)?.v;
  const of = (t) => docs.filter((d) => d.type === t);
  const none = (what, hint) => ({ t: `None of the documents in this chat is ${what}. ${hint}`, src: [] });
  const inv = of('Invoice'), nda = of('NDA'), con = of('Contract'), bank = of('Bank statement'), rep = of('Report');
  // One answer per document type, built on demand, so the router and a general summary can share them.
  const invoiceTotals = () => inv.length === 1
    ? { t: `The total due on ${get(inv[0], 'invoice_number')} is ${get(inv[0], 'total_due')} (subtotal ${get(inv[0], 'subtotal')} plus tax ${get(inv[0], 'tax')}).`, src: [inv[0].id] }
    : { t: `The ${inv.length} invoices add up to ${usd(inv.reduce((a, d) => a + num(get(d, 'total_due')), 0))}:\n` + inv.map((d) => `${get(d, 'vendor')} ${get(d, 'invoice_number')}: ${get(d, 'total_due')}`).join('\n'), src: inv.map((d) => d.id) };
  const invoicesDue = () => {
    const rows = inv.map((d) => ({ d, due: get(d, 'due_date'), total: get(d, 'total_due'), v: get(d, 'vendor'), n: get(d, 'invoice_number') })).sort((a, b) => a.due.localeCompare(b.due));
    const [a, ...rest] = rows;
    return { t: `${a.v} ${a.n} is due ${rest.length ? 'first, ' : ''}on ${a.due} (${a.total}).` + rest.map((r) => `\n${r.v} ${r.n} follows on ${r.due} (${r.total}).`).join(''), src: rows.map((r) => r.d.id) };
  };
  const ndaTerms = () => ({ t: nda.map((d) => `The ${get(d, 'party_a')} NDA took effect on ${get(d, 'effective_date')} and runs for ${get(d, 'term')} under ${get(d, 'jurisdiction')} law. Liability is capped at ${get(d, 'liability_cap')}.`).join('\n'), src: nda.map((d) => d.id) });
  const contractTerms = () => ({ t: con.map((d) => `${get(d, 'counterparty')} (${get(d, 'contract_id')}) runs ${get(d, 'start_date')} to ${get(d, 'end_date')}, is worth ${get(d, 'contract_value')} and is paid on ${get(d, 'payment_terms')} terms.`).join('\n'), src: con.map((d) => d.id) });
  const bankSummary = () => ({ t: bank.map((d) => `${get(d, 'bank')} ${get(d, 'period_start').slice(0, 7)}: opened at ${get(d, 'opening_balance')}, ${get(d, 'total_credits')} came in, ${get(d, 'total_debits')} went out, closed at ${get(d, 'closing_balance')}.`).join('\n'), src: bank.map((d) => d.id) });
  const reportSummary = () => ({ t: rep.map((d) => `${get(d, 'title')}: revenue ${get(d, 'revenue')}, operating expenses ${get(d, 'operating_expenses')}, net income ${get(d, 'net_income')}.`).join('\n'), src: rep.map((d) => d.id) });

  // A question that names a type answers from that type, but only when it is actually in the chat.
  if (inv.length && has('due', 'first', 'earliest', 'deadline')) return invoicesDue();
  if (inv.length && has('total', 'owe', 'outstanding')) return invoiceTotals();
  if (nda.length && has('nda', 'confidential', 'liability', 'jurisdiction')) return ndaTerms();
  if (con.length && has('contract', 'renew', 'agreement', 'msa', 'ends')) return contractTerms();
  if (bank.length && has('spend', 'bank', 'statement', 'balance', 'paid', 'payment', 'cash')) return bankSummary();
  if (rep.length && has('revenue', 'profit', 'income', 'report', 'quarter', 'q3')) return reportSummary();

  // A general "summarize / compare / overview" question answers from whatever is in the chat.
  if (docs.length && has('summar', 'compare', 'overview', 'value', 'amount', 'total', 'all', 'what', 'tell me')) {
    const blocks = [inv.length && invoiceTotals(), bank.length && bankSummary(), con.length && contractTerms(), rep.length && reportSummary(), nda.length && ndaTerms()].filter(Boolean);
    if (blocks.length) return { t: blocks.map((b) => b.t).join('\n'), src: [...new Set(blocks.flatMap((b) => b.src))] };
  }

  // The question wanted a type that is not in the chat.
  if (has('due', 'total', 'owe', 'outstanding', 'invoice')) return none('an invoice', 'Tick an invoice in the list to add it.');
  if (has('nda', 'confidential', 'liability')) return none('an NDA', 'Tick an NDA in the list to add it.');
  if (has('contract', 'renew', 'agreement', 'msa')) return none('a contract', 'Tick a contract in the list to add it.');
  if (has('spend', 'bank', 'statement', 'balance')) return none('a bank statement', 'Tick a statement in the list to add it.');
  if (has('revenue', 'profit', 'income', 'report')) return none('a report', 'Tick a report in the list to add it.');
  return { t: 'I can answer from the documents in this chat. Try asking about a due date, a total, an NDA term, a contract end date or a month of spending.', src: [] };
}

export const SEED_CHAT = [
  { r: 'me', t: 'Which invoice is due first, and did I pay either in September?' },
  { r: 'ai', t: 'Tidewater Freight INV-7710 is due first, on 2026-10-14 ($32,710.00). Meridian Logistics INV-8842 ($48,250.00) follows on 2026-10-28.\nYour Summit Bank statement shows no payment to either vendor in September.', src: [7, 1, 6] },
];
