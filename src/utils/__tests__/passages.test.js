import { quotablePassagesOf } from '../passages';

// UX 2B-1 rules 1 and 2. The backend used to invent passages when its parse
// failed, and the UI rendered them in quotation marks under "Notable Passages",
// so a scanned PDF produced quotes attributed to the user's own source that
// appear nowhere in it. The backend fix stops new ones; this filter stops the
// ones already saved in Firestore, which nothing migrates.

const real = { text: 'a real quote from the paper', page: '12' };
const fabricated = { text: 'Notable passage from the source', page: 'N/A' };
const doiPlaceholder = { text: 'Full text not available via DOI lookup', page: 'N/A' };

describe('quotablePassagesOf', () => {
  it('keeps real passages', () => {
    expect(quotablePassagesOf({ notable_passages: [real] })).toEqual([real]);
  });

  it('drops the fabricated passages saved by the old backend', () => {
    expect(quotablePassagesOf({ notable_passages: [fabricated] })).toEqual([]);
    expect(quotablePassagesOf({ notable_passages: [doiPlaceholder] })).toEqual([]);
  });

  it('keeps the real ones and drops the fabricated ones in the same entry', () => {
    expect(quotablePassagesOf({ notable_passages: [real, fabricated] })).toEqual([real]);
  });

  it('never returns a passage that would render as "p. N/A"', () => {
    const mixed = [real, fabricated, doiPlaceholder, { text: 'x', page: 'N/A' }];
    quotablePassagesOf({ notable_passages: mixed }).forEach((passage) => {
      expect(passage.page).not.toBe('N/A');
    });
  });

  it('keeps a passage with no page at all', () => {
    // Legitimate key_quotes entries have no page field; only an explicit
    // "N/A" is the fabrication marker.
    const noPage = { text: 'a quote with no page recorded' };
    expect(quotablePassagesOf({ key_quotes: [noPage] })).toEqual([noPage]);
  });

  it('falls back to key_quotes only when notable_passages is empty', () => {
    const quote = { text: 'from key_quotes', page: '3' };
    expect(quotablePassagesOf({ notable_passages: [], key_quotes: [quote] })).toEqual([quote]);
    expect(quotablePassagesOf({ notable_passages: [real], key_quotes: [quote] })).toEqual([real]);
  });

  it('handles a missing or empty entry without throwing', () => {
    expect(quotablePassagesOf(undefined)).toEqual([]);
    expect(quotablePassagesOf(null)).toEqual([]);
    expect(quotablePassagesOf({})).toEqual([]);
    expect(quotablePassagesOf({ notable_passages: null })).toEqual([]);
  });

  it('skips null entries in the list rather than throwing', () => {
    expect(quotablePassagesOf({ notable_passages: [null, real, undefined] })).toEqual([real]);
  });
});
