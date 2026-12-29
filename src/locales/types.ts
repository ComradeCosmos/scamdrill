import type { Tactic } from "@/lib/scenarios";

export const languages = ["en", "hi", "gu"] as const;
export type Lang = (typeof languages)[number];
export const languageNames: Record<Lang, string> = { en: "English", hi: "हिन्दी", gu: "ગુજરાતી" };

/** Translated text for one decision, in the same order as the English stages. */
export interface StageText {
  message: string;
  cautious: string;
  compliant: string;
  explanation: string;
  safe: string;
  middle: string;
  risky: string;
}
export interface ScenarioText {
  title: string;
  shortTitle: string;
  description: string;
  sender: string;
  intro: string;
  stages: StageText[];
  endings: { safe: string; mixed: string; risky: string };
}
export interface ScenarioLocale {
  role: string;
  /** Phrases to underline in the debrief, by manipulation tactic. */
  phrases: Record<Tactic, RegExp>;
  scenarios: Record<string, ScenarioText>;
}
