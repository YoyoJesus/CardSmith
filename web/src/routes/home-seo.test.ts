import { readFileSync } from "node:fs";
import { render } from "svelte/server";
import { describe, expect, it } from "vitest";
import HomePage from "./+page.svelte";

const canonical = "https://card.toolsmith.online/";

describe("home page search metadata", () => {
  it("renders the canonical and matching social previews on the server", () => {
    const { head } = render(HomePage);
    const image = `${canonical}cardsmith-social.png`;
    expect(head).toContain(`rel="canonical" href="${canonical}"`);
    expect(head).toContain(`property="og:url" content="${canonical}"`);
    expect(head).toContain(`property="og:image" content="${image}"`);
    expect(head).toContain(`name="twitter:image" content="${image}"`);

    const png = readFileSync(
      new URL("../../static/cardsmith-social.png", import.meta.url),
    );
    expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([1200, 630]);
  });

  it("describes a free web app without review or rating data", () => {
    const { head } = render(HomePage);
    const json =
      head.match(
        /<script type="application\/ld\+json">([^<]*)<\/script>/,
      )?.[1] ?? "";
    expect(JSON.parse(json)).toMatchObject({
      "@type": "WebApplication",
      url: canonical,
      offers: { price: 0 },
    });
    expect(json).not.toMatch(/"(?:aggregateRating|review)"\s*:/);
  });

  it("renders one descriptive heading, the guide, and the Toolsmith link", () => {
    const { body } = render(HomePage);
    expect(body.match(/<h1\b[^>]*>[^<]+<\/h1>/g)).toEqual([
      expect.stringContaining(">Free business card maker</h1>"),
    ]);
    expect(body).toContain('id="how-it-works"');
    expect(body).toContain("without added bleed or crop marks");
    expect(body).toContain('href="https://www.toolsmith.online/"');
    expect(body).toContain('href="/print-business-cards-at-home"');
  });

  it("renders the Info panel with its shared tab as the accessible label", () => {
    const { body } = render(HomePage);
    expect(body).toMatch(
      /<button[^>]*role="tab"[^>]*id="editor-panel-info"[^>]*aria-selected="true"[^>]*aria-controls="editor-panel"/,
    );
    expect(body).toContain(
      'id="editor-panel" role="tabpanel" aria-labelledby="editor-panel-info"',
    );
  });

  it("allows crawling and lists the canonical URL in the advertised sitemap", () => {
    const robots = readFileSync(
      new URL("../../static/robots.txt", import.meta.url),
      "utf8",
    );
    const sitemap = readFileSync(
      new URL("../../static/sitemap.xml", import.meta.url),
      "utf8",
    );
    expect(robots).toMatch(/Allow: \//);
    expect(robots).toContain(`Sitemap: ${canonical}sitemap.xml`);
    expect(sitemap).toContain(`<loc>${canonical}</loc>`);
  });
});
