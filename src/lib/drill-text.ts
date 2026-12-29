import type { ScenarioText } from "@/locales/types";
import type { Mark, Tactic } from "./scenarios";

const codes: Record<string, Tactic> = {
  g: "greed",
  u: "urgency",
  f: "fear",
  s: "secrecy",
  a: "authority",
};

/**
 * Reads drills written one line at a time: "# id", seven lines about the drill, then each decision
 * as reaction if cautious, reaction if compliant, message, explanation, safe, middle, risky. The
 * first decision has nothing to react to, so it skips those two. {f:words} marks a manipulation tactic.
 */
export function parseDrills(source: string): Record<string, ScenarioText> {
  return Object.fromEntries(
    source
      .split("# ")
      .slice(1)
      .map((section) => {
        const lines = section.trim().split("\n");
        const next = () => lines.shift()?.trim() ?? "";
        const id = next();
        const shortTitle = next();
        const drill: ScenarioText = {
          title: shortTitle,
          shortTitle,
          description: next(),
          sender: next(),
          intro: next(),
          endings: { safe: next(), mixed: next(), risky: next() },
          stages: [],
        };
        while (lines.length) {
          const marks: Mark[] = [];
          const marked = () =>
            next().replaceAll(/\{(\w):([^}]+)\}/g, (_, code: string, text: string) => {
              const tactic = codes[code];
              if (tactic) marks.push({ tactic, text });
              return text;
            });
          const first = drill.stages.length === 0;
          const cautious = first ? "" : marked();
          const compliant = first ? "" : marked();
          const before = marks.length;
          const message = marked();
          const tactics = [...new Set(marks.slice(before).map((mark) => mark.tactic))];
          drill.stages.push({
            message,
            tactics,
            cautious,
            compliant,
            explanation: next(),
            safe: next(),
            middle: next(),
            risky: next(),
            marks,
          });
        }
        return [id, drill];
      }),
  );
}
