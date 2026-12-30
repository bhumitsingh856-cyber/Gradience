import { evaluate, type Config, type Frame } from "../../algorithms";
self.onmessage = ({
  data,
}: {
  data: {
    config: Config;
    frame: Frame;
    range: number;
    x: number;
    y: number;
    seq: number;
  };
}) => {
  const { config, frame, x, y, range, seq } = data;
  const predict = evaluate(config, frame).predict;
  const values = new Float32Array(80 * 48);
  for (let i = 0; i < values.length; i++)
    values[i] = predict({
      x: x + range * (((i % 80) + 0.5) / 40 - 1),
      y: y + range * (1 - (Math.floor(i / 80) + 0.5) / 24),
    });
  self.postMessage({ values, seq, threshold: config.params.threshold });
};
