import { bengali } from "@/locales/bn";
import { marathi } from "@/locales/mr";
import { gujarati } from "@/locales/scenarios.gu";
import { hindi } from "@/locales/scenarios.hi";
import { tamil } from "@/locales/ta";
import { telugu } from "@/locales/te";
import type { Lang, ScenarioLocale } from "@/locales/types";
import { getScenario, scenarios, type Decision, type Scenario } from "./scenarios";
import { translate } from "./translate";

export const scenarioLocales: Record<Exclude<Lang, "en">, ScenarioLocale> = {
  hi: hindi,
  bn: bengali,
  mr: marathi,
  te: telugu,
  ta: tamil,
  gu: gujarati,
};

/** Same decisions, ids and points as English, so scores carry across languages. */
function localize(scenario: Scenario, lang: Exclude<Lang, "en">): Scenario {
  const locale = scenarioLocales[lang];
  const text = locale.scenarios[scenario.id];
  if (!text) return scenario;
  const nodes: Record<string, Decision> = {};
  for (const [id, node] of Object.entries(scenario.nodes)) {
    const stage = text.stages[node.step - 1];
    if (!stage) return scenario;
    const replies: Record<string, string> = {
      safe: stage.safe,
      middle: stage.middle,
      risky: stage.risky,
    };
    const lead = id.endsWith("cautious") ? stage.cautious : stage.compliant;
    nodes[id] = {
      ...node,
      messages: node.step === 1 ? [stage.message] : [lead, stage.message],
      explanation: stage.explanation,
      saferReply: stage.safe,
      choices: node.choices.map((choice) => ({
        ...choice,
        text: replies[choice.id] ?? choice.text,
      })),
    };
  }
  return {
    ...scenario,
    title: text.title,
    shortTitle: text.shortTitle,
    description: text.description,
    difficulty: translate(lang, scenario.difficulty),
    duration: translate(lang, scenario.duration),
    sender: text.sender,
    role: locale.role,
    intro: text.intro,
    endings: text.endings,
    nodes,
  };
}

export function localizedScenario(id: string, lang: Lang): Scenario | undefined {
  const scenario = getScenario(id);
  return scenario && lang !== "en" ? localize(scenario, lang) : scenario;
}
export function localizedScenarios(lang: Lang): Scenario[] {
  return lang === "en" ? scenarios : scenarios.map((scenario) => localize(scenario, lang));
}
