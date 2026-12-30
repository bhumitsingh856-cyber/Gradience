import { train, split, evaluate, type Config } from "../../algorithms";
self.onmessage = ({ data }: { data: { configs: Config[]; steps: number } }) => {
  self.postMessage(
    data.configs.map((config) => {
      try {
        const [rows, test] = split(config.data, config.seed);
        const c = { ...config, data: rows },
          start = performance.now(),
          f = train(c, data.steps),
          time = performance.now() - start;
        const r = evaluate(c, f),
          t = performance.now();
        test.forEach((p) => r.predict(p));
        const inference = performance.now() - t;
        return {
          run: { config: c, history: [f], cursor: 0 },
          time,
          inference,
          r: { metrics: r.metrics },
          val: { metrics: evaluate(c, f, test).metrics },
        };
      } catch {
        return null;
      }
    }),
  );
};
