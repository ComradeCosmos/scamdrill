import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { z } from "zod";
import { maxReplyLength } from "@/lib/reply";
import { getScenario } from "@/lib/scenarios";
import { currentNode, type Run } from "@/lib/scoring";
// Without this, zod tries to build code from text, which the security policy blocks.
z.config({ jitless: true });
const key = "scamdrill-progress-v1";
const runSchema = z.object({
  id: z.string(),
  scenarioId: z.string(),
  answers: z
    .array(
      z.object({
        nodeId: z.string(),
        choiceId: z.string(),
        text: z.string().max(maxReplyLength).optional(),
      }),
    )
    .max(5),
  startedAt: z.string(),
  completedAt: z.string().nullable(),
});
const savedSchema = z.object({
  history: z.array(runSchema).max(100),
  active: runSchema.nullable(),
});
interface State {
  history: Run[];
  active: Run | null;
  ready: boolean;
  storageError: boolean;
  start: (id: string) => void;
  answer: (nodeId: string, choiceId: string, text?: string) => void;
  clear: () => void;
}
const AppContext = createContext<State | null>(null);
function validRun(run: Run): boolean {
  const scenario = getScenario(run.scenarioId);
  if (!scenario) return false;
  let prefix: Run["answers"] = [];
  for (const answer of run.answers) {
    if (
      currentNode(scenario, prefix) !== answer.nodeId ||
      !scenario.nodes[answer.nodeId]?.choices.some((choice) => choice.id === answer.choiceId)
    )
      return false;
    prefix = [...prefix, answer];
  }
  return run.completedAt
    ? run.answers.length === 5 && currentNode(scenario, prefix) === null
    : run.answers.length < 5;
}
export function AppProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<{ history: Run[]; active: Run | null }>({
    history: [],
    active: null,
  });
  const [ready, setReady] = useState(false);
  const [storageError, setStorageError] = useState(false);
  useEffect(() => {
    try {
      const raw = localStorage.getItem(key);
      if (raw) {
        const result = savedSchema.safeParse(JSON.parse(raw));
        if (result.success)
          setData({
            history: result.data.history.filter(validRun),
            active: result.data.active && validRun(result.data.active) ? result.data.active : null,
          });
        else setStorageError(true);
      }
    } catch {
      setStorageError(true);
    }
    setReady(true);
  }, []);
  useEffect(() => {
    if (ready) {
      try {
        localStorage.setItem(key, JSON.stringify(data));
      } catch {
        setStorageError(true);
      }
    }
  }, [data, ready]);
  function start(id: string) {
    if (getScenario(id))
      setData((previous) => ({
        ...previous,
        active: {
          id: crypto.randomUUID(),
          scenarioId: id,
          answers: [],
          startedAt: new Date().toISOString(),
          completedAt: null,
        },
      }));
  }
  function answer(nodeId: string, choiceId: string, text?: string) {
    const completedAt = new Date().toISOString();
    setData((previous) => {
      const active = previous.active;
      const scenario = active && getScenario(active.scenarioId);
      if (
        !active ||
        !scenario ||
        currentNode(scenario, active.answers) !== nodeId ||
        !scenario.nodes[nodeId]?.choices.some((choice) => choice.id === choiceId)
      )
        return previous;
      const answers = [...active.answers, text ? { nodeId, choiceId, text } : { nodeId, choiceId }];
      const done = currentNode(scenario, answers) === null;
      const run = { ...active, answers, completedAt: done ? completedAt : null };
      return {
        active: done ? null : run,
        history: done ? [run, ...previous.history].slice(0, 100) : previous.history,
      };
    });
  }
  function clear() {
    setData({ history: [], active: null });
  }
  return (
    <AppContext.Provider value={{ ...data, ready, storageError, start, answer, clear }}>
      {children}
    </AppContext.Provider>
  );
}
export function useApp() {
  const context = useContext(AppContext);
  if (!context) throw new Error("AppProvider is required");
  return context;
}
