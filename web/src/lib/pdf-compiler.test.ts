import { _resolveAssets } from "@myriaddreamin/typst.ts/dist/esm/options.init.mjs";
import { beforeEach, describe, expect, it, vi } from "vitest";

const typstMock = vi.hoisted(() => ({
  compilerOptions: undefined as undefined | { getModule: () => Response },
  rendererOptions: undefined as undefined | { getModule: () => Response },
  svg: vi.fn(),
  getCompiler: vi.fn(),
  getRenderer: vi.fn(),
  setFonts: vi.fn(),
  setCompilerInitOptions: vi.fn(),
  setRendererInitOptions: vi.fn(),
}));

vi.mock("@myriaddreamin/typst.ts", () => ({
  loadFonts: vi.fn(),
  initOptions: { _resolveAssets },
  createTypstFontBuilder: () => ({
    init: async () => {},
    // Covers printable ASCII only.
    getFontInfo: async () => ({ info: [{ coverage: [32, 95] }] }),
    addFontData: async () => {},
    build: async (cb: (fonts: object) => Promise<void>) => cb({}),
  }),
  $typst: {
    svg: typstMock.svg,
    getCompiler: typstMock.getCompiler,
    getRenderer: typstMock.getRenderer,
    setCompilerInitOptions: typstMock.setCompilerInitOptions,
    setRendererInitOptions: typstMock.setRendererInitOptions,
  },
}));

it("hosts every font typst.ts loads by default", async () => {
  const { fontAssets } = await import("./pdf-compiler");
  const hosted = Object.keys(import.meta.glob("/static/fonts/*.{otf,ttf}")).map(
    (path) => path.replace("/static", ""),
  );
  expect(_resolveAssets(fontAssets).sort()).toEqual(hosted.sort());
});

describe("initCompiler", () => {
  beforeEach(() => {
    vi.resetModules();
    vi.restoreAllMocks();
    typstMock.compilerOptions = undefined;
    typstMock.rendererOptions = undefined;
    typstMock.setCompilerInitOptions.mockImplementation((options) => {
      typstMock.compilerOptions = options;
    });
    typstMock.setRendererInitOptions.mockImplementation((options) => {
      typstMock.rendererOptions = options;
    });
    typstMock.getCompiler.mockImplementation(async () => ({
      setFonts: typstMock.setFonts,
    }));
    typstMock.svg.mockImplementation(async () => "<svg />");
  });

  it("reports a clear HTTP error when a WASM response is not successful", async () => {
    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockImplementation(
          async () =>
            new Response(null, { status: 404, statusText: "Not Found" }),
        ),
    );
    const { initCompiler } = await import("./pdf-compiler");

    await expect(initCompiler()).rejects.toThrow(
      "Failed to load /typst_ts_web_compiler_bg.wasm: HTTP 404 Not Found",
    );
  });

  it("checks renderer WASM responses before parsing them", async () => {
    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockImplementation(async (path: string) =>
          path.includes("renderer")
            ? new Response(null, { status: 503, statusText: "Unavailable" })
            : new Response(new ArrayBuffer(1)),
        ),
    );
    const { initCompiler } = await import("./pdf-compiler");

    await expect(initCompiler()).rejects.toThrow(
      "Failed to load /typst_ts_renderer_bg.wasm: HTTP 503 Unavailable",
    );
  });

  it("retries initialization after a transient failure", async () => {
    const fetchMock = vi
      .fn()
      .mockRejectedValueOnce(new TypeError("network down"))
      .mockImplementation(() =>
        Promise.resolve(new Response(new ArrayBuffer(1))),
      );
    vi.stubGlobal("fetch", fetchMock);
    const { initCompiler } = await import("./pdf-compiler");

    await expect(initCompiler()).rejects.toThrow("network down");
    // A failed download must not reach typst.ts, which would cache the rejected init and break the retry.
    expect(typstMock.getCompiler).not.toHaveBeenCalled();
    await expect(initCompiler()).resolves.toBeUndefined();
    expect(typstMock.compilerOptions?.getModule()).toBeInstanceOf(Response);
    expect(typstMock.rendererOptions?.getModule()).toBeInstanceOf(Response);
  });

  it("fetches fallback fonts only for characters the card fonts lack", async () => {
    const fetchMock = vi.fn(
      async (_path: string) => new Response(new ArrayBuffer(1)),
    );
    vi.stubGlobal("fetch", fetchMock);
    const { compileToSvg, cardFonts, fontAssets } =
      await import("./pdf-compiler");
    const fontRequests = () =>
      fetchMock.mock.calls
        .map(([path]) => path)
        .filter((path) => path.startsWith("/fonts/"));

    await compileToSvg("#text(8pt)\n");
    expect(fontRequests()).toEqual(cardFonts);
    expect(typstMock.setFonts).not.toHaveBeenCalled();

    fetchMock.mockRejectedValueOnce(new TypeError("network down"));
    await expect(compileToSvg("工")).rejects.toThrow("network down");

    fetchMock.mockClear();
    await compileToSvg("工");
    await compileToSvg("程");
    expect(fontRequests()).toEqual(_resolveAssets(fontAssets));
    expect(typstMock.setFonts).toHaveBeenCalledTimes(1);
  });
});
