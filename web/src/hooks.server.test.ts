import { render } from "svelte/server";
import { expect, it } from "vitest";
import HomePage from "./routes/+page.svelte";

it("does not prerender inline image event handlers", () => {
  const { body } = render(HomePage);
  expect(body).toContain('src="/sample-business-card.png"');
  expect(body).not.toMatch(/<img\b[^>]*\son(?:load|error)=/i);
});
