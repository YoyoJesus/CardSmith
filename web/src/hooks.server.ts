import type { Handle } from "@sveltejs/kit/hooks";

// Runs only while prerendering. SmithUI's GuideSection spreads its image attributes, so Svelte adds these inline
// handlers, which the Content Security Policy blocks with a console error. Nothing here listens for the events.
export const handle: Handle = ({ event, resolve }) =>
  resolve(event, {
    transformPageChunk: ({ html }) =>
      html.replace(' onload="this.__e=event" onerror="this.__e=event"', ""),
  });
