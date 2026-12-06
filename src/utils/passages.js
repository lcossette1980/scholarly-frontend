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
 * The backend no longer produces either, but **entries saved before that fix
 * still hold them in Firestore and nothing migrates them**, so this filter is
 * what stops those historical rows from going on showing fabricated quotes.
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
