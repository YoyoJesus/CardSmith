import { readFileSync } from "node:fs";
import { render } from "svelte/server";
import { expect, it } from "vitest";
import PrintingGuide from "./+page.svelte";

it("prerenders printing instructions and links back to the editor", () => {
  const { head, body } = render(PrintingGuide);
  const url = "https://card.toolsmith.online/print-business-cards-at-home";
  const sitemap = readFileSync(
    new URL("../../../static/sitemap.xml", import.meta.url),
    "utf8",
  );

  expect(head).toContain(`rel="canonical" href="${url}"`);
  expect(sitemap).toContain(`<loc>${url}</loc>`);
  expect(body).toContain("Print a proof at 100%");
  expect(body).toContain("Measure the proof before trimming");
  expect(body).toContain('href="/"');
});
