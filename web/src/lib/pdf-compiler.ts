import {
  $typst,
  createTypstFontBuilder,
  initOptions,
  loadFonts,
} from "@myriaddreamin/typst.ts";
import type { LoadRemoteAssetsOptions } from "@myriaddreamin/typst.ts/dist/esm/options.init.mjs";
import { downloadBlob } from "./download";
import { coversText } from "./font-coverage";

// typst.ts downloads its default fonts from a CDN unless told where to find them.
export const fontAssets: LoadRemoteAssetsOptions = {
  assets: ["text"],
  assetUrlPrefix: "/fonts/",
};

// The only faces the card layouts select. The rest are fallbacks for characters these lack.
export const cardFonts = [
  "/fonts/LibertinusSerif-Bold.otf",
  "/fonts/LibertinusSerif-Regular.otf",
];

// typst.ts returns this shape but declares it as an empty interface.
type FontInfo = { info: { coverage: number[] }[] };

let initPromise: Promise<void> | null = null;
let initialized = false;
let cardFontCoverage: number[][] = [];
let fallbackFontsPromise: Promise<void> | null = null;

async function fetchAsset(path: string): Promise<Response> {
  const response = await fetch(path);
  if (!response.ok) {
    throw new Error(
      `Failed to load ${path}: HTTP ${response.status}${response.statusText ? ` ${response.statusText}` : ""}`,
    );
  }
  return response;
}

async function fetchFont(path: string): Promise<Uint8Array> {
  return new Uint8Array(await (await fetchAsset(path)).arrayBuffer());
}

export async function initCompiler(): Promise<void> {
  if (initialized) return;
  if (initPromise) return initPromise;

  initPromise = (async () => {
    try {
      // The WASM responses resolve on their headers, so typst.ts compiles them while they download.
      const [compilerWasm, rendererWasm, fonts] = await Promise.all([
        fetchAsset("/typst_ts_web_compiler_bg.wasm"),
        fetchAsset("/typst_ts_renderer_bg.wasm"),
        Promise.all(cardFonts.map(fetchFont)),
      ]);
      $typst.setCompilerInitOptions({
        getModule: () => compilerWasm,
        beforeBuild: [loadFonts(fonts, { assets: false })],
      });
      $typst.setRendererInitOptions({ getModule: () => rendererWasm });
      await Promise.all([$typst.getCompiler(), $typst.getRenderer()]);

      const fontBuilder = createTypstFontBuilder();
      await fontBuilder.init();
      cardFontCoverage = await Promise.all(
        fonts.map(
          async (font) =>
            ((await fontBuilder.getFontInfo(font)) as FontInfo).info[0]
              .coverage,
        ),
      );
      initialized = true;
    } catch (err) {
      initPromise = null;
      throw err instanceof Error ? err : new Error(String(err));
    }
  })();

  return initPromise;
}

async function loadFallbackFonts(): Promise<void> {
  // Typst breaks fallback ties by load order, so load the full set in its default order.
  const fonts = await Promise.all(
    initOptions._resolveAssets(fontAssets).map(fetchFont),
  );
  const fontBuilder = createTypstFontBuilder();
  await fontBuilder.init();
  for (const font of fonts) await fontBuilder.addFontData(font);
  const compiler = await $typst.getCompiler();
  await fontBuilder.build(async (resolver) => compiler.setFonts(resolver));
}

async function prepareCompiler(typstCode: string): Promise<void> {
  await initCompiler();
  if (!cardFontCoverage.every((coverage) => coversText(coverage, typstCode))) {
    fallbackFontsPromise ??= loadFallbackFonts().catch((err) => {
      fallbackFontsPromise = null;
      throw err;
    });
    await fallbackFontsPromise;
  }
}

export async function compileToPdf(typstCode: string): Promise<Uint8Array> {
  await prepareCompiler(typstCode);
  const pdfData = await $typst.pdf({ mainContent: typstCode });
  if (!pdfData) throw new Error("PDF compilation returned no data");
  return pdfData;
}

export async function compileToSvg(typstCode: string): Promise<string> {
  await prepareCompiler(typstCode);
  return await $typst.svg({ mainContent: typstCode });
}

export function downloadPdf(
  pdfData: Uint8Array,
  filename = "business-card.pdf",
): void {
  downloadBlob(
    new Blob([pdfData.buffer as ArrayBuffer], { type: "application/pdf" }),
    filename,
  );
}
