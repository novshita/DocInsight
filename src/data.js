const first = [
  ['Meridian-Logistics-Invoice-8842', 'Invoice', '2h ago'], ['Q3-Financial-Report', 'Report', 'Yesterday'],
  ['Atlas-Mutual-NDA', 'NDA', 'Oct 3'], ['Northwind-MSA-2026', 'Contract', 'Oct 2'],
  ['Harbor-Freight-Invoice-7710', 'Invoice', 'Oct 1'], ['Vendor-Onboarding-Policy', 'Report', 'Sep 29'],
  ['Orion-Services-Agreement', 'Contract', 'Sep 27'], ['Beacon-NDA-Mutual', 'NDA', 'Sep 26'],
  ['Cobalt-Invoice-3391', 'Invoice', 'Sep 24'], ['Annual-Audit-Summary', 'Report', 'Sep 22'],
];
const T = ['Invoice', 'Report', 'NDA', 'Contract'];
const N = ['Summit', 'Pioneer', 'Nimbus', 'Vertex', 'Lumen', 'Kestrel', 'Aurora', 'Zenith'];
export const TYPES = T;
export const DOCS = Array.from({ length: 400 }, (_, i) => {
  const f = first[i];
  if (f) return { id: i + 1, name: f[0] + '.pdf', type: f[1], when: f[2] };
  const t = T[i % 4];
  return { id: i + 1, name: `${N[i % 8]}-${t}-${1000 + i}.pdf`, type: t, when: 'Sep ' + (21 - (i % 20)) };
});

export const GROUPS = ['Document', 'Dates and terms', 'Amounts'];
const make = (rows) => rows.map(([k, v, c, g]) => ({ k, v, c, g: GROUPS[g] }));
export function fieldsFor(d) {
  const p = d.name.split('-')[0], num = d.name.match(/\d+/g)?.pop() || '2026';
  if (d.type === 'Invoice') return make([
    ['document_type', 'Invoice', 99, 0], ['vendor', p === 'Meridian' ? 'Meridian Logistics' : p, 98, 0], ['invoice_number', 'INV-' + num, 99, 0],
    ['issue_date', '2026-09-28', 97, 1], ['due_date', '2026-10-28', 96, 1], ['payment_terms', 'Net 30', 94, 1],
    ['currency', 'USD', 99, 2], ['subtotal', '$44,680.00', 95, 2], ['tax', '$3,570.00', 88, 2], ['total_due', '$48,250.00', 98, 2]]);
  if (d.type === 'Report') return make([
    ['document_type', 'Report', 99, 0], ['title', d.name.replace('.pdf', '').replaceAll('-', ' '), 97, 0], ['prepared_by', 'Finance Team', 93, 0],
    ['period_start', '2026-07-01', 98, 1], ['period_end', '2026-09-30', 98, 1], ['published', '2026-10-02', 96, 1],
    ['currency', 'USD', 99, 2], ['revenue', '$1,280,000', 95, 2], ['net_income', '$214,300', 91, 2]]);
  if (d.type === 'NDA') return make([
    ['document_type', 'NDA', 99, 0], ['party_a', p, 97, 0], ['party_b', 'STG Labs', 98, 0],
    ['effective_date', '2026-10-03', 96, 1], ['term', '3 years', 92, 1], ['jurisdiction', 'Karnataka, India', 90, 1],
    ['currency', 'USD', 99, 2], ['liability_cap', '$500,000', 89, 2]]);
  return make([
    ['document_type', 'Contract', 99, 0], ['counterparty', p, 97, 0], ['contract_id', 'C-' + num, 96, 0],
    ['start_date', '2026-10-01', 97, 1], ['end_date', '2027-09-30', 95, 1], ['payment_terms', 'Net 45', 93, 1],
    ['currency', 'USD', 99, 2], ['contract_value', '$320,000', 94, 2]]);
}

export function answer(q) {
  const s = q.toLowerCase();
  const src = 'Source: Meridian-Logistics-Invoice-8842.pdf, page 1';
  if (s.includes('compare') || s.includes('outstanding'))
    return { t: 'Only INV-8842 from Meridian Logistics is outstanding: $48,250.00, due 2026-10-28. The Q3 report and the Atlas NDA carry no payable amounts.', src };
  if (s.includes('total')) return { t: 'The total due on INV-8842 is $48,250.00 (subtotal $44,680.00 plus tax $3,570.00).', src };
  if (s.includes('due') || s.includes('invoice'))
    return { t: 'Invoice INV-8842 from Meridian Logistics is due on 2026-10-28, on Net 30 terms from the issue date of 2026-09-28. The total due is $48,250.00.', src };
  if (s.includes('nda') || s.includes('term') || s.includes('atlas'))
    return { t: 'The Atlas Mutual NDA took effect on 2026-10-03 and runs for 3 years under Karnataka, India jurisdiction.', src: 'Source: Atlas-Mutual-NDA.pdf, page 2' };
  return { t: 'I found a few relevant passages in the selected documents. Try asking about a due date, a total, or the NDA term.' };
}
