import { useEffect, useState } from "react";
import type { Config } from "@/algorithms";
import type { Run } from "@/store";
type Scores = { metrics: Record<string, number> };
type Result = {
  run: Run;
  time: number;
  inference: number;
  r: Scores;
  val: Scores;
} | null;
export function useFits(configs: Config[], steps: number) {
  const [snapshot, set] = useState<{
    configs: Config[];
    steps: number;
    results: Result[];
  }>();
  useEffect(() => {
    if (!configs.length) return;
    const worker = new Worker(new URL("./fit.worker.ts", import.meta.url));
    worker.onmessage = (e) => set({ configs, steps, results: e.data });
    worker.onerror = () =>
      set({ configs, steps, results: configs.map(() => null) });
    const timer = setTimeout(() => worker.postMessage({ configs, steps }), 80);
    return () => {
      clearTimeout(timer);
      worker.terminate();
    };
  }, [configs, steps]);
  return snapshot?.configs === configs && snapshot.steps === steps
    ? snapshot.results
    : undefined;
}
