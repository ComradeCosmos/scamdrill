import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { localizedScenario, localizedScenarios } from "@/lib/localize";
import type { Scenario } from "@/lib/scenarios";
import { languageNames, languages, type Lang } from "@/locales/types";
import type { UiKey } from "@/locales/ui";
import { translate, type Params } from "@/lib/translate";

const storageKey = "scamdrill-language";

function initialLanguage(): Lang {
  try {
    const saved = languages.find((lang) => lang === localStorage.getItem(storageKey));
    if (saved) return saved;
  } catch {
    // Storage can be blocked. Fall back to the browser's language.
  }
  return languages.find((lang) => navigator.language.toLowerCase().startsWith(lang)) ?? "en";
}

interface I18n {
  lang: Lang;
  setLang: (lang: Lang) => void;
  /** Translates interface text. Unknown keys are a type error. */
  t: (key: UiKey, params?: Params) => string;
  /** Translates text that is only known at run time, such as a scanner finding. */
  tx: (text: string, params?: Params) => string;
  scenarios: Scenario[];
  getScenario: (id: string) => Scenario | undefined;
}
const Context = createContext<I18n | null>(null);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState(initialLanguage);
  useEffect(() => {
    document.documentElement.lang = lang;
    try {
      localStorage.setItem(storageKey, lang);
    } catch {
      // The choice still applies until the page closes.
    }
  }, [lang]);
  const value = useMemo<I18n>(
    () => ({
      lang,
      setLang,
      t: (key, params) => translate(lang, key, params),
      tx: (text, params) => translate(lang, text, params),
      scenarios: localizedScenarios(lang),
      getScenario: (id) => localizedScenario(id, lang),
    }),
    [lang],
  );
  return <Context.Provider value={value}>{children}</Context.Provider>;
}

export function useI18n(): I18n {
  const context = useContext(Context);
  if (!context) throw new Error("LanguageProvider is required");
  return context;
}

export function usePageTitle(title: UiKey) {
  const { t } = useI18n();
  const text = `${t(title)} · ScamDrill`;
  useEffect(() => {
    document.title = text;
  }, [text]);
}

export function LanguagePicker() {
  const { lang, setLang, t } = useI18n();
  return (
    <select
      className="language-picker"
      aria-label={t("Language")}
      value={lang}
      onChange={(event) => {
        const next = languages.find((item) => item === event.target.value);
        if (next) setLang(next);
      }}
    >
      {languages.map((item) => (
        <option key={item} value={item} lang={item}>
          {languageNames[item]}
        </option>
      ))}
    </select>
  );
}
