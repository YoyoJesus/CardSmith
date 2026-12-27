import { writable } from "svelte/store";
import {
  defaultData,
  sanitizeStoredCardData,
  type BusinessCardData,
} from "./types";

function createStore() {
  const { subscribe, set, update } =
    writable<BusinessCardData>(loadFromStorage());

  function saveToStorage(data: BusinessCardData): void {
    if (typeof window === "undefined") return;
    try {
      sessionStorage.setItem("cardSmithData", JSON.stringify(data));
    } catch {
      // Storage may be blocked or full; keep the in-memory card usable.
    }
  }

  function removeFromStorage(): void {
    if (typeof window === "undefined") return;
    try {
      sessionStorage.removeItem("cardSmithData");
    } catch {
      // Storage may be blocked; keep the in-memory card reset.
    }
  }

  function loadFromStorage(): BusinessCardData {
    if (typeof window === "undefined") return { ...defaultData };
    try {
      const saved = sessionStorage.getItem("cardSmithData");
      if (saved) return sanitizeStoredCardData(JSON.parse(saved));
    } catch {}
    return { ...defaultData };
  }

  return {
    subscribe,
    set: (data: BusinessCardData) => {
      saveToStorage(data);
      set(data);
    },
    update: (fn: (data: BusinessCardData) => BusinessCardData) => {
      update((data) => {
        const next = fn(data);
        saveToStorage(next);
        return next;
      });
    },
    reset: () => {
      removeFromStorage();
      set({ ...defaultData });
    },
  };
}

export const cardStore = createStore();
