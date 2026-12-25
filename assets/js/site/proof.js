/* Is it really on the page? Plain code, no AI.
   The Worker in agent/ runs this before it sends an answer, and the homepage runs it
   again before it marks a line. A page is { id, title, url, lines: [text, …] }. */

/* Same length in and out, so a position in the folded text is a position in the real one. */
const fold = (s) =>
  s
    .replace(/[‘’ʼ]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/[–—−]/g, '-')
    .replace(/\s/g, ' ')
    .replace(/[A-Z]/g, (c) => c.toLowerCase());

/* "1,200", "88%", "104.5k", "2025": the unit counts, so 88 is not 88%. */
const numbers = (s) => (fold(s).match(/\d[\d,]*(?:\.\d+)?(?:\s?%|k\b)?/g) || []).map((n) => n.replace(/[,\s]/g, ''));

const quoted = (s) => [...s.matchAll(/[“"]([^”"]{3,})[”"]/g)].map((m) => m[1].replace(/[.,;:?!…]+$/, ''));

/* Where the quote sits: { line, from, to }, or null. */
export function locate(page, quote) {
  const want = fold(quote)
    .replace(/ +/g, ' ')
    .replace(/^[\s"']+|[\s"'.]+$/g, '');
  if (want.length < 8) return null;
  for (const [line, text] of page.lines.entries()) {
    const from = fold(text).indexOf(want);
    if (from >= 0) return { line, from, to: from + want.length };
  }
  return null;
}

/* Returns { ok, spot, numbers } or { ok: false, why }. */
export function check(page, answer, quote) {
  const spot = locate(page, quote);
  if (!spot) return { ok: false, why: 'that line isn’t on the page' };
  const text = page.title + '\n' + page.lines.join('\n');
  const known = new Set(numbers(text));
  const used = [...new Set(numbers(answer))];
  const strange = used.find((n) => !known.has(n));
  if (strange) return { ok: false, why: `${strange} isn’t on the page` };
  const phrase = quoted(answer).find((q) => !fold(text).includes(fold(q)));
  if (phrase) return { ok: false, why: `“${phrase}” isn’t on the page` };
  return { ok: true, spot, numbers: used };
}
