import { getScenario, tactics, type Choice, type Scenario, type Tactic } from "./scenarios";
export interface Answer {
  nodeId: string;
  choiceId: string;
  /** What the person typed, if they wrote their own reply. */
  text?: string | undefined;
}
export interface Run {
  id: string;
  scenarioId: string;
  answers: Answer[];
  startedAt: string;
  completedAt: string | null;
}
export function scoreRun(scenario: Scenario, answers: Answer[]): number {
  const total = answers.reduce(
    (sum, answer) =>
      sum +
      (scenario.nodes[answer.nodeId]?.choices.find((choice) => choice.id === answer.choiceId)
        ?.points ?? 0),
    0,
  );
  return Math.min(100, Math.max(0, total));
}
export function endingFor(score: number): "safe" | "mixed" | "risky" {
  return score >= 80 ? "safe" : score >= 40 ? "mixed" : "risky";
}
export function currentNode(scenario: Scenario, answers: Answer[]): string | null {
  let nodeId: string | null = "start";
  for (const answer of answers) {
    if (answer.nodeId !== nodeId || nodeId === null) return null;
    const choice: Choice | undefined = scenario.nodes[nodeId]?.choices.find(
      (item) => item.id === answer.choiceId,
    );
    if (!choice) return null;
    nodeId = choice.next;
  }
  return nodeId;
}
export function pressureFor(scenario: Scenario, answers: Answer[]): number {
  return Math.min(
    6,
    Math.max(
      0,
      answers.reduce((pressure, answer) => {
        const points =
          scenario.nodes[answer.nodeId]?.choices.find((choice) => choice.id === answer.choiceId)
            ?.points ?? 0;
        return pressure + (points === 20 ? -1 : points === 10 ? 1 : 2);
      }, 1),
    ),
  );
}
export function tacticResistance(
  runs: Run[],
): Record<Tactic, { score: number; encounters: number }> {
  const result: Record<Tactic, { score: number; encounters: number }> = {
    greed: { score: 0, encounters: 0 },
    urgency: { score: 0, encounters: 0 },
    fear: { score: 0, encounters: 0 },
    secrecy: { score: 0, encounters: 0 },
    authority: { score: 0, encounters: 0 },
  };
  for (const tactic of tactics) {
    let earned = 0;
    let encounters = 0;
    for (const run of runs) {
      const scenario = getScenario(run.scenarioId);
      for (const answer of run.answers) {
        const node = scenario?.nodes[answer.nodeId];
        const choice = node?.choices.find((item) => item.id === answer.choiceId);
        if (node?.tactics.includes(tactic) && choice) {
          earned += choice.points;
          encounters++;
        }
      }
    }
    result[tactic] = {
      score: encounters ? Math.round((earned / (encounters * 20)) * 100) : 0,
      encounters,
    };
  }
  return result;
}
/** Picks a drill at random, favouring ones not played yet and never repeating the last one. */
export function randomScenario(ids: string[], played: string[]): string {
  const fresh = ids.filter((id) => !played.includes(id));
  const pool = fresh.length ? fresh : ids.filter((id) => id !== played[0]);
  return pool[Math.floor(Math.random() * pool.length)] ?? ids[0] ?? "";
}
