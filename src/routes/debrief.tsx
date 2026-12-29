import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, ShieldCheck } from "lucide-react";
import { useApp } from "@/components/app-state";
import { ReplayCard } from "@/components/replay";
import { bands, getScenario } from "@/lib/scenarios";
import { endingFor, scoreRun } from "@/lib/scoring";
import { pageHead } from "@/lib/meta";
import { TacticLabel } from "@/components/brand";
export const Route = createFileRoute("/debrief")({
  validateSearch: (search: Record<string, unknown>): { run?: string } =>
    typeof search["run"] === "string" ? { run: search["run"] } : {},
  head: () =>
    pageHead(
      "Your debrief",
      "See your resistance score, replay your decisions, and learn the manipulation tactics behind the messages.",
    ),
  component: Debrief,
});
function Debrief() {
  const { run: runId } = Route.useSearch();
  const { history, ready, start, storageError } = useApp();
  const run = runId ? history.find((item) => item.id === runId) : history[0];
  const scenario = run && getScenario(run.scenarioId);
  if (!ready)
    return (
      <div className="page-heading">
        <p role="status">Loading your debrief…</p>
      </div>
    );
  if (!run || !scenario)
    return (
      <div className="empty-state">
        <ShieldCheck size={38} />
        <h2>No debrief yet.</h2>
        <p>
          {runId
            ? "That drill isn’t saved on this device. Complete a new drill to see your decisions and safer replies."
            : "Finish a drill to see your score, the tactics at play, and what you can do differently."}
        </p>
        <Link className="btn" to="/">
          Choose a drill <ArrowRight size={16} />
        </Link>
      </div>
    );
  const score = scoreRun(scenario, run.answers);
  const ending = endingFor(score);
  return (
    <div className="page-content">
      <div className="page-heading">
        <div className="eyebrow muted">POST-INCIDENT REVIEW</div>
        <h1>Debrief</h1>
        <p>
          {scenario.shortTitle} · 5 decisions ·{" "}
          {new Date(run.completedAt ?? run.startedAt).toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric",
          })}
        </p>
      </div>
      <div className="score-banner">
        <div className="score-number">
          <span
            className={
              ending === "safe" ? "ink-safe" : ending === "mixed" ? "ink-greed" : "ink-fear"
            }
          >
            {score}
          </span>
          <span className="score-total">out of 100</span>
        </div>
        <div>
          <div className="eyebrow muted">RESISTANCE SCORE</div>
          <h2>
            {ending === "safe"
              ? "You held the line."
              : ending === "mixed"
                ? "Partly resisted."
                : "You were manipulated."}
          </h2>
          <p>{scenario.endings[ending]}</p>
        </div>
      </div>
      <p className="muted text-sm">
        A practice score, not a judgment. Each reply earns 0, 10, or 20 points. No real contact or
        payment occurred.
      </p>
      {storageError && (
        <div className="notice" role="status">
          This debrief may not survive a reload because your browser isn’t saving progress.
        </div>
      )}
      <div className="page-actions">
        <Link
          className="btn"
          to="/drill"
          search={{ scenario: scenario.id }}
          onClick={() => start(scenario.id)}
        >
          Try this drill again <ArrowRight size={16} />
        </Link>
        <Link className="btn btn-secondary" to="/progress">
          Your progress
        </Link>
        <Link className="btn btn-secondary" to="/">
          Other drills
        </Link>
      </div>
      <div className="section-head">
        <div>
          <div className="eyebrow muted">ATTACK ANALYSIS</div>
          <h2>The conversation, decoded</h2>
        </div>
      </div>
      <p className="muted text-sm">
        Underlined phrases reveal manipulation tactics. Review your reply beside a safer
        alternative.
      </p>
      <div className="legend">
        {bands.map((band) => (
          <TacticLabel key={band} tactic={band} />
        ))}
      </div>
      <div className="replay">
        {run.answers.map((entry) => {
          const node = scenario.nodes[entry.nodeId];
          const choice = node?.choices.find((item) => item.id === entry.choiceId);
          return node && choice ? (
            <ReplayCard key={node.id} node={node} chosen={choice.text} points={choice.points} />
          ) : null;
        })}
      </div>
      <div className="notice">
        Does this conversation feel familiar?{" "}
        <Link className="text-button" to="/help">
          Get calm, practical help →
        </Link>
      </div>
    </div>
  );
}
