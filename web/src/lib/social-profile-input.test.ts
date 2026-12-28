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
