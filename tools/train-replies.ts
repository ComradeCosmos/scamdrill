import { readFileSync, writeFileSync } from "node:fs";
import { localizedScenarios } from "@/lib/localize";
import { readReply } from "@/lib/reply";
import { classify, embed, openModel, outcomes, type Layer } from "@/lib/reply-model";
import { languages } from "@/locales/types";

/** Trains the last layer that sorts typed replies. Run with `npm run train`. */
const folder = "public/reply-model/";
const json = (file: string) => JSON.parse(readFileSync(folder + file, "utf8"));
export const loadModel = () =>
  openModel(
    Buffer.concat([0, 1].map((part) => readFileSync(`${folder}model-${part}.bin`))),
    json("tokenizer.json"),
    json("tokenizer_config.json"),
  );
const decay = 0.03;
type Example = [text: string, outcome: number];
const read = (file: string): Example[] =>
  readFileSync(file, "utf8")
    .trim()
    .split(/\r?\n/)
    .map((line) => [line.slice(2), "smrx".indexOf(line[0] ?? "")]);

function train(vectors: number[][], labels: number[], decay: number): Layer {
  const count = vectors.length;
  const size = vectors[0]?.length ?? 0;
  const at = (row: number[] | undefined, i: number) => row?.[i] ?? 0;
  const mean = Array.from(
    { length: size },
    (_, i) => vectors.reduce((a, v) => a + at(v, i), 0) / count,
  );
  const spread = mean.map(
    (m, i) => Math.sqrt(vectors.reduce((a, v) => a + (at(v, i) - m) ** 2, 0) / count) + 1e-6,
  );
  const inputs = vectors.map((v) => v.map((x, i) => (x - at(mean, i)) / at(spread, i)));
  const layer: Layer = {
    weights: outcomes.map(() => mean.map(() => 0)),
    bias: outcomes.map(() => 0),
  };
  for (let step = 0; step < 300; step++) {
    const errors = inputs.map((v, n) =>
      classify(layer, v).map((chance, k) => chance - (labels[n] === k ? 1 : 0)),
    );
    layer.weights = layer.weights.map((row, k) => {
      const slope = row.map(() => 0);
      inputs.forEach((v, n) => {
        const error = at(errors[n], k);
        for (let i = 0; i < size; i++) slope[i] = at(slope, i) + error * at(v, i);
      });
      return row.map((w, i) => w - 0.05 * (at(slope, i) / count + decay * w));
    });
    layer.bias = layer.bias.map(
      (b, k) => b - 0.05 * (errors.reduce((a, e) => a + at(e, k), 0) / count),
    );
  }
  const round = (value: number) => Math.round(value * 1e4) / 1e4;
  return {
    weights: layer.weights.map((row) => row.map((w, i) => round(w / at(spread, i)))),
    bias: layer.bias.map((b, k) =>
      round(
        b - (layer.weights[k] ?? []).reduce((a, w, i) => a + (w * at(mean, i)) / at(spread, i), 0),
      ),
    ),
  };
}

export async function run() {
  const model = await loadModel();
  const ready: Example[] = languages.flatMap((lang) =>
    localizedScenarios(lang).flatMap((scenario) =>
      Object.values(scenario.nodes)
        .filter((node) => !node.id.endsWith("compliant"))
        .flatMap((node) =>
          node.choices.map((choice): Example => [
            choice.text,
            outcomes.indexOf(choice.id as "safe"),
          ]),
        ),
    ),
  );
  const typed = read("tools/reply-examples.txt");
  const vectors = async (examples: Example[]) => {
    const list = [];
    for (const [text] of examples) list.push(await embed(model, text));
    return list;
  };
  const readyVectors = await vectors(ready);
  const typedVectors = await vectors(typed);
  const labels = (list: Example[]) => list.map(([, label]) => label);
  // Five-fold check: each typed example is judged by a layer that never saw it.
  const judged: { chances: number[]; label: number; rule: string | null }[] = [];
  for (let fold = 0; fold < 5; fold++) {
    const kept = typed.map((_, i) => i).filter((i) => i % 5 !== fold);
    const layer = train(
      [...readyVectors, ...kept.map((i) => typedVectors[i] ?? [])],
      [...labels(ready), ...kept.map((i) => typed[i]?.[1] ?? 0)],
      decay,
    );
    typed.forEach(([text, label], i) => {
      if (i % 5 === fold)
        judged.push({
          chances: classify(layer, typedVectors[i] ?? []),
          label,
          rule: readReply(text, "en"),
        });
    });
  }
  for (const vote of [0, 0.8]) {
    let right = 0;
    let unclear = 0;
    let caught = 0;
    const offTopic = judged.filter(({ label }) => label === 3).length;
    for (const { chances, label, rule } of judged) {
      const votes = chances.map((chance, k) => chance + (outcomes[k] === rule ? vote : 0));
      const best = Math.max(...votes);
      const reading = best < 0.45 ? 3 : votes.indexOf(best);
      if (label === 3) caught += Number(reading === 3);
      else if (reading === 3) unclear++;
      else if (reading === label) right++;
    }
    console.log(
      `vote ${vote}: ${right}/${typed.length - offTopic} replies right, ${unclear} unclear, ` +
        `${caught}/${offTopic} off-topic lines caught`,
    );
  }
  const layer = train(
    [...readyVectors, ...typedVectors],
    [...labels(ready), ...labels(typed)],
    decay,
  );
  writeFileSync("src/lib/reply-layer.json", JSON.stringify(layer));
}
