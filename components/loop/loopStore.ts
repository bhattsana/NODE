import type { CreatedLoop } from "./loopData";

export const LOOPS_STORAGE_KEY = "node.loop.created-v1";
export const DRAFT_STORAGE_KEY = "node.loop.draft-v1";

function isCreatedLoop(value: unknown): value is CreatedLoop {
  if (!value || typeof value !== "object") return false;
  const loop = value as Partial<CreatedLoop>;
  return typeof loop.id === "string" && typeof loop.title === "string" && Array.isArray(loop.metrics) && Array.isArray(loop.milestones);
}

export function getCreatedLoops(): CreatedLoop[] {
  if (typeof window === "undefined") return [];

  try {
    const raw = window.localStorage.getItem(LOOPS_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isCreatedLoop);
  } catch {
    return [];
  }
}

export function getCreatedLoopsSnapshot(): string {
  if (typeof window === "undefined") return "[]";
  return window.localStorage.getItem(LOOPS_STORAGE_KEY) ?? "[]";
}

export function subscribeToCreatedLoops(onStoreChange: () => void): () => void {
  if (typeof window === "undefined") return () => undefined;

  window.addEventListener("storage", onStoreChange);
  window.addEventListener("node-loop-updated", onStoreChange);
  return () => {
    window.removeEventListener("storage", onStoreChange);
    window.removeEventListener("node-loop-updated", onStoreChange);
  };
}

export function saveCreatedLoop(loop: CreatedLoop): void {
  const existing = getCreatedLoops();
  window.localStorage.setItem(LOOPS_STORAGE_KEY, JSON.stringify([...existing, loop]));
  window.dispatchEvent(new Event("node-loop-updated"));
}

export function getDraftSnapshot(): string {
  if (typeof window === "undefined") return "";
  return window.localStorage.getItem(DRAFT_STORAGE_KEY) ?? "";
}

export function subscribeToDraft(onStoreChange: () => void): () => void {
  if (typeof window === "undefined") return () => undefined;

  window.addEventListener("storage", onStoreChange);
  window.addEventListener("node-loop-draft-updated", onStoreChange);
  return () => {
    window.removeEventListener("storage", onStoreChange);
    window.removeEventListener("node-loop-draft-updated", onStoreChange);
  };
}

export function saveDraft(value: unknown): void {
  window.localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(value));
  window.dispatchEvent(new Event("node-loop-draft-updated"));
}

export function loadDraft(): unknown {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(DRAFT_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function clearDraft(): void {
  window.localStorage.removeItem(DRAFT_STORAGE_KEY);
}
