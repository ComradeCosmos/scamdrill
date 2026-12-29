import { useI18n } from "./i18n";
import { bands, bandLabels } from "@/lib/scenarios";
export function ColourRule({ className = "" }: { className?: string }) {
  return (
    <div className={`colour-rule ${className}`} aria-hidden="true">
      {bands.map((band) => (
        <span key={band} className={`fill-${band}`} />
      ))}
    </div>
  );
}
export function Logo({ large = false }: { large?: boolean }) {
  return (
    <span className={`logo ${large ? "large" : ""}`}>
      <svg viewBox="0 0 48 56" aria-hidden="true">
        <defs>
          <clipPath id={large ? "shield-large" : "shield-small"}>
            <path d="M3 3H45V29Q45 42 24 53Q3 42 3 29Z" />
          </clipPath>
        </defs>
        <g clipPath={`url(#${large ? "shield-large" : "shield-small"})`}>
          {bands.map((band, index) => (
            <rect
              key={band}
              className={`fill-${band}`}
              x="3"
              y={3 + index * 9}
              width="42"
              height="9"
            />
          ))}
        </g>
      </svg>
      <span>ScamDrill</span>
    </span>
  );
}
export function TacticLabel({ tactic }: { tactic: (typeof bands)[number] }) {
  const { t } = useI18n();
  return (
    <span className={`tactic-label ink-${tactic}`}>
      <span className={`tactic-dot fill-${tactic}`} />
      {t(bandLabels[tactic])}
    </span>
  );
}
