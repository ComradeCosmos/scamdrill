import wasmUrl from "onnxruntime-web/ort-wasm-simd-threaded.wasm?url";
import * as ort from "onnxruntime-web/wasm";
import layer from "./reply-layer.json";
import { classify, embed, openModel } from "./reply-model";

/** Runs the model off the main thread, so the chat stays smooth. */
export type WorkerMessage =
  | { type: "progress"; percent: number }
  | { type: "ready" }
  | { type: "failed" }
  | { type: "result"; id: number; chances: number[] };
const post = (message: WorkerMessage) => self.postMessage(message);
const folder = `${import.meta.env.BASE_URL}reply-model/`;
const files = ["model-0.bin", "model-1.bin", "tokenizer.json", "tokenizer_config.json"];
const modelBytes = 36_975_449;

/** Keeps the files after the first download, where the browser allows it. */
async function get(name: string): Promise<Response> {
  const cache = await globalThis.caches?.open("scamdrill-reply-model-v1").catch(() => null);
  const saved = await cache?.match(folder + name);
  if (saved) return saved;
  const response = await fetch(folder + name);
  if (!response.ok) throw new Error(`Could not load ${name}`);
  await cache?.put(folder + name, response.clone()).catch(() => {});
  return response;
}
async function load() {
  ort.env.wasm.wasmPaths = { wasm: wasmUrl };
  const model = new Uint8Array(modelBytes);
  let offset = 0;
  for (const name of files.slice(0, 2)) {
    const reader = (await get(name)).body?.getReader();
    for (let part = await reader?.read(); part && !part.done; part = await reader?.read()) {
      model.set(part.value, offset);
      offset += part.value.length;
      post({ type: "progress", percent: Math.floor((offset / modelBytes) * 99) });
    }
  }
  if (offset !== modelBytes) throw new Error("The model is incomplete");
  const [tokenizer, config] = await Promise.all(
    files.slice(2).map(async (name) => (await get(name)).json()),
  );
  return openModel(model, tokenizer, config);
}
const model = load();
model.then(
  () => post({ type: "ready" }),
  () => post({ type: "failed" }),
);
self.addEventListener("message", async (event: MessageEvent<{ id: number; text: string }>) => {
  const { id, text } = event.data;
  try {
    post({ type: "result", id, chances: classify(layer, await embed(await model, text)) });
  } catch {
    post({ type: "result", id, chances: [] });
  }
});
