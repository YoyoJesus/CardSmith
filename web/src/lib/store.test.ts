import { get } from "svelte/store";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { defaultData } from "./types";

function memoryStorage() {
  const values = new Map<string, string>();
  return {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => void values.set(key, value),
    removeItem: (key: string) => void values.delete(key),
  };
}

describe("cardStore", () => {
  let cardStore: (typeof import("./store"))["cardStore"];

  beforeEach(async () => {
    vi.resetModules();
    vi.stubGlobal("window", {});
    vi.stubGlobal("sessionStorage", memoryStorage());
    ({ cardStore } = await import("./store"));
    cardStore.reset();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("keeps in-memory edits when sessionStorage writes are blocked", () => {
    vi.stubGlobal("sessionStorage", {
      setItem: () => {
        throw new Error("blocked");
      },
    });

    expect(() =>
      cardStore.update((data) => ({ ...data, name: "Morgan Example" })),
    ).not.toThrow();
    expect(get(cardStore).name).toBe("Morgan Example");
  });

  it("resets in memory when sessionStorage removal is blocked", () => {
    cardStore.set({ ...defaultData, name: "Morgan Example" });
    vi.stubGlobal("sessionStorage", {
      removeItem: () => {
        throw new Error("blocked");
      },
    });

    expect(() => cardStore.reset()).not.toThrow();
    expect(get(cardStore)).toEqual(defaultData);
  });
});
