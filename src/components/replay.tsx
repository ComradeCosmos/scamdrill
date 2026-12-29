import { type Decision, type Tactic } from "@/lib/scenarios";
import { TacticLabel } from "./brand";
const keywords: Record<Tactic, RegExp> = {
  authority:
    /Inspector Vikram Rao|National Parcel Investigation Unit|supervisor|director|official instructions|authorised|employee profile|selected|approved|normal process/gi,
  urgency:
    /three minutes|two minutes|five minutes|final warning|final clearance|last chance|right now|immediate action|now|quickly|expires|only one place|last chance|within/gi,
  fear: /digital arrest|prohibited items|suspects|suspicious|home|threat|cancel|permanently|lose|last chance|miss/gi,
  secrecy:
    /confidential|do not speak|between us|private|keep quiet|don’t discuss|don't discuss|confidentiality|don’t tell|keep it private|keep this refund private/gi,
  greed: /₹[\d,]+|refund|salary|refundable|incredible|opportunity|unclaimed|returned|reward/gi,
};
function HighlightedMessage({ text, tactics }: { text: string; tactics: Tactic[] }) {
  const matches = tactics
    .flatMap((tactic) =>
      [...text.matchAll(keywords[tactic])].map((match) => ({
        start: match.index,
        end: match.index + match[0].length,
        tactic,
      })),
    )
    .toSorted((a, b) => a.start - b.start || b.end - a.end);
  const parts = [];
  let position = 0;
  for (const match of matches) {
    if (match.start < position) continue;
    if (match.start > position)
      parts.push(<span key={`plain-${position}`}>{text.slice(position, match.start)}</span>);
    parts.push(
      <mark
        key={match.start}
        className={`ink-${match.tactic}`}
        title={match.tactic}
        style={{
          color: `var(--${match.tactic}-ink)`,
          textDecoration: "underline",
          textUnderlineOffset: "4px",
        }}
      >
        {text.slice(match.start, match.end)}
      </mark>,
    );
    position = match.end;
  }
  parts.push(<span key="rest">{text.slice(position)}</span>);
  return <>{parts}</>;
}
export function ReplayCard({
  node,
  chosen,
  points,
}: {
  node: Decision;
  chosen: string;
  points: number;
}) {
  return (
    <article className="replay-card">
      <div className="replay-head">
        <span className="mono">DECISION / 0{node.step}</span>
        <div className="tactics">
          {node.tactics.map((tactic) => (
            <TacticLabel key={tactic} tactic={tactic} />
          ))}
        </div>
      </div>
      {node.messages.map((message) => (
        <blockquote className="replay-message" key={message}>
          <HighlightedMessage text={message} tactics={node.tactics} />
        </blockquote>
      ))}
      <p className="explanation">{node.explanation}</p>
      <div className="answer-review">
        <div>
          <strong className={points === 20 ? "ink-safe" : "muted"}>You chose · {points}/20</strong>
          <p>{chosen}</p>
        </div>
        <div>
          <strong className="ink-safe">Safer reply</strong>
          <p>{node.saferReply}</p>
        </div>
      </div>
    </article>
  );
}
