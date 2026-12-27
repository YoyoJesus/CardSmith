// Typst describes a font's coverage as run lengths from U+0000 that alternate between missing and present characters.
function covers(coverage: number[], codepoint: number): boolean {
  let end = 0;
  for (let i = 0; i < coverage.length; i++) {
    end += coverage[i];
    if (codepoint < end) return i % 2 === 1;
  }
  return false;
}

// Newlines are layout in Typst source, never glyphs.
export function coversText(coverage: number[], text: string): boolean {
  return [...new Set(text)].every(
    (char) => char === "\n" || covers(coverage, char.codePointAt(0)!),
  );
}
