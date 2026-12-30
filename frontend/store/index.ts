import { create } from "zustand";
import { z } from "zod";
import {
  ids,
  type Id,
  type Config,
  type Frame,
  type Params,
  init,
  evaluate,
  next,
  preset,
  isClass,
} from "../algorithms";
export type Run = { config: Config; history: Frame[]; cursor: number };
export const start = (config: Config): Run => ({
  config,
  history: [init(config)],
  cursor: 0,
});
export const current = (run: Run) => run.history[run.cursor];
const finite = z.number().min(-1e8).max(1e8),
  xy = z.object({ x: finite, y: finite });
const config = z.object({
  id: z.enum(ids),
  data: z
    .array(xy.extend({ c: z.number().int().min(0).max(100) }))
    .min(1)
    .max(300),
  seed: z.number().int().min(0).max(2147483647),
  params: z.object({
    rate: z.number().min(0.00001).max(1),
    k: z.number().int().min(1).max(20),
    degree: z.number().int().min(1).max(8),
    lambda: z.number().min(0).max(10),
    threshold: z.number().min(0).max(1),
    eps: z.number().min(0.01).max(10),
    min: z.number().int().min(1).max(30),
    depth: z.number().int().min(1).max(8),
    plus: z.boolean(),
  }),
});
export const validate = (c: Config) => {
  const safe = config.parse(c);
  if (isClass(c.id) && c.data.some((p) => p.c > 1))
    throw Error("Use binary classes 0 and 1.");
  const loss = init(safe).loss;
  if (!Number.isFinite(loss) || loss > 1e12)
    throw Error("Rescale the dataset before training.");
  return safe;
};
export function parseRun(raw: unknown): Run {
  const run = z
    .object({
      version: z.literal(1),
      config,
      history: z
        .array(
          z.object({
            weights: z.array(finite).max(8),
            b: finite,
            centers: z.array(xy).max(20),
            loss: z.number(),
          }),
        )
        .min(1)
        .max(1001),
      cursor: z.number().int().min(0),
    })
    .parse(raw);
  const c = validate(run.config),
    zero = init(c);
  if (run.cursor >= run.history.length)
    throw Error("Invalid history position.");
  for (const f of run.history) {
    if (
      f.weights.length !== zero.weights.length ||
      f.centers.length !== zero.centers.length
    )
      throw Error("Invalid model dimensions.");
    f.loss = evaluate(c, f).loss;
    if (!isFinite(f.loss) || f.loss > 1e12) throw Error("Invalid model loss.");
  }
  return { config: c, history: run.history, cursor: run.cursor };
}
export function makeLab(id: Id) {
  type Lab = {
    run: Run;
    past: Run[];
    future: Run[];
    playing: boolean;
    error: string;
    selected: number;
    variable: string;
    speed: number;
    replace: (run: Run, record?: boolean) => void;
    change: (params: Partial<Params>) => void;
    edit: (patch: Partial<Frame>) => void;
    step: (tick?: boolean) => void;
    undo: (redo?: boolean) => void;
    jump: (cursor: number) => void;
    play: () => void;
    load: (config: Config, record?: boolean) => void;
  };
  return create<Lab>((set, get) => ({
    run: start(preset(id)),
    past: [],
    future: [],
    playing: false,
    error: "",
    selected: 0,
    variable: "w",
    speed: 4,
    replace(run, record = true) {
      set((s) => ({
        run,
        playing: false,
        error: "",
        selected: Math.min(s.selected, run.config.data.length - 1),
        ...(record ? { past: [...s.past.slice(-39), s.run], future: [] } : {}),
      }));
    },
    load(config, record = true) {
      try {
        get().replace(start(validate(config)), record);
      } catch {
        set({
          error:
            "Check the data range, binary labels and parameters. Use 1–300 observations.",
        });
      }
    },
    change(patch) {
      const { run, replace, load } = get(),
        c = { ...run.config, params: { ...run.config.params, ...patch } };
      if (Object.keys(patch).every((x) => ["rate", "threshold"].includes(x)))
        replace({ ...run, config: c });
      else if ("lambda" in patch) {
        const f = { ...current(run) };
        f.loss = evaluate(c, f).loss;
        replace({ config: c, history: [f], cursor: 0 });
      } else load(c);
    },
    edit(patch) {
      const { run, replace } = get(),
        f = { ...current(run), ...patch };
      f.loss = evaluate(run.config, f).loss;
      if (!Number.isFinite(f.loss) || f.loss > 1e12) {
        set({
          error: "Parameter too large. Scale the data or reduce the weight.",
        });
        return;
      }
      replace({ ...run, history: [f], cursor: 0 });
    },
    play() {
      const s = get();
      if (s.playing) {
        set({ playing: false });
        return;
      }
      set({
        playing: true,
        error: "",
        past: [...s.past.slice(-39), s.run],
        future: [],
      });
    },
    step(tick = false) {
      const { run, past } = get();
      if (run.cursor >= 1000) {
        set({
          error: "Reached 1,000 iterations. Restart to train again.",
          playing: false,
        });
        return;
      }
      try {
        const f = next(run.config, current(run)),
          history = [...run.history.slice(0, run.cursor + 1), f];
        set({
          run: { ...run, history, cursor: run.cursor + 1 },
          error: "",
          playing: tick && Math.abs(current(run).loss - f.loss) > 1e-12,
          future: [],
          ...(!tick ? { past: [...past.slice(-39), run] } : {}),
        });
      } catch (e) {
        set({ error: String(e), playing: false });
      }
    },
    jump(cursor) {
      set((s) => ({
        run: {
          ...s.run,
          cursor: Math.max(
            0,
            Math.min(s.run.history.length - 1, Math.floor(cursor)),
          ),
        },
        playing: false,
      }));
    },
    undo(redo = false) {
      const { past, future, run } = get(),
        r = (redo ? future : past).at(-1);
      if (!r) return;
      set({
        run: r,
        selected: 0,
        playing: false,
        error: "",
        past: redo ? [...past, run] : past.slice(0, -1),
        future: redo ? future.slice(0, -1) : [...future, run],
      });
    },
  }));
}
export type Lab = ReturnType<typeof makeLab>;
