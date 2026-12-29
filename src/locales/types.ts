import type { Mark, Tactic } from "@/lib/scenarios";
import type { scannerText } from "./scanner";
import type { UiKey } from "./ui";

export const languages = ["en", "hi", "bn", "mr", "te", "ta", "gu"] as const;
export type Lang = (typeof languages)[number];
export const languageNames: Record<Lang, string> = {
  en: "English",
  hi: "हिन्दी",
  bn: "বাংলা",
  mr: "मराठी",
  te: "తెలుగు",
  ta: "தமிழ்",
  gu: "ગુજરાતી",
};

/** Interface and scanner text, keyed by the English wording. */
export type TextLocale = Record<UiKey | keyof typeof scannerText, string>;

/** Translated text for one decision, in the same order as the English stages. */
export interface StageText {
  message: string;
  cautious: string;
  compliant: string;
  explanation: string;
  safe: string;
  middle: string;
  risky: string;
  /** Only in drills whose wording is marked line by line. */
  tactics?: Tactic[];
  marks?: Mark[];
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
