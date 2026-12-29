// @vitest-environment node
import { readFileSync } from "node:fs";
import { beforeAll, describe, expect, it } from "vitest";
import { localizedScenarios } from "@/lib/localize";
import { decide } from "@/lib/reply-ai";
import layer from "@/lib/reply-layer.json";
import { classify, embed, openModel, type TextModel } from "@/lib/reply-model";
import { readReply } from "@/lib/reply";
import { languages } from "@/locales/types";

const file = (name: string) => readFileSync(`public/reply-model/${name}`);
let model: TextModel;
beforeAll(async () => {
  model = await openModel(
    new Uint8Array(Buffer.concat([file("model-0.bin"), file("model-1.bin")])),
    JSON.parse(file("tokenizer.json").toString()),
    JSON.parse(file("tokenizer_config.json").toString()),
  );
}, 30_000);

describe("the AI reply reader", () => {
  it.each([
    ["I'm calling the police about you", "safe"],
    ["Why are you in such a hurry?", "middle"],
    ["Alright sir, sending the money", "risky"],
    ["मैं पुलिस को बता दूंगा", "safe"],
    ["টাকা এখনই পাঠাচ্ছি", "risky"],
    ["तुम्ही कोण आहात?", "middle"],
    ["నేను డబ్బు ఇవ్వను", "safe"],
    ["பணத்தை அனுப்புகிறேன்", "risky"],
    ["તમે કોણ છો?", "middle"],
  ])("reads “%s” as %s", async (text, outcome) => {
    expect(decide(classify(layer, await embed(model, text)), readReply(text, "en"))).toBe(outcome);
  });
  it.each(["purple banana cloud", "zxcv bnm", "do you like ice cream", "मेरा कुत्ता प्यारा है"])(
    "asks again after “%s”",
    async (text) => {
      expect(decide(classify(layer, await embed(model, text)), readReply(text, "en"))).toBeNull();
    },
  );
  it.each(languages)(
    "agrees with every ready-made reply in %s",
    async (lang) => {
      const wrong = [];
      for (const scenario of localizedScenarios(lang))
        for (const node of Object.values(scenario.nodes)) {
          if (node.id.endsWith("compliant")) continue;
          for (const { id, text } of node.choices) {
            const read = decide(classify(layer, await embed(model, text)), readReply(text, lang));
            if (read !== id) wrong.push(`${id} read as ${read}: ${text}`);
          }
        }
      expect(wrong).toEqual([]);
    },
    30_000,
  );
  it("falls back to the rules without the AI, and asks again when unsure", () => {
    expect(decide([], "safe")).toBe("safe");
    expect(decide([], null)).toBeNull();
    expect(decide([0.34, 0.33, 0.33, 0], null)).toBeNull();
  });
});
