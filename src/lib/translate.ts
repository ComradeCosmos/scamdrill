import { scannerText } from "@/locales/scanner";
import type { Lang } from "@/locales/types";
import { ui } from "@/locales/ui";

export type Params = Record<string, string | number>;
const text = new Map<string, readonly [string, string]>([
  ...Object.entries(ui),
  ...Object.entries(scannerText),
]);

export function hasTranslation(key: string): boolean {
  return text.has(key);
}

/** Looks up English text in the chosen language, falling back to English. */
export function translate(lang: Lang, key: string, params: Params = {}): string {
  const entry = lang === "en" ? undefined : text.get(key)?.[lang === "hi" ? 0 : 1];
  return (entry ?? key).replaceAll(/\{(\w+)\}/g, (match, name: string) =>
    String(params[name] ?? match),
  );
}
