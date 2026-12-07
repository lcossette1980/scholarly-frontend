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
 * Why this filter exists, as a mechanism rather than a status: those fabricated
 * passages are **already in Firestore** on entries saved while the backend was
 * producing them, and **nothing migrates them**. This filter is what keeps those
 * historical rows from rendering as quotations, and it stays load-bearing however
 * the backend behaves.
 *
 * Deliberately NOT a claim about the backend's current state. That claim has
 * flipped twice in eight days: true when first written, false once fe#10 shipped
 * without be#14, true again when be#14 merged (2026-12-06). A comment tracking
 * another repository's state goes stale without anything touching this file, and
 * it had already misled one reader. For the backend's actual behaviour read
 * `extract_notable_passages`; do not trust a sentence here.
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
