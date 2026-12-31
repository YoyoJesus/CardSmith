import { render } from "svelte/server";
import { expect, it } from "vitest";
import { handle } from "./hooks.server";
import HomePage from "./routes/+page.svelte";

it("strips the inline event handlers that the CSP blocks", async () => {
  const response = await handle({
    event: {} as Parameters<typeof handle>[0]["event"],
    resolve: async (_event, options) =>
      new Response(
        await options?.transformPageChunk?.({
          html: render(HomePage).body,
          done: true,
        }),
      ),
  });
  const html = await response.text();
  expect(html).toContain('src="/sample-business-card.png"');
  expect(html).not.toMatch(/<[^>]+\son\w+=/);
});
