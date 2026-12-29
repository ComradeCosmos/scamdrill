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
/** Each band covers a sixth of the crest, so the end bands are taller where it narrows. */
const bandEdges = [2, 16.8, 25.4, 34.1, 43, 52.6, 70];

export function Shield({ className, check = false }: { className?: string; check?: boolean }) {
  const id = useId();
  return (
    <svg className={className} viewBox="0 0 64 72" aria-hidden="true">
      <clipPath id={id}>
        <path d={crest} />
      </clipPath>
      <g clipPath={`url(#${id})`}>
        {bands.map((band, index) => {
          const top = bandEdges[index] ?? 0;
          return (
            <rect
              key={band}
              className={`shield-band fill-${band}`}
              x="4"
              y={top}
              width="56"
              height={(bandEdges[index + 1] ?? top) - top + 0.2}
            />
          );
        })}
        {check && (
          <g className="shield-scan">
            <linearGradient id={`${id}-glow`} x2="0" y2="1">
              <stop offset="0" stopColor="currentColor" stopOpacity="0" />
              <stop offset="1" stopColor="currentColor" stopOpacity="0.6" />
            </linearGradient>
            <rect x="0" y="-20" width="64" height="20" fill={`url(#${id}-glow)`} />
            <rect x="0" y="0" width="64" height="2" fill="currentColor" />
          </g>
        )}
      </g>
      {check && (
        <path
          className="shield-tick"
          pathLength="1"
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
