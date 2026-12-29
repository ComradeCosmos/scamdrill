import { useEffect, useRef, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  BadgeCheck,
  BriefcaseBusiness,
  Clock3,
  Gift,
  Landmark,
  LockKeyhole,
  Package,
  ShieldCheck,
  Shuffle,
  TrendingUp,
  Users,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import { Shield } from "@/components/brand";
import type { Scenario } from "@/lib/scenarios";
import { randomScenario } from "@/lib/scoring";
import { pageHead } from "@/lib/meta";
import { useI18n, usePageTitle } from "@/components/i18n";
import { useApp } from "@/components/app-state";
export const Route = createFileRoute("/drills")({
  head: () =>
    pageHead(
      "Practise your instincts",
      "A safe place to practise resisting scams. Realistic drills. No real money, no personal details, no risk.",
    ),
  component: Home,
});
const icons: Record<Scenario["icon"], LucideIcon> = {
  police: ShieldCheck,
  refund: Wallet,
  job: BriefcaseBusiness,
  bank: Landmark,
  parcel: Package,
  prize: Gift,
  family: Users,
  invest: TrendingUp,
};
/** True once the element has been on screen, so its animation is not missed below the fold. */
function useSeen<T extends Element>() {
  const ref = useRef<T>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    if (!ref.current) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        setSeen(true);
        observer.disconnect();
      },
      { threshold: 0.35 },
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);
  return [ref, seen] as const;
}
function PosterShield() {
  const { t } = useI18n();
  const [ref, seen] = useSeen<HTMLDivElement>();
  return (
    <div
      ref={ref}
      className={`hero-art ${seen ? "seen" : ""}`}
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
      <Shield className="hero-shield" check />
      <div className="art-caption">
        <strong>{t("Train the human firewall.")}</strong>
        <span>{t("PAUSE. QUESTION. PROTECT.")}</span>
      </div>
    </div>
  );
}
function Home() {
  usePageTitle("Practise your instincts");
  const { t, scenarios } = useI18n();
  const { ready, start, active, history } = useApp();
  const navigate = Route.useNavigate();
  function startRandom() {
    const next = randomScenario(
      scenarios.map((scenario) => scenario.id),
      history.map((run) => run.scenarioId),
    );
    start(next);
    void navigate({ to: "/drill", search: { scenario: next } });
  }
  return (
    <div className="page-content home-page">
      <section className="hero">
        <div>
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
          <button className="btn btn-secondary hero-random" disabled={!ready} onClick={startRandom}>
            <Shuffle size={16} /> {t("Random drill")}
          </button>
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
          <p>{t("{count} scenarios, 5 decisions each", { count: scenarios.length })}</p>
        </div>
        <div className="scenario-grid">
          {scenarios.map((scenario, index) => {
            const Icon = icons[scenario.icon];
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
          <article className="scenario-card random-card">
            <div className="card-top">
              <span className="card-icon">
                <Shuffle size={22} strokeWidth={1.6} />
              </span>
            </div>
            <h3>{t("Random drill")}</h3>
            <p>{t("Real scams don’t announce themselves. Face one without knowing which.")}</p>
            <button className="card-link" disabled={!ready} onClick={startRandom}>
              {t("Surprise me")} <ArrowRight size={16} />
            </button>
          </article>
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
