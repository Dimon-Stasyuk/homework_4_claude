const HIDDEN = /<!--[\s\S]*?-->|<(script|style)\b[\s\S]*?<\/\1\s*>/gi;
const PARAGRAPH_BREAK =
  /\n[^\S\n]*\n|<\/?(?:p|div|h[1-6]|ul|ol|li|blockquote|hr)\b[^>]*>|(?:<br\b[^>]*>\s*){2,}/i;
const LINE_BREAK = /<br\b[^>]*>/i;
const TAG = /<\/?[a-z][^>]*>/gi;
const ENTITY = /&(?:#(\d+)|#x([\da-f]+)|([a-z]+));/gi;

const NAMED_ENTITIES: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: " ",
  ndash: "–",
  mdash: "—",
  hellip: "…",
  lsquo: "‘",
  rsquo: "’",
  ldquo: "“",
  rdquo: "”",
  bull: "•",
};

/**
 * Turns HTML into paragraphs of plain text. A single `<br>` becomes a line
 * break. The result can contain `<`, so it is text and never safe HTML.
 */
export function htmlToParagraphs(html: string): string[] {
  return html
    .replace(/\r\n?/g, "\n")
    .replace(HIDDEN, "")
    .split(PARAGRAPH_BREAK)
    .map((paragraph) =>
      paragraph.split(LINE_BREAK).map(toText).filter(Boolean).join("\n"),
    )
    .filter(Boolean);
}

function toText(html: string) {
  return html
    .replace(TAG, "")
    .replace(ENTITY, decodeEntity)
    .replace(/\s+/g, " ")
    .trim();
}

function decodeEntity(
  entity: string,
  decimal?: string,
  hex?: string,
  name?: string,
) {
  if (name) {
    return NAMED_ENTITIES[name] ?? entity;
  }
  const code = decimal ? parseInt(decimal, 10) : parseInt(hex ?? "", 16);
  return code <= 0x10ffff ? String.fromCodePoint(code) : entity;
}
