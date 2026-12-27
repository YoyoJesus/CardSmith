import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import {
  createTypstCompiler,
  createTypstFontBuilder,
  loadFonts,
} from "@myriaddreamin/typst.ts";
import {
  CompileFormatEnum,
  type TypstCompiler,
} from "@myriaddreamin/typst.ts/compiler";
import { _resolveAssets } from "@myriaddreamin/typst.ts/dist/esm/options.init.mjs";
import { beforeAll, describe, expect, it } from "vitest";
import { coversText } from "./font-coverage";
import { cardFonts, fontAssets } from "./pdf-compiler";
import { defaultData, type CardLayout } from "./types";
import { generateTypstCode } from "./typst-generator";

const require = createRequire(import.meta.url);
const layouts: CardLayout[] = ["bar", "classic", "centered", "header"];
const readFont = (path: string) =>
  new Uint8Array(readFileSync(`static${path}`));

async function createCompiler(fonts: Uint8Array[]): Promise<TypstCompiler> {
  const compiler = createTypstCompiler();
  await compiler.init({
    getModule: () =>
      readFileSync(
        require.resolve("@myriaddreamin/typst-ts-web-compiler/pkg/typst_ts_web_compiler_bg.wasm"),
      ),
    beforeBuild: [loadFonts(fonts, { assets: false })],
  });
  return compiler;
}

// Strips the compile time and the IDs derived from it, the only parts that vary between identical PDFs.
async function render(
  compiler: TypstCompiler,
  name: string,
  layout: CardLayout,
) {
  compiler.addSource(
    "/main.typ",
    generateTypstCode({ ...defaultData, name, title: name, layout }),
  );
  const { result } = await compiler.compile({
    mainFilePath: "/main.typ",
    format: CompileFormatEnum.pdf,
  });
  return Buffer.from(result!)
    .toString("latin1")
    .replace(/D:\d{14}/g, "")
    .replace(/(<xmp:(?:Create|Modify)Date>|<xmpMM:\w+ID>)[^<]*/g, "$1")
    .replace(/\/ID \[[^\]]*\]/g, "");
}

it("reads alternating missing and present runs", () => {
  expect(coversText([32, 95], "Az ~\n")).toBe(true);
  expect(coversText([32, 95], "\t")).toBe(false);
  expect(coversText([32, 95], "é")).toBe(false);
  expect(coversText([32, 95, 128512 - 127, 1], "😀")).toBe(true);
});

describe("card output with on-demand fonts", () => {
  let allFonts: TypstCompiler;
  let cardOnly: TypstCompiler;
  let extended: TypstCompiler;
  let coverage: number[][];

  beforeAll(async () => {
    const every = _resolveAssets(fontAssets).map(readFont);
    const card = cardFonts.map(readFont);
    allFonts = await createCompiler(every);
    cardOnly = await createCompiler(card);
    extended = await createCompiler(card);
    const builder = createTypstFontBuilder();
    await builder.init();
    coverage = await Promise.all(
      card.map(
        async (font) =>
          (
            (await builder.getFontInfo(font)) as {
              info: { coverage: number[] }[];
            }
          ).info[0].coverage,
      ),
    );
    for (const font of every) await builder.addFontData(font);
    await builder.build(async (fonts) => extended.setFonts(fonts));
  }, 60_000);

  it.each(layouts)(
    "%s matches the full font set when the card fonts suffice",
    async (layout) => {
      for (const name of [
        "",
        "Jane Example",
        "Zoë Ångström-Łukasz · “quoted” – €5",
        "Иван Ωmega office",
      ]) {
        expect(coverage.every((c) => coversText(c, name))).toBe(true);
        expect(await render(cardOnly, name, layout)).toBe(
          await render(allFonts, name, layout),
        );
      }
    },
  );

  it.each(layouts)(
    "%s matches the full font set after fallback fonts load",
    async (layout) => {
      for (const name of ["∮ ∰ ⟹ ⌘", "工程师 😀", "ﷺ ש ░ ♞"]) {
        expect(coverage.every((c) => coversText(c, name))).toBe(false);
        expect(await render(extended, name, layout)).toBe(
          await render(allFonts, name, layout),
        );
      }
    },
  );

  it("needs the fallback fonts for characters the card fonts lack", async () => {
    expect(await render(cardOnly, "░", "bar")).not.toBe(
      await render(allFonts, "░", "bar"),
    );
  });
});
