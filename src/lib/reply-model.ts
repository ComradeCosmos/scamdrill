import { Tokenizer } from "@huggingface/tokenizers";
import * as ort from "onnxruntime-web/wasm";

/** Order of the scores the trained layer gives. "unclear" is anything that is not an answer. */
export const outcomes = ["safe", "middle", "risky", "unclear"] as const;
export interface Layer {
  weights: number[][];
  bias: number[];
}
export interface TextModel {
  session: ort.InferenceSession;
  tokenizer: Tokenizer;
}

export async function openModel(
  model: Uint8Array,
  tokenizer: object,
  config: object,
): Promise<TextModel> {
  ort.env.wasm.numThreads = 1;
  return {
    session: await ort.InferenceSession.create(model, { executionProviders: ["wasm"] }),
    tokenizer: new Tokenizer(tokenizer, config),
  };
}

/** Turns text into 384 numbers that describe its meaning, whatever the language. */
export async function embed({ session, tokenizer }: TextModel, text: string): Promise<number[]> {
  const ids = tokenizer.encode(`query: ${text}`).ids;
  const tensor = (value: (id: number) => number) =>
    new ort.Tensor(
      "int64",
      BigInt64Array.from(ids, (id) => BigInt(value(id))),
      [1, ids.length],
    );
  const output = await session.run({
    input_ids: tensor((id) => id),
    attention_mask: tensor(() => 1),
    token_type_ids: tensor(() => 0),
  });
  const states = output["last_hidden_state"]?.data as Float32Array;
  const size = states.length / ids.length;
  const mean = Array.from({ length: size }, () => 0);
  states.forEach((value, index) => {
    mean[index % size] = (mean[index % size] ?? 0) + value / ids.length;
  });
  const norm = Math.hypot(...mean);
  return mean.map((value) => value / norm);
}

/** Chance that a reply is safe, hesitant, risky or unclear. They add up to 1. */
export function classify({ weights, bias }: Layer, vector: number[]): number[] {
  const scores = weights.map((row, index) =>
    row.reduce((sum, weight, i) => sum + weight * (vector[i] ?? 0), bias[index] ?? 0),
  );
  const top = Math.max(...scores);
  const powers = scores.map((score) => Math.exp(score - top));
  const total = powers.reduce((a, b) => a + b, 0);
  return powers.map((power) => power / total);
}
