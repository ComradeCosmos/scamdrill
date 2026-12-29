import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, LockKeyhole } from "lucide-react";
import { ColourRule, Logo } from "@/components/brand";
import { useI18n, usePageTitle } from "@/components/i18n";
import { pageHead } from "@/lib/meta";
import { translate } from "@/lib/translate";
import { languageNames, type Lang } from "@/locales/types";
import type { UiKey } from "@/locales/ui";

export const Route = createFileRoute("/")({
  head: () =>
    pageHead(
      "Choose your language",
      "Practise resisting scams in seven Indian languages, including English.",
    ),
  component: Welcome,
});

const panels: { lang: Lang; letter: string }[] = [
  { lang: "en", letter: "A" },
  { lang: "hi", letter: "अ" },
  { lang: "bn", letter: "অ" },
  { lang: "mr", letter: "म" },
  { lang: "te", letter: "అ" },
  { lang: "ta", letter: "அ" },
  { lang: "gu", letter: "અ" },
];

function Welcome() {
  usePageTitle("Choose your language");
  const { t, lang: current, setLang } = useI18n();
  return (
    <div className="gate">
      <header className="gate-top">
        <Logo />
        <h1>{t("Choose your language")}</h1>
      </header>
      <ColourRule />
      <div className="gate-panels">
        {panels.map(({ lang, letter }) => {
          // Each panel speaks its own language, whatever the app is set to.
          const say = (key: UiKey) => translate(lang, key);
          return (
            <Link
              key={lang}
              to="/drills"
              lang={lang}
              className="gate-panel"
              aria-current={lang === current ? "true" : undefined}
              onClick={() => setLang(lang)}
            >
              <span className="gate-letter" aria-hidden="true">
                {letter}
              </span>
              <span className="gate-text">
                <strong>{languageNames[lang]}</strong>
                <span>
                  {say("Spot the scam.")} <span>{say("Hold the line.")}</span>
                </span>
              </span>
              <span className="gate-go">
                {say("Enter")} <ArrowRight size={18} aria-hidden="true" />
              </span>
            </Link>
          );
        })}
      </div>
      <footer className="gate-foot">
        <span>
          <LockKeyhole size={13} aria-hidden="true" />
          {t("No sign-up. No real money. Runs on your device.")}
        </span>
        <Link to="/help">{t("Need help now?")}</Link>
      </footer>
    </div>
  );
}
