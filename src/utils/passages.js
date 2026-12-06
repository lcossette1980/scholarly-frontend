/**
 * Which extracted passages we are willing to render inside quotation marks.
 *
 * UX 2B-1 rules 1 and 2: DraftEngine's core promise is page-numbered quotes from
 * the user's own sources, so showing a quotation the source does not contain is
 * an accuracy red line, not a cosmetic bug.
 *
 * `page: "N/A"` is the fingerprint of the old backend fallbacks. When passage
 * parsing failed — a scanned PDF with no text layer, typically —
 * `extract_notable_passages` returned invented quotes ("Notable passage from the
 * source", "Key insight from the document"), and a DOI lookup with no full text
 * put our own status message ("Full text not available via DOI lookup") where a
 * quotation goes. Both rendered in italics inside quote marks with "p. N/A"
 * underneath.
 *
 * **The backend still produces all three.** This comment previously said it no
 * longer did, which was true-in-intent when written — the backend fix was
 * expected to merge alongside this filter — and became false when only the
 * frontend half landed. The fix is `scholarlyai-backend#14` (`582b0c1`), open
 * and awaiting merge; verified 2026-12-06 that each of the three strings still
 * occurs once on backend `main`. So until be#14 lands this filter stops these
 * passages being **displayed**, not being **written**.
 *
 * Entries saved earlier hold them in Firestore as well and **nothing migrates
 * them**, so even once be#14 merges this filter stays load-bearing for those
 * historical rows.
 *
 * The claim above is dated because it is about another repository's state: that
 * is exactly the kind of statement that rots silently beside code that still
 * works. Re-check it rather than trusting it.
 *
 * Deliberately narrow: a passage is dropped only when its page is explicitly
 * "N/A". A missing `page` is kept, because legitimate `key_quotes` entries have
 * no page field at all.
 */
export function quotablePassagesOf(entry) {
  const passages = entry?.notable_passages?.length
    ? entry.notable_passages
    : (entry?.key_quotes || []);
  return passages.filter((passage) => passage && passage.page !== 'N/A');
}
