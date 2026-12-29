import { useId } from "react";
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
const crest =
  "M32 2C24.5 7.5 15 10.5 4 11V34C4 51.5 15 63.5 32 70C49 63.5 60 51.5 60 34V11C49 10.5 39.5 7.5 32 2Z";
const field =
  "M32 8.5C25.5 12.6 18 15 9.5 15.7V34C9.5 48.3 18 58.3 32 64C46 58.3 54.5 48.3 54.5 34V15.7C46 15 38.5 12.6 32 8.5Z";
/** The lower bands are deeper because the shield narrows towards its point. */
const bandEdges = [8, 18, 26, 34, 42, 51, 65];

export function Shield({ className, check = false }: { className?: string; check?: boolean }) {
  const id = useId();
  return (
    <svg className={className} viewBox="0 0 64 72" aria-hidden="true">
      <clipPath id={id}>
        <path d={field} />
      </clipPath>
      <path d={crest} fill="var(--foreground)" />
      <path d={field} fill="var(--background)" stroke="var(--background)" strokeWidth="2.5" />
      <g clipPath={`url(#${id})`}>
        {bands.map((band, index) => {
          const top = bandEdges[index] ?? 0;
          return (
            <rect
              key={band}
              className={`fill-${band}`}
              x="8"
              y={top}
              width="48"
              height={(bandEdges[index + 1] ?? top) - top + 0.2}
            />
          );
        })}
        {/* A shaded half gives the crest a folded edge. */}
        <rect x="32" y="0" width="32" height="72" fill="#000" opacity="0.2" />
      </g>
      {check && (
        <path
          d="M21 35.5L29 43.5L44 27"
          fill="none"
          stroke="var(--foreground)"
          strokeWidth="5"
          strokeLinecap="square"
          strokeLinejoin="miter"
        />
      )}
    </svg>
  );
}
export function Logo() {
  return (
    <span className="logo">
      <Shield />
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
