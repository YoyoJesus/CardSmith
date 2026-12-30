import { describe, expect, it } from "vitest";
import { defaultData, type BusinessCardData } from "./types";
import { generateTypstCode } from "./typst-generator";

function card(overrides: Partial<BusinessCardData> = {}): BusinessCardData {
  return { ...defaultData, ...overrides };
}

describe("social profile input", () => {
  it("turns a pasted LinkedIn profile URL into the plain username link", () => {
    const output = generateTypstCode(
      card({
        linkedin: "https://www.linkedin.com/in/jane-example",
        layout: "classic",
      }),
    );
    expect(output).toContain(
      'link("https://linkedin.com/in/jane-example", "linkedin.com/in/jane-example")',
    );
    expect(output).not.toContain("linkedin.com/in/https://");
  });

  it("drops a leading @ from GitHub and X handles", () => {
    const output = generateTypstCode(
      card({
        github: "@jane-example",
        twitter: "@jane_example",
        layout: "classic",
      }),
    );
    expect(output).toContain(
      'link("https://github.com/jane-example", "github.com/jane-example")',
    );
    expect(output).toContain(
      'link("https://x.com/jane_example", "x.com/jane_example")',
    );
    expect(output).not.toContain("github.com/@");
    expect(output).not.toContain("x.com/@");
  });

  it("accepts LinkedIn, GitHub, and X profile URLs with or without a scheme", () => {
    const output = generateTypstCode(
      card({
        linkedin: "linkedin.com/in/jane-example",
        github: "https://github.com/jane-example",
        twitter: "https://twitter.com/jane_example",
        layout: "classic",
      }),
    );
    expect(output).toContain(
      'link("https://linkedin.com/in/jane-example", "linkedin.com/in/jane-example")',
    );
    expect(output).toContain(
      'link("https://github.com/jane-example", "github.com/jane-example")',
    );
    expect(output).toContain(
      'link("https://x.com/jane_example", "x.com/jane_example")',
    );
  });

  it("leaves a plain username unchanged", () => {
    const output = generateTypstCode(
      card({
        linkedin: "jane-example",
        github: "jane-example",
        twitter: "jane_example",
        layout: "classic",
      }),
    );
    expect(output).toContain(
      'link("https://linkedin.com/in/jane-example", "linkedin.com/in/jane-example")',
    );
    expect(output).toContain(
      'link("https://github.com/jane-example", "github.com/jane-example")',
    );
    expect(output).toContain(
      'link("https://x.com/jane_example", "x.com/jane_example")',
    );
  });
});
type SocialField = "linkedin" | "github" | "twitter";

const socialBases: Record<SocialField, string> = {
  linkedin: "linkedin.com/in/",
  github: "github.com/",
  twitter: "x.com/",
};

function socialOutput(field: SocialField, value: string): string {
  return generateTypstCode(card({ [field]: value, layout: "classic" }));
}

function socialLinks(output: string): string[] {
  return output.split("\n").filter((line) => line.includes("link("));
}

function socialLink(field: SocialField, value: string): string {
  const link = socialBases[field] + value;
  return `link(${JSON.stringify("https://" + link)}, ${JSON.stringify(link)})`;
}

describe("social profile review cases", () => {
  it.each<[SocialField, string, string]>([
    [
      "linkedin",
      "https://www.linkedin.com/in/jane-example?utm_source=share",
      "jane-example",
    ],
    ["twitter", "https://x.com/jane_example?s=21", "jane_example"],
    ["linkedin", "linkedin.com/in/jane-example#about", "jane-example"],
    ["github", "https://github.com/jane-example/?tab=repos", "jane-example"],
    ["twitter", "https://twitter.com/@jane_example#top?s=21", "jane_example"],
  ])(
    "drops query strings and fragments from %s URL %s",
    (field, input, expected) => {
      expect(socialLinks(socialOutput(field, input))).toEqual([
        expect.stringContaining(socialLink(field, expected)),
      ]);
      expect(socialOutput(field, input)).toBe(socialOutput(field, expected));
    },
  );

  it.each<[SocialField, string, string]>([
    ["linkedin", "https://uk.linkedin.com/in/jane-example", "jane-example"],
    ["twitter", "https://mobile.twitter.com/jane_example", "jane_example"],
    [
      "linkedin",
      "HTTPS://UK.LinkedIn.com/in/jane-example?utm_source=share",
      "jane-example",
    ],
    ["twitter", "mobile.x.com/jane_example#top", "jane_example"],
    ["github", "https://a.b.github.com/jane-example", "jane-example"],
  ])("recognizes site subdomains for %s URL %s", (field, input, expected) => {
    expect(socialOutput(field, input)).toBe(socialOutput(field, expected));
  });

  it.each<[SocialField, string, string]>([
    [
      "linkedin",
      "https://evil-linkedin.com/in/jane-example?utm_source=share",
      "evil-linkedin.com/in/jane-example?utm_source=share",
    ],
    [
      "linkedin",
      "https://linkedin.com.evil.com/in/jane-example#about",
      "linkedin.com.evil.com/in/jane-example#about",
    ],
    [
      "twitter",
      "https://mobile.twitter.com.evil.com/jane_example",
      "mobile.twitter.com.evil.com/jane_example",
    ],
    ["twitter", "https://notx.com/jane_example", "notx.com/jane_example"],
    [
      "github",
      "https://evil.com\\.github.com/jane-example",
      "evil.com\\.github.com/jane-example",
    ],
    [
      "github",
      "https://evil.com@.github.com/jane-example",
      "evil.com@.github.com/jane-example",
    ],
  ])(
    "does not treat lookalike %s host in %s as the site",
    (field, input, rest) => {
      expect(socialOutput(field, input)).toBe(socialOutput(field, rest));
    },
  );

  it("keeps unusual characters escaped and on the intended site", () => {
    const cases: [string, string][] = [
      ["javascript:alert(1)", "javascript:alert(1)"],
      ['https://www.linkedin.com/in/jane"example', 'jane\\"example'],
      ["https://www.linkedin.com/in/jane\\example", "jane\\\\example"],
      ["https://www.linkedin.com/in/jane\nexample", "jane\\nexample"],
    ];
    for (const [input, expected] of cases) {
      const escaped = socialBases.linkedin + expected;
      expect(socialLinks(socialOutput("linkedin", input))).toEqual([
        `    #text(7pt, fill: text-color, link("https://${escaped}", "${escaped}"))`,
      ]);
    }
  });

  it.each<[SocialField, string]>([
    ["twitter", "@"],
    ["github", "https://github.com"],
    ["github", "https://github.com/"],
    ["github", "https://github.com?tab=repos"],
    ["linkedin", "https://uk.linkedin.com/in/"],
    ["linkedin", "@"],
  ])("omits an empty %s profile for %s", (field, input) => {
    const output = generateTypstCode(
      card({ [field]: input, location: "Springfield", layout: "classic" }),
    );
    expect(output).toBe(
      generateTypstCode(card({ location: "Springfield", layout: "classic" })),
    );
  });
});
