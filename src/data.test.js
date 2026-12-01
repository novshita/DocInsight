import { describe, expect, it } from 'vitest';
import { DOCS, answer, fieldsFor, num } from './data.js';

const byType = (t) => DOCS.filter((d) => d.type === t && !d.processing);
const fields = (d) => Object.fromEntries(fieldsFor(d).map((f) => [f.k, f.v]));
const field = (d, k) => fields(d)[k];

// The extracted totals must add up, or the whole demo shows wrong numbers.
describe('fieldsFor money math', () => {
  it('invoice total_due equals subtotal plus tax', () => {
    const f = fields(byType('Invoice')[0]);
    expect(num(f.total_due)).toBe(num(f.subtotal) + num(f.tax));
  });
  it('bank closing_balance equals opening plus credits minus debits', () => {
    const f = fields(byType('Bank statement')[0]);
    expect(num(f.closing_balance)).toBe(num(f.opening_balance) + num(f.total_credits) - num(f.total_debits));
  });
});

// The keyword router must answer about the documents that are actually in the chat.
describe('answer routing', () => {
  it('compares contracts instead of demanding an invoice', () => {
    const cons = byType('Contract').slice(0, 2);
    const a = answer('compare these contracts', cons);
    expect(a.t).not.toMatch(/None of the documents/);
    expect(a.src).toEqual(expect.arrayContaining(cons.map((d) => d.id)));
  });

  it('summarizing an invoice returns the total, not a due date', () => {
    const inv = byType('Invoice')[0];
    const a = answer('summarize this invoice', [inv]);
    expect(a.t).toContain(field(inv, 'total_due'));
  });

  it('finds the invoice due first', () => {
    const invs = byType('Invoice').slice(0, 3);
    const earliest = invs.reduce((m, d) => (field(d, 'due_date') < field(m, 'due_date') ? d : m));
    const a = answer('which invoice is due first?', invs);
    expect(a.t).toContain(field(earliest, 'invoice_number'));
    expect(a.src).toHaveLength(invs.length);
  });

  it('asks for an invoice when none is in the chat', () => {
    const a = answer('what is the total due?', []);
    expect(a.t).toMatch(/invoice/i);
    expect(a.src).toEqual([]);
  });
});
