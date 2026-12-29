import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  BadgeCheck,
  BriefcaseBusiness,
  Clock3,
  LockKeyhole,
  ShieldCheck,
  Wallet,
} from "lucide-react";
import { bands } from "@/lib/scenarios";
import { pageHead } from "@/lib/meta";
import { useI18n, usePageTitle } from "@/components/i18n";
import { useApp } from "@/components/app-state";
export const Route = createFileRoute("/drills")({
  head: () =>
    pageHead(
      "Practise your instincts",
      "A safe place to practise resisting scams. Three realistic drills. No real money, no personal details, no risk.",
    ),
  component: Home,
});
function PosterShield() {
  const { t } = useI18n();
  return (
    <div
      className="hero-art"
      aria-label={t("An original six-colour striped shield. Train the human firewall.")}
      role="img"
    >
      <svg className="poster-grid" aria-hidden="true">
        <defs>
          <pattern id="poster-grid" width="28" height="28" patternUnits="userSpaceOnUse">
            <path d="M 28 0 L 0 0 0 28" fill="none" stroke="currentColor" strokeWidth="1" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#poster-grid)" />
      </svg>
      <div className="art-top">
        <span>{t("SCAMDRILL / THREAT TRAINING")}</span>
      </div>
      <svg className="hero-shield" viewBox="0 0 340 310" aria-hidden="true">
        <defs>
          <clipPath id="poster-shield">
            <path d="M40 33L170 7L300 33V142C300 209 246 264 170 300C94 264 40 209 40 142Z" />
          </clipPath>
        </defs>
        <path
          d="M24 22L170 0L316 22V143C316 217 249 282 170 309C91 282 24 217 24 143Z"
          fill="none"
          stroke="var(--border)"
          strokeWidth="1"
        />
        <g clipPath="url(#poster-shield)">
          {bands.map((band, index) => (
            <rect
              key={band}
              className={`fill-${band}`}
              x="40"
              y={7 + index * 49}
              width="260"
              height="49"
            />
          ))}
        </g>
        <path
          d="M101 149L150 191L237 104"
          fill="none"
          stroke="var(--background)"
          strokeWidth="24"
          strokeLinecap="square"
          strokeLinejoin="round"
        />
      </svg>
      <div className="art-caption">
        <strong>{t("Train the human firewall.")}</strong>
        <span>{t("PAUSE. QUESTION. PROTECT.")}</span>
      </div>
      <span className="art-corner" />
    </div>
  );
}
function Home() {
  usePageTitle("Practise your instincts");
  const { t, scenarios } = useI18n();
  const { ready, start, active } = useApp();
  return (
    <div className="page-content home-page">
      <section className="hero">
        <div>
          <div className="eyebrow">
            <span className="eyebrow-dot" />
            {t("THE SCAM RESISTANCE SIMULATOR")}
          </div>
          <h1>
            {t("Spot the scam.")}
            <br />
            <span>{t("Hold the line.")}</span>
          </h1>
          <p className="hero-description">
            {t("A safe place to practise resisting scams.")}
            <br />
            {t("Face the pressure here first, before it is real.")}
          </p>
          <Link
            className="btn"
            to="/drill"
            search={{ scenario: "digital-arrest" }}
            onClick={() => start("digital-arrest")}
            aria-disabled={!ready}
          >
            {t("Start a drill")} <ArrowRight size={17} />
          </Link>
          <p className="hero-fine">
            <LockKeyhole size={12} /> {t("No sign-up. No real money. Runs on your device.")}
          </p>
        </div>
        <PosterShield />
      </section>
      <div className="safety-strip">
        <span>
          <ShieldCheck size={17} /> {t("A simulation, never a real scam.")}
        </span>
        <span>
          <BadgeCheck size={17} /> {t("No personal or bank details. Ever.")}
        </span>
        <span>
          <LockKeyhole size={16} /> {t("Your progress stays on this device.")}
        </span>
      </div>
      {active && (
        <div className="notice">
          {t("You have a drill in progress.")}{" "}
          <Link to="/drill" search={{ scenario: active.scenarioId }} className="text-button">
            {t("Continue your drill →")}
          </Link>
        </div>
      )}
      <section aria-labelledby="drills-heading">
        <div className="section-head">
          <div>
            <div className="eyebrow muted">{t("THREAT SCENARIOS")}</div>
            <h2 id="drills-heading">{t("Choose a drill.")}</h2>
          </div>
          <p>{t("3 scenarios, 5 decisions each")}</p>
        </div>
        <div className="scenario-grid">
          {scenarios.map((scenario, index) => {
            const Icon =
              scenario.icon === "police"
                ? ShieldCheck
                : scenario.icon === "refund"
                  ? Wallet
                  : BriefcaseBusiness;
            return (
              <article className={`scenario-card ${scenario.accent}`} key={scenario.id}>
                <div className="card-top">
                  <span className={`card-icon ink-${scenario.accent}`}>
                    <Icon size={22} strokeWidth={1.6} />
                  </span>
                  <span className="card-num">
                    {t("Drill")} / 0{index + 1}
                  </span>
                </div>
                <div className="card-meta">
                  <span className={`difficulty ink-${scenario.accent}`}>{scenario.difficulty}</span>
                  <span className="muted">·</span>
                  <Clock3 size={11} className="muted" />
                  <span className="muted">{scenario.duration}</span>
                </div>
                <h3>{scenario.shortTitle}</h3>
                <p>{scenario.description}</p>
                <Link
                  className="card-link"
                  to="/drill"
                  search={{ scenario: scenario.id }}
                  onClick={() => start(scenario.id)}
                >
                  {t("Start drill")} <ArrowRight size={16} />
                </Link>
              </article>
            );
          })}
        </div>
      </section>
      <section className="check-promo" aria-labelledby="check-heading">
        <div>
          <div className="eyebrow muted">{t("MESSAGE CHECK")}</div>
          <h2 id="check-heading">{t("Got a suspicious message?")}</h2>
          <p>
            {t(
              "Paste it, or add a screenshot, to see warning signs in its links and wording. It is checked on your device.",
            )}
          </p>
        </div>
        <Link className="btn btn-secondary" to="/check">
          {t("Check a message")} <ArrowRight size={16} />
        </Link>
      </section>
      <section className="how-section" aria-labelledby="how-heading">
        <div className="eyebrow muted" id="how-heading">
          {t("HOW IT WORKS")}
        </div>
        <div className="how-grid">
          {[
            {
              title: t("Enter the conversation"),
              text: t("Realistic scam messages from fictional people."),
            },
            {
              title: t("Respond under pressure"),
              text: t("Each reply changes what the scammer says next."),
            },
            {
              title: t("Review the attack"),
              text: t("See each manipulation tactic and a safer reply."),
            },
          ].map((step, index) => (
            <div className="how-item" key={step.title}>
              <span className="step-number">{index + 1}</span>
              <div>
                <strong>{step.title}</strong>
                <p>{step.text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
