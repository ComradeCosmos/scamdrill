import type { Lang } from "@/locales/types";
import { outcomes } from "./reply-model";
import { readReply, sharesCode, type Outcome } from "./reply";
import type { WorkerMessage } from "./reply-worker";

/** How much the fixed rules count beside the AI, and how sure the two must be together. */
const ruleVote = 0.8;
const minimum = 0.45;
export function decide(chances: number[], rule: Outcome | null): Outcome | null {
  if (chances.length !== outcomes.length) return rule;
  const votes = outcomes.map((outcome, i) => (chances[i] ?? 0) + (outcome === rule ? ruleVote : 0));
  const best = Math.max(...votes);
  const outcome = outcomes[votes.indexOf(best)];
  return best < minimum || !outcome || outcome === "unclear" ? null : outcome;
}

export type AiStatus =
  { state: "off" | "ready" | "failed" } | { state: "loading"; percent: number };
let status: AiStatus = { state: "off" };
let worker: Worker | null = null;
let nextId = 0;
const listeners = new Set<() => void>();
const waiting = new Map<number, (chances: number[]) => void>();

function setStatus(next: AiStatus) {
  status = next;
  if (next.state === "failed") {
    for (const done of waiting.values()) done([]);
    waiting.clear();
  }
  for (const listener of listeners) listener();
}
export const aiStatus = () => status;
export function watchAi(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
/** Starts the one-time download. Also retries after a failure. */
export function startAi() {
  if (status.state === "loading" || status.state === "ready") return;
  setStatus({ state: "loading", percent: 0 });
  worker?.terminate();
  try {
    worker = new Worker(new URL("./reply-worker.ts", import.meta.url), { type: "module" });
  } catch {
    setStatus({ state: "failed" });
    return;
  }
  worker.addEventListener("error", () => setStatus({ state: "failed" }));
  worker.addEventListener("message", ({ data }: MessageEvent<WorkerMessage>) => {
    if (data.type === "progress") setStatus({ state: "loading", percent: data.percent });
    else if (data.type === "result") {
      waiting.get(data.id)?.(data.chances);
      waiting.delete(data.id);
    } else setStatus({ state: data.type });
  });
}
function askAi(text: string): Promise<number[]> {
  if (!worker || status.state !== "ready") return Promise.resolve([]);
  const id = nextId++;
  worker.postMessage({ id, text });
  return new Promise((done) => waiting.set(id, done));
}
/** Reads a typed reply as safe, hesitant or risky. Null means it could not tell. */
export async function judgeReply(text: string, lang: Lang): Promise<Outcome | null> {
  if (sharesCode(text)) return "risky";
  return decide(await askAi(text), readReply(text, lang));
}
