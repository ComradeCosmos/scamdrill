import { bengaliText } from "@/locales/bn";
import { marathiText } from "@/locales/mr";
import { scannerText } from "@/locales/scanner";
import { tamilText } from "@/locales/ta";
import { teluguText } from "@/locales/te";
import type { Lang } from "@/locales/types";
import { ui } from "@/locales/ui";

export type Params = Record<string, string | number>;
const pairs = Object.entries({ ...ui, ...scannerText });
const text: Record<Exclude<Lang, "en">, Map<string, string>> = {
  hi: new Map(pairs.map(([key, [hindi]]) => [key, hindi])),
  bn: new Map(Object.entries(bengaliText)),
  mr: new Map(Object.entries(marathiText)),
  te: new Map(Object.entries(teluguText)),
  ta: new Map(Object.entries(tamilText)),
  gu: new Map(pairs.map(([key, [, gujarati]]) => [key, gujarati])),
};

export function hasTranslation(key: string): boolean {
  return Object.values(text).every((entries) => entries.has(key));
}

/** Looks up English text in the chosen language, falling back to English. */
export function translate(lang: Lang, key: string, params: Params = {}): string {
  const entry = lang === "en" ? undefined : text[lang].get(key);
  return (entry ?? key).replaceAll(/\{(\w+)\}/g, (match, name: string) =>
    String(params[name] ?? match),
  );
}
