import { createFileRoute, Link } from "@tanstack/react-router";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowRight, Pause, Play, X } from "lucide-react";
import { bands, bandLabels } from "@/lib/scenarios";
import { currentNode, pressureFor } from "@/lib/scoring";
import { startAi } from "@/lib/reply-ai";
import { pageHead } from "@/lib/meta";
import { useI18n, usePageTitle } from "@/components/i18n";
import { ReplyWriter } from "@/components/reply-writer";
import { useApp } from "@/components/app-state";
import { TacticLabel } from "@/components/brand";
export const Route = createFileRoute("/drill")({
  validateSearch: (search: Record<string, unknown>): { scenario?: string } =>
    typeof search["scenario"] === "string" ? { scenario: search["scenario"] } : {},
  head: () =>
    pageHead(
      "The drill",
      "Practise replying to a fictional scam. No personal details or real payments. Exit at any time.",
    ),
  component: Drill,
});
function Drill() {
  usePageTitle("The drill");
  const { t, getScenario } = useI18n();
  const { scenario: scenarioId = "digital-arrest" } = Route.useSearch();
  const navigate = Route.useNavigate();
  const { active, ready, start, answer, storageError } = useApp();
  const scenario = getScenario(scenarioId);
  const started = useRef(false);
  const transcript = useRef<HTMLDivElement>(null);
  const choicesRegion = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(0);
  const [writing, setWriting] = useState(false);
  const [paused, setPaused] = useState(false);
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(query.matches);
    setPaused(query.matches);
    const update = () => {
      setReduced(query.matches);
      if (query.matches) setPaused(true);
    };
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);
  useEffect(() => {
    if (ready && scenario && !started.current) {
      started.current = true;
      if (!active || active.scenarioId !== scenario.id) start(scenario.id);
    }
  }, [ready, scenario, active, start]);
  const run = active?.scenarioId === scenarioId ? active : null;
  const nodeId = scenario && run ? currentNode(scenario, run.answers) : null;
  const node = scenario && nodeId ? scenario.nodes[nodeId] : undefined;
  useEffect(() => {
    setShown(0);
  }, [nodeId]);
  useEffect(() => {
    if (!node || paused || shown >= node.messages.length) return;
    const timer = window.setTimeout(
      () => setShown((previous) => previous + 1),
      reduced ? 0 : shown === 0 ? 750 : 1100,
    );
    return () => window.clearTimeout(timer);
  }, [node, shown, paused, reduced]);
  useEffect(() => {
    const element = transcript.current;
    if (element) element.scrollTop = element.scrollHeight;
  }, [shown, nodeId]);
  const replying = !!node && shown >= node.messages.length;
  useEffect(() => {
    if (replying && run && run.answers.length > 0)
      choicesRegion.current
        ?.querySelector<HTMLElement>(".reply-choice, textarea")
        ?.focus({ preventScroll: true });
  }, [replying, nodeId, run]);
  const choose = useCallback(
    (choiceId: string, text?: string) => {
      if (!node || !run || !replying) return;
      const choice = node.choices.find((item) => item.id === choiceId);
      if (!choice) return;
      answer(node.id, choice.id, text);
      if (choice.next === null) {
        void navigate({ to: "/debrief", search: { run: run.id } });
      } else {
        setShown(0);
      }
    },
    [node, run, replying, answer, navigate],
  );
  useEffect(() => {
    const keyboard = (event: KeyboardEvent) => {
      if (event.ctrlKey || event.metaKey || event.altKey || event.repeat) return;
      const target = event.target;
      if (target instanceof HTMLElement && ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName))
        return;
      if (["1", "2", "3", "4"].includes(event.key) && replying && !writing) {
        const choice = node?.choices[Number(event.key) - 1];
        if (choice) {
          event.preventDefault();
          choose(choice.id);
        }
      }
    };
    window.addEventListener("keydown", keyboard);
    return () => window.removeEventListener("keydown", keyboard);
  }, [node, replying, writing, choose]);
  if (!scenario)
    return (
      <div className="empty-state">
        <h1>{t("Drill not found.")}</h1>
        <p>{t("Pick a practice scenario to get started.")}</p>
        <Link className="btn" to="/drills">
          {t("Choose a drill")} <ArrowRight size={16} />
        </Link>
      </div>
    );
  const pressure = run ? pressureFor(scenario, run.answers) : 1;
  const pressureText = t(
    pressure <= 2 ? "Room to think" : pressure <= 4 ? "Pressure building" : "High pressure — pause",
  );
  return (
    <div className="drill-page">
      <div className="drill-toolbar">
        <Link className="exit-btn" to="/drills">
          {t("Exit drill")} <X size={15} />
        </Link>
      </div>
      <div className="drill-title">
        <h1>{scenario.shortTitle}</h1>
        <span className="drill-count">
          {t("Decision")} {node?.step ?? 1} / 5
        </span>
      </div>
      <p className="drill-intro">
        {scenario.intro} {t("Choose a reply, not real information.")}
      </p>
      {storageError && (
        <div className="notice" role="status">
          {t("Your browser isn’t saving progress. You can still practise in this session.")}
        </div>
      )}
      {!ready || !run || !node ? (
        <p role="status">{t("Preparing your safe simulation…")}</p>
      ) : (
        <>
          <div className="chat-window">
            <div className="chat-header">
              <span className="avatar">
                {scenario.sender
                  .split(" ")
                  .filter((word) => /^\p{L}/u.test(word))
                  .slice(0, 2)
                  .map((word) => word[0])
                  .join("")}
              </span>
              <div>
                <strong>{scenario.sender}</strong>
                <p>{scenario.role}</p>
              </div>
            </div>
            <div
              className="chat-transcript"
              ref={transcript}
              role="log"
              aria-live="polite"
              aria-label={t("Simulation conversation")}
            >
              {run.answers.map((entry, index) => {
                const previousNode = scenario.nodes[entry.nodeId];
                const previousChoice = previousNode?.choices.find(
                  (choice) => choice.id === entry.choiceId,
                );
                return (
                  <div key={entry.nodeId} className="contents">
                    {previousNode?.messages.map((message, messageIndex) => (
                      <div className="chat-message" key={`${index}-${messageIndex}`}>
                        <span className="message-who">{scenario.sender}</span>
                        {message}
                      </div>
                    ))}
                    <div className="chat-message user">
                      <span className="message-who">{t("You")}</span>
                      {entry.text ?? previousChoice?.text}
                      {entry.text && previousChoice && (
                        <span className="reply-reading">
                          {t("Read as: {outcome}", {
                            outcome: t(
                              previousChoice.points === 20
                                ? "Safe"
                                : previousChoice.points === 10
                                  ? "Hesitant"
                                  : "Risky",
                            ),
                          })}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
              {node.messages.slice(0, shown).map((message, index) => (
                <div className="chat-message" key={`${node.id}-${index}`}>
                  <span className="message-who">{scenario.sender}</span>
                  {message}
                </div>
              ))}
              {!replying && (
                <div className="typing" role="status">
                  {paused ? (
                    t("Messages paused.")
                  ) : (
                    <>
                      <span className="typing-dots" aria-hidden="true">
                        <span />
                        <span />
                        <span />
                      </span>
                      {t("{name} is typing…", { name: scenario.sender })}
                    </>
                  )}
                </div>
              )}
            </div>
            <div className="pressure-panel">
              <div className="pressure-title">
                <span>
                  {t("Pressure meter")} · {pressure} / 6
                </span>
                <span>{pressureText}</span>
              </div>
              <div
                className="pressure-bands"
                role="meter"
                aria-label={t("Simulation pressure")}
                aria-valuemin={0}
                aria-valuemax={6}
                aria-valuenow={pressure}
                aria-valuetext={`${pressure} / 6, ${pressureText}`}
              >
                {bands.map((band, index) => (
                  <span
                    className={`pressure-band ${index < pressure ? "active" : ""} ${band}`}
                    key={band}
                    title={t(bandLabels[band])}
                  />
                ))}
              </div>
              <div className="legend">
                {bands.map((band) => (
                  <TacticLabel key={band} tactic={band} />
                ))}
              </div>
            </div>
          </div>
          <div className="reply-panel" ref={choicesRegion}>
            <div className="reply-title">
              <strong>
                {replying ? t("What do you say?") : t("Take a breath. You’re in control.")}
              </strong>
              {!writing && <span>{t("Use keys 1–3 or choose a reply")}</span>}
            </div>
            <div className="reply-modes" role="group" aria-label={t("Choose how to reply")}>
              <button aria-pressed={!writing} onClick={() => setWriting(false)}>
                {t("Ready-made replies")}
              </button>
              <button
                aria-pressed={writing}
                onClick={() => {
                  startAi();
                  setWriting(true);
                }}
              >
                {t("Write your own")}
                <small>{t("Uses AI. Downloads about 55 MB once.")}</small>
              </button>
            </div>
            {replying && writing && <ReplyWriter key={nodeId} onReply={choose} />}
            {replying && !writing && (
              <div className="reply-choices" aria-label={t("Reply choices")}>
                {node.choices.map((choice, index) => (
                  <button
                    className="reply-choice"
                    key={choice.id}
                    onClick={() => choose(choice.id)}
                  >
                    <span className="reply-key" aria-hidden="true">
                      {index + 1}
                    </span>
                    {choice.text}
                  </button>
                ))}
              </div>
            )}
            <div className="drill-controls">
              <button className="text-button" onClick={() => setPaused((value) => !value)}>
                {paused ? (
                  <Play size={11} className="inline mr-1" />
                ) : (
                  <Pause size={11} className="inline mr-1" />
                )}
                {paused ? t("Resume timed messages") : t("Pause timed messages")}
              </button>
              {!replying && (
                <button className="text-button" onClick={() => setShown((value) => value + 1)}>
                  {t("Show next message")}
                </button>
              )}
              <span>{t("No real money or personal details involved.")}</span>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
