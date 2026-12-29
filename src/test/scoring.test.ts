import { describe, expect, it } from "vitest";
import {
  scenarios,
  bands,
  getScenario,
  type Choice,
  type Decision,
  type Scenario,
} from "@/lib/scenarios";
import {
  currentNode,
  endingFor,
  pressureFor,
  scoreRun,
  tacticResistance,
  type Answer,
  type Run,
  randomScenario,
} from "@/lib/scoring";
function path(scenario: Scenario, choiceId: string): Answer[] {
  const answers: Answer[] = [];
  let id: string | null = "start";
  while (id) {
    const node: Decision | undefined = scenario.nodes[id];
    const choice: Choice | undefined = node?.choices.find((item) => item.id === choiceId);
    if (!choice) throw new Error("Broken scenario path");
    answers.push({ nodeId: id, choiceId });
    id = choice.next;
    if (answers.length > 5) throw new Error("Scenario loop");
  }
  return answers;
}
describe("ScamDrill rules", () => {
  for (const scenario of scenarios) {
    describe(scenario.shortTitle, () => {
      it("has five decisions on safe and risky paths with different conversations and endings", () => {
        const safe = path(scenario, "safe");
        const risky = path(scenario, "risky");
        expect(safe).toHaveLength(5);
        expect(risky).toHaveLength(5);
        expect(safe[1]?.nodeId).not.toBe(risky[1]?.nodeId);
        expect(scenario.nodes[safe[1]?.nodeId ?? ""]?.messages).not.toEqual(
          scenario.nodes[risky[1]?.nodeId ?? ""]?.messages,
        );
        expect(currentNode(scenario, safe)).toBeNull();
        expect(scenario.endings.safe).not.toBe(scenario.endings.risky);
      });
      it("awards 100 for five safe replies, 50 for five uncertain replies, and 0 for five risky replies", () => {
        expect(scoreRun(scenario, path(scenario, "safe"))).toBe(100);
        expect(scoreRun(scenario, path(scenario, "middle"))).toBe(50);
        expect(scoreRun(scenario, path(scenario, "risky"))).toBe(0);
      });
      it("offers two to four replies and valid forward-only branches at every decision", () => {
        for (const node of Object.values(scenario.nodes)) {
          expect(node.choices.length).toBeGreaterThanOrEqual(2);
          expect(node.choices.length).toBeLessThanOrEqual(4);
          for (const choice of node.choices) {
            if (choice.next) expect(scenario.nodes[choice.next]?.step).toBe(node.step + 1);
            else expect(node.step).toBe(5);
          }
        }
      });
      it("never contains real links, phone numbers or payment IDs in scam messages", () => {
        for (const node of Object.values(scenario.nodes))
          for (const message of node.messages)
            expect(message).not.toMatch(/https?:|www\.|\b\d{10}\b|\b1930\b|[\w.-]+@[\w.-]+/i);
      });
      it("keeps pressure bounded and lowers it for safe choices", () => {
        expect(pressureFor(scenario, path(scenario, "safe"))).toBe(0);
        expect(pressureFor(scenario, path(scenario, "risky"))).toBe(6);
        expect(pressureFor(scenario, [])).toBe(1);
      });
      it("rejects invalid branch order and unknown replies", () => {
        expect(currentNode(scenario, [{ nodeId: "2-compliant", choiceId: "safe" }])).toBeNull();
        expect(currentNode(scenario, [{ nodeId: "start", choiceId: "unknown" }])).toBeNull();
      });
    });
  }
  it("maps the six bands in the requested order", () =>
    expect(bands).toEqual(["safe", "greed", "urgency", "fear", "secrecy", "authority"]));
  it("selects safe, mixed and risky endings from resistance scores", () => {
    expect(endingFor(100)).toBe("safe");
    expect(endingFor(80)).toBe("safe");
    expect(endingFor(50)).toBe("mixed");
    expect(endingFor(40)).toBe("mixed");
    expect(endingFor(0)).toBe("risky");
  });
  it("aggregates resistance only from decisions involving each tactic", () => {
    const scenario = getScenario("digital-arrest");
    if (!scenario) throw new Error("Missing digital arrest");
    const makeRun = (choice: string): Run => ({
      id: choice,
      scenarioId: scenario.id,
      answers: path(scenario, choice),
      startedAt: "2026-12-29T00:00:00Z",
      completedAt: "2026-12-29T00:01:00Z",
    });
    const stats = tacticResistance([makeRun("safe"), makeRun("risky")]);
    expect(stats.authority.score).toBe(50);
    expect(stats.authority.encounters).toBe(6);
    expect(stats.greed.encounters).toBe(0);
    expect(stats.greed.score).toBe(0);
  });
});

describe("random drills", () => {
  const all = scenarios.map((scenario) => scenario.id);
  it("offers unplayed drills first, then never repeats the last one", () => {
    expect(randomScenario(all, all.slice(1))).toBe(all[0]);
    for (let i = 0; i < 50; i++) expect(randomScenario(all, all)).not.toBe(all[0]);
  });
});
