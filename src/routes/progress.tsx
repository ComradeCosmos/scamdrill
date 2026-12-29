import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowRight, ChartNoAxesColumnIncreasing, Trash2 } from "lucide-react";
import { useApp } from "@/components/app-state";
import { TacticLabel } from "@/components/brand";
import { getScenario, tactics } from "@/lib/scenarios";
import { scoreRun, tacticResistance } from "@/lib/scoring";
import { pageHead } from "@/lib/meta";
export const Route = createFileRoute("/progress")({
  head: () =>
    pageHead(
      "Your progress",
      "Track resistance to authority, urgency, fear, secrecy and greed. Your drill history is saved only on this device.",
    ),
  component: Progress,
});
function Progress() {
  const { history, ready, storageError, clear } = useApp();
  const [confirm, setConfirm] = useState(false);
  const resistance = tacticResistance(history);
  return (
    <div className="page-content">
      <div className="page-heading">
        <div className="eyebrow muted">TRAINING RECORD</div>
        <h1>Your resistance</h1>
        <p>
          See which tactics you resist and which ones still work on you. Your progress stays on this
          device.
        </p>
      </div>
      {storageError && (
        <div className="notice" role="status">
          Your browser isn’t saving progress. History is available only for this session.
        </div>
      )}
      {!ready ? (
        <p role="status">Loading your progress…</p>
      ) : (
        <>
          {history.length === 0 && (
            <div className="empty-state">
              <ChartNoAxesColumnIncreasing size={40} />
              <h2>No drills completed</h2>
              <p>
                Try one to discover which tactics you resist and where a little practice could help.
              </p>
              <Link className="btn" to="/">
                Choose your first drill <ArrowRight size={16} />
              </Link>
            </div>
          )}
          <div className="section-head">
            <div>
              <div className="eyebrow muted">BY TACTIC</div>
              <h2>Resistance by tactic</h2>
            </div>
            <p>
              {history.length} completed {history.length === 1 ? "drill" : "drills"}
            </p>
          </div>
          <div className="resistance-grid">
            {tactics.map((tactic) => (
              <div className="resistance-item" key={tactic}>
                <div className="resistance-top">
                  <TacticLabel tactic={tactic} />
                  <strong>
                    {resistance[tactic].encounters ? `${resistance[tactic].score}%` : "—"}
                  </strong>
                </div>
                <div
                  className="progress-track"
                  role="progressbar"
                  aria-label={`${tactic} resistance`}
                  aria-valuenow={resistance[tactic].score}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuetext={
                    resistance[tactic].encounters
                      ? `${resistance[tactic].score} percent resistance`
                      : "Not practised yet"
                  }
                >
                  <span
                    className={`fill-${tactic}`}
                    style={{ width: `${resistance[tactic].score}%` }}
                  />
                </div>
                <p>
                  {resistance[tactic].encounters
                    ? `${resistance[tactic].encounters} decisions involving ${tactic}`
                    : "Not practised yet. Complete a drill to see your resistance."}
                </p>
              </div>
            ))}
          </div>
          <h2>Past drills</h2>
          {history.length === 0 ? (
            <p className="muted mt-4">
              Your completed drills will appear here, with a debrief you can revisit.
            </p>
          ) : (
            <>
              {history.map((run) => {
                const scenario = getScenario(run.scenarioId);
                return scenario ? (
                  <article className="history-item" key={run.id}>
                    <div>
                      <strong>{scenario.shortTitle}</strong>
                      <p>
                        {new Date(run.completedAt ?? run.startedAt).toLocaleString("en-IN", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}{" "}
                        · 5 decisions
                      </p>
                    </div>
                    <div className="history-right">
                      <span>
                        {scoreRun(scenario, run.answers)}
                        <small className="muted text-xs font-sans">/100</small>
                      </span>
                      <Link to="/debrief" search={{ run: run.id }}>
                        Debrief →
                      </Link>
                    </div>
                  </article>
                ) : null;
              })}
              <div className="notice">
                Scores reflect the replies you chose across all saved drills, not a guarantee of
                protection. This device keeps your 100 most recent drills.
              </div>
              {confirm ? (
                <div className="notice" role="alert">
                  <p>Delete all past drills and your current drill? This cannot be undone.</p>
                  <div className="page-actions">
                    <button className="btn btn-secondary" onClick={() => setConfirm(false)}>
                      Keep my progress
                    </button>
                    <button
                      className="btn"
                      onClick={() => {
                        clear();
                        setConfirm(false);
                      }}
                    >
                      Delete all progress
                    </button>
                  </div>
                </div>
              ) : (
                <button className="text-button" onClick={() => setConfirm(true)}>
                  <Trash2 size={12} className="inline mr-2" />
                  Clear progress on this device
                </button>
              )}
            </>
          )}
        </>
      )}
    </div>
  );
}
