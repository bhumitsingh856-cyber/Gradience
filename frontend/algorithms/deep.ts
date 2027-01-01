export const activations = [
  "ReLU",
  "Leaky ReLU",
  "PReLU",
  "ELU",
  "Sigmoid",
  "Tanh",
  "GELU",
  "SiLU",
  "Identity",
];
const sigmoid = (x: number) => 1 / (1 + Math.exp(-x));
export function activate(x: number, mode: number) {
  const a = Math.abs(x),
    t = 1 / (1 + 0.2316419 * a);
  const tail =
    (Math.exp((-a * a) / 2) / Math.sqrt(2 * Math.PI)) *
    t *
    (0.31938153 +
      t *
        (-0.356563782 +
          t * (1.781477937 + t * (-1.821255978 + t * 1.330274429))));
  return [
    Math.max(0, x),
    Math.max(0.1 * x, x),
    Math.max(0.25 * x, x),
    x >= 0 ? x : Math.expm1(x),
    sigmoid(x),
    Math.tanh(x),
    x * (x < 0 ? tail : 1 - tail),
    x * sigmoid(x),
    x,
  ][mode];
}
const slope = (x: number, m: number) =>
  x === 0 && m < 3
    ? [0, 0.1, 0.25][m]
    : (activate(x + 0.00001, m) - activate(x - 0.00001, m)) / 0.00002;
const sum = (a: number[]) => a.reduce((x, y) => x + y, 0);
const seq = (n: number, f: (i: number) => number) =>
  Array.from({ length: n }, (_, i) => f(i));
export const fmt = (x: number) =>
  Math.abs(x) > 99999 || (Math.abs(x) > 0 && Math.abs(x) < 0.0001)
    ? x.toExponential(2)
    : String(+x.toFixed(4));
export type Frame = {
  trace?: Trace;
  cursor?: number;
  tokens?: string[];
  cursorToken?: number;
  tiles?: number[];
  labels: string[];
  values: number[];
  caption: string;
  grid?: number[][];
  hot?: number[];
  layers?: number[][];
  links?: number[][][];
  active?: number;
  lines?: number[][];
};
export function network(
  x: number,
  width: number,
  depth: number,
  m: number,
  k: number,
): Frame {
  const layers = [[x, 1]],
    links: number[][][] = [],
    zs: number[][] = [];
  for (let l = 0; l <= depth; l++) {
    const prev = layers[l],
      n = l === depth ? 1 : width;
    const w = Array.from({ length: n }, (_, i) =>
      seq(
        prev.length,
        (j) => Math.sin((l + 1) * 3 + i * 4 + j + 1) / Math.sqrt(prev.length),
      ),
    );
    links.push(w);
    const z = w.map(
      (r, i) => sum(r.map((v, j) => v * prev[j])) + 0.1 * (i + 1),
    );
    zs.push(z);
    layers.push(z.map((v) => (l === depth ? v : activate(v, m))));
  }
  const p = layers.at(-1)![0],
    loss = (p - 1) ** 2;
  let g = [2 * (p - 1)];
  const grad = [g];
  for (let l = depth; l > 0; l--) {
    g = zs[l - 1].map(
      (z, i) => slope(z, m) * sum(links[l].map((r, j) => r[i] * g[j])),
    );
    grad.unshift(g);
  }
  const phase = k % (2 * (depth + 1) + 1),
    back = phase > depth + 1,
    active = back ? 2 * (depth + 1) + 1 - phase : phase;
  const values = back ? grad[active - 1] : layers[active];
  return {
    layers,
    links,
    active,
    values,
    labels: values.map((_, i) => (back ? "∂L/∂z" : "Signal ") + (i + 1)),
    caption:
      (back ? "Backward · local gradients" : "Forward · activations") +
      " at layer " +
      active +
      ". Fixed weights, bias 0.1 × unit number, linear output " +
      fmt(p) +
      ", target 1, squared error " +
      fmt(loss) +
      ". Second input stays 1. Line color shows weight sign and thickness shows magnitude.",
  };
}
export function optimize(rate: number, n: number, warm: boolean) {
  return Array.from({ length: 7 }, (_, j) => trajectory(j, rate, n, warm).path);
}
const rules = [
  "gd",
  "momentum",
  "nesterov",
  "adagrad",
  "rmsprop",
  "adam",
  "adamw",
  "stochastic",
  "minibatch",
];
export function trajectory(
  j: number,
  rate: number,
  n: number,
  warm = false,
  initial = 3,
  rho = 0.99,
) {
  let g = 0,
    d = 0;

  let w = initial,
    v = 0,
    s = 0;
  const path = [w];
  for (let i = 1; i <= n; i++) {
    const sign = i % 2 ? -1 : 1;
    g =
      j === 8
        ? (2 * (w - sign * 2) + 2 * w) / 2
        : 2 * (w - (j === 7 ? sign : 0));
    const a = rate * (warm ? Math.min(1, i / 4) * Math.min(1, 8 / i) : 1);
    d = g;
    if (j === 1 || j === 2) {
      v = 0.9 * v + g;
      d = j === 1 ? v : g + 0.9 * v;
    }
    if (j === 3 || j === 4) {
      s = j === 3 ? s + g * g : rho * s + (1 - rho) * g * g;
      d = g / (Math.sqrt(s) + 1e-8);
    }
    if (j === 5 || j === 6) {
      v = 0.9 * v + 0.1 * g;
      s = 0.999 * s + 0.001 * g * g;
      d =
        v / (1 - 0.9 ** i) / (Math.sqrt(s / (1 - 0.999 ** i)) + 1e-8) +
        (j === 6 ? 0.1 * w : 0);
    }
    w -= a * d;
    path.push(w);
  }
  return { path, g, d, v, s };
}
export function gateCell(x: number, h: number, c: number, weight: number) {
  const f = sigmoid(weight * x - h),
    i = sigmoid(x + h),
    candidate = Math.tanh(2 * h),
    o = sigmoid(h - x);
  const retained = f * c,
    write = i * candidate,
    cell = retained + write;
  return {
    f,
    i,
    candidate,
    o,
    retained,
    write,
    cell,
    hidden: o * Math.tanh(cell),
  };
}
export function simulate(
  sim: string,
  k: number,
  v: number,
  m: number,
  width: number,
  depth: number,
): Frame {
  if (controls[sim]) return lessonFrame(sim, k % (controls[sim][5] + 1), v);
  const frame = (
    names: string,
    values: number[],
    caption: string,
    extra: Partial<Frame> = {},
  ): Frame => ({ labels: names.split("|"), values, caption, ...extra });
  const grid = (a: number[], cols: number) =>
    Array.from({ length: a.length / cols }, (_, i) =>
      a.slice(i * cols, (i + 1) * cols),
    );
  const x = v,
    step = k % 6;
  switch (sim) {
    case "network":
      return network(x, width, depth, m, k);
    case "tensor": {
      const a = [1, 2, 3, 4, 5, 6],
        b = [1, 4, 2, 5, 3, 6],
        i = m === 1 ? (step % 3) * 2 + Math.floor(step / 3) : step;
      return frame(
        "Original|Result",
        [a[step], m === 2 ? a[step] + v : a[step]],
        [
          "Reshape 2 × 3 to 3 × 2 in row order.",
          "Transpose swaps the axes.",
          "Broadcast one offset across every row.",
          "Flip each row horizontally.",
        ][m],
        {
          grid: [
            ...grid(a, 3),
            ...(m === 3
              ? grid([3, 2, 1, 6, 5, 4], 3)
              : m === 2
                ? grid(
                    a.map((t) => t + v),
                    3,
                  )
                : grid(m === 1 ? b : a, 2)),
          ],
          hot: [step, 6 + (m === 3 ? step + 2 - 2 * (step % 3) : i)],
        },
      );
    }
    case "matrix": {
      const a = [
          [2, 3],
          [1, 4],
        ],
        b = [
          [v, 2, 0],
          [1, 3, 1],
        ],
        i = Math.floor(step / 3),
        j = step % 3;
      const p = a[i][0] * b[0][j],
        q = a[i][1] * b[1][j];
      return frame(
        "Product 1|Product 2|Sum",
        [p, q, p + q],
        "A above B above A × B. Row " +
          (i + 1) +
          " meets column " +
          (j + 1) +
          ". " +
          p +
          " + " +
          q +
          " = " +
          (p + q),
        {
          grid: [
            ...a,
            ...b,
            ...a.map((r) => b[0].map((t, c) => r[0] * t + r[1] * b[1][c])),
          ],
          hot: [2 * i, 2 * i + 1, 4 + j, 7 + j, 10 + step],
        },
      );
    }
    case "graph": {
      const w = 2 * (1 - 0.1 * x * x) ** Math.floor(k / 6),
        z = w * x,
        d = 2 * z * x;
      return frame(
        "Input|Weight|Product|Loss|∂L/∂z|∂L/∂w",
        [x, w, z, z * z, 2 * z, d],
        [
          "Read x",
          "Read w",
          "Multiply x by w",
          "Square z",
          "Reverse through square",
          "Multiply by x",
        ][step] +
          ". Next weight = w − 0.05 × gradient = " +
          fmt(w - 0.05 * d) +
          ".",
        { layers: [[x, w], [z], [z * z]], active: [0, 0, 1, 2, 1, 0][step] },
      );
    }
    case "activation": {
      const u = x + (k % 17) * 0.25;
      return frame(
        "Output|Slope|ReLU",
        [activate(u, m), slope(u, m), activate(u, 0)],
        "Input " +
          fmt(u) +
          ". Mint shows the selected function. Amber shows ReLU. Slopes use central differences away from kinks. PReLU slope fixed at 0.25.",
        {
          lines: [m, 0].map((j) => seq(81, (i) => activate(i / 10 - 4, j))),
          active: Math.max(0, Math.min(80, Math.round((u + 4) * 10))),
        },
      );
    }
    case "softmax":
    case "attention": {
      const att = sim === "attention",
        i = k % 3,
        t = att ? 1 : v;
      const scores = att
        ? [
            [1, v, 0],
            [0, 1, v],
            [v, 0, 1],
          ]
        : [[0, 1, 2 + (k % 4)]];
      const probs = scores.map((row, r) => {
        const a = row.map((s, j) => (m === 1 && j > r ? 0 : Math.exp(s / t)));
        return a.map((e) => e / sum(a));
      });
      const a = probs[att ? i : 0];
      return frame(
        att ? "The|cat|slept" : "Class A|Class B|Class C",
        a,
        att
          ? "Rows query columns. Scaled logits [" +
              scores[i].join(", ") +
              "]. Query " +
              ["The", "cat", "slept"][i] +
              " mixes values [1, 2, 8] into " +
              fmt(a[0] + 2 * a[1] + 8 * a[2]) +
              ". Illustrative scores."
          : "Logits " +
              scores[0].join(", ") +
              ". Divide by temperature before normalizing.",
        { grid: probs, hot: att ? [3 * i, 3 * i + 1, 3 * i + 2] : [] },
      );
    }
    case "loss":
    case "prob": {
      const a = Math.abs(x) * (1 - step / 6),
        p = Math.max(0.001, Math.min(0.999, v + ((1 - v) * step) / 6));
      return sim === "loss"
        ? frame(
            "Squared|Absolute|Huber",
            [a * a, a, a < 1 ? 0.5 * a * a : a - 0.5],
            "Miss " + fmt(a) + " shrinks at each step. Huber threshold 1.",
          )
        : frame(
            "Target 1|Target 0|Log odds",
            [-Math.log(p), -Math.log(1 - p), Math.log(p / (1 - p))],
            "Predicted positive probability " +
              fmt(p) +
              ". The correct class selects one negative log probability.",
            {
              grid: [
                [p, 1 - p],
                [-Math.log(p), -Math.log(1 - p)],
              ],
              hot: [0, 2],
            },
          );
    }
    case "batch": {
      const i = k % Math.ceil(12 / v);
      return frame(
        "Batch size|Iterations",
        [Math.min(12 - i * v, v), Math.ceil(12 / v)],
        "Epoch " +
          (1 + Math.floor(k / Math.ceil(12 / v))) +
          ", batch " +
          (i + 1) +
          " of 12 examples in fixed order.",
        {
          grid: grid(
            seq(12, (j) => j + 1),
            4,
          ),
          hot: seq(Math.min(12 - i * v, v), (j) => i * v + j),
        },
      );
    }
    case "optim": {
      const lines = optimize(v, 24, !!m);
      return frame(
        "SGD|Momentum|Nesterov|AdaGrad|RMSprop|Adam|AdamW",
        lines.map((a) => a[k] ** 2),
        "Loss w² at update " +
          k +
          ". Curves show weights from w = 3. Momentum 0.9, RMS decay 0.99, Adam moments 0.9 and 0.999, AdamW decay 0.1.",
        { lines, active: k },
      );
    }
    case "saddle": {
      const a = (k - 12) / 6;
      return frame(
        "Bowl|Saddle",
        [v * v + a * a, v * v - a * a],
        "Fixed x, moving y = " + fmt(a) + ". Both slices meet at y = 0.",
        {
          lines: [1, -1].map((s) =>
            seq(25, (i) => v * v + s * ((i - 12) / 6) ** 2),
          ),
          active: k,
        },
      );
    }
    case "flow": {
      const a = v ** k;
      return frame(
        "Plain|Clipped|With skip",
        [a, Math.min(1, a), (1 + v) ** k],
        "After " +
          k +
          " factors of " +
          v +
          ". Clip the final scalar to 1 or add an identity path at every layer. Plot shows log10 magnitude.",
        {
          lines: [v, 1 + v].map((t) => seq(25, (i) => Math.log10(t ** i))),
          active: k,
        },
      );
    }
    case "curve": {
      const i = k % 12,
        a = seq(12, (j) => 4 / (j + 1)),
        b = a.map((e, j) => e + 0.04 * (j - v) ** 2 + 0.2),
        best = Math.min(...b.slice(0, i + 1));
      return frame(
        "Training|Validation|Best so far",
        [a[i], b[i], best],
        "Illustrative curves with adjustable validation penalty center. Epoch " +
          (i + 1) +
          ". Best so far at epoch " +
          (1 + b.indexOf(best)) +
          ".",
        { lines: [a, b], active: i },
      );
    }
    case "dropout": {
      const a = seq(6, (i) =>
        (((Math.sin((i + 1) * 174 + k * 17) * 12345) % 1) + 1) % 1 < v
          ? 0
          : (i + 1) / (1 - v),
      );
      return frame(
        "A|B|C|D|E|F",
        a,
        "Top row shows evaluation. Bottom shows a seeded training mask, scaled by 1/(1−p).",
        {
          grid: [[1, 2, 3, 4, 5, 6], a],
          hot: a.flatMap((e, i) => (e ? [6 + i] : [])),
        },
      );
    }
    case "norm": {
      const a = [v, 2, 3, 4, 5, 6, 7, 8],
        i = k % 8,
        ids = a
          .map((_, j) => j)
          .filter((j) =>
            m === 0
              ? j % 4 === i % 4
              : Math.floor(j / (m === 1 ? 4 : 2)) ===
                Math.floor(i / (m === 1 ? 4 : 2)),
          ),
        mean = sum(ids.map((j) => a[j])) / ids.length,
        s = Math.sqrt(
          sum(ids.map((j) => (a[j] - mean) ** 2)) / ids.length + 1e-5,
        );
      return frame(
        "Mean|Deviation|Normalized",
        [mean, s, (a[i] - mean) / s],
        "Two samples, four channels. Highlighted group for cell " +
          (i + 1) +
          ". No learned scale or shift.",
        { grid: grid(a, 4), hot: ids },
      );
    }

    case "conv":
    case "pool": {
      const n = v === 1 ? 3 : 2,
        idx = k % (n * n),
        image = [1, 1, 5, 5, 1, 2, 6, 5, 2, 3, 5, 6, 1, 1, 4, 6];
      const at = (i: number) => Math.floor(i / n) * 4 * v + (i % n) * v;
      const filter = m ? [-1, -1, 1, 1] : [-1, 1, -1, 1];
      const cells = (i: number) => [0, 1, 4, 5].map((j) => at(i) + j);
      const out = seq(n * n, (i) => {
        const patch = cells(i).map((j) => image[j]);
        return sim === "conv"
          ? sum(patch.map((a, j) => a * filter[j]))
          : m
            ? sum(patch) / 4
            : Math.max(...patch);
      });
      const window = cells(idx),
        patch = window.map((j) => image[j]);
      const revealed = out.map((value, i) => (i <= idx ? value : 0));
      const where =
        "Window " +
        (idx + 1) +
        " of " +
        out.length +
        ". Stride " +
        v +
        ", no padding. Unvisited outputs start at zero. ";
      if (sim === "pool") {
        const weights = patch.map((_, j) =>
          m ? 0.25 : Number(j === patch.indexOf(Math.max(...patch))),
        );
        return frame(
          "Pooled value|Source mean",
          [out[idx], sum(patch) / 4],
          where +
            "Read the image, backward weights for this window, then the pooled map. " +
            (m
              ? "Each pixel receives a quarter of the gradient."
              : "The first maximum receives the gradient."),
          {
            grid: [...grid(image, 4), weights, ...grid(revealed, n)],
            hot: [
              ...window,
              ...weights.flatMap((v, j) => (v ? [16 + j] : [])),
              20 + idx,
            ],
          },
        );
      }
      const products = patch.map((v, i) => v * filter[i]);
      return frame(
        "Response|Top row|Bottom row",
        [out[idx], products[0] + products[1], products[2] + products[3]],
        where +
          "Read image, kernel, products, then feature map. " +
          products.join(" + ") +
          " = " +
          out[idx],
        {
          grid: [
            ...grid(image, 4),
            ...grid(filter, 2),
            ...grid(products, 2),
            ...grid(revealed, n),
          ],
          hot: [...window, 20, 21, 22, 23, 24 + idx],
        },
      );
    }
    case "rnn": {
      const data = [1, 0, 0, -0.5, 0, 0],
        i = step;
      const lines = seq(3, (j) => j).map((j) => {
        let h = 0,
          c = 0;
        return data.map((u) => {
          if (!j) h = Math.tanh(u + v * h);
          if (j === 1) {
            c = v * c + 0.5 * Math.tanh(u);
            h = 0.8 * Math.tanh(c);
          }
          if (j === 2) h = v * h + (1 - v) * Math.tanh(u + 0.5 * h);
          return h;
        });
      });
      return frame(
        "RNN|LSTM|GRU",
        lines.map((r) => r[i]),
        "Time " +
          (i + 1) +
          ", input " +
          data[i] +
          ". Scalar recurrence. Fixed retention replaces learned gates. LSTM write 0.5, read 0.8. GRU reset 0.5.",
        {
          lines,
          active: i,
          grid: [data, ...lines],
          hot: [i, i + 6, i + 12, i + 18],
        },
      );
    }
    case "latent": {
      const z = v + (k - 12) / 12;
      return frame(
        "Coordinate|Output A|Output B|MSE",
        [z, z, z, (z - 2) ** 2 / 2 + (z - 4) ** 2 / 2],
        "A one-dimensional decoder copies z into both outputs. Target [2,4]. The sweep adds −1 to +1 to the center.",
        {
          lines: [seq(25, (i) => (v + (i - 12) / 12 - 3) ** 2 + 1)],
          active: k,
        },
      );
    }
    case "gan": {
      let g = -2,
        d = 0.2;
      for (let i = 0; i < k; i++) {
        if (i % 2 === 0)
          d +=
            (v *
              (1 -
                sigmoid(d) +
                3 * (1 - sigmoid(3 * d)) -
                2 * g * sigmoid(d * g))) /
            2;
        else g += v * d * (1 - sigmoid(d * g));
      }
      return frame(
        "Generator|Discriminator|P(real given fake)",
        [g, d, sigmoid(g * d)],
        "Real samples 1 and 3. One constant generator cannot cover both. Next update adjusts " +
          (k % 2 ? "the generator." : "the discriminator.") +
          " Logistic score d × sample.",
        {
          grid: [
            [1, 3],
            [g, g],
          ],
          hot: k % 2 ? [2, 3] : [0, 1],
        },
      );
    }
    default: {
      const a = 1 - 0.04 * k,
        clean = [1, 2, 1, 3, 2],
        noise = [-0.3, 1, -1, 0.1, 0.6],
        xt = clean.map(
          (x, i) => Math.sqrt(a) * x + Math.sqrt(1 - a) * noise[i],
        ),
        estimate = xt.map(
          (x, i) => (x - Math.sqrt(1 - a) * (noise[i] + v)) / Math.sqrt(a),
        );
      return frame(
        "Signal share|Absolute error",
        [a, Math.abs(estimate[0] - 1)],
        "Clean, noisy and reconstructed signals. Fixed noise vector and adjustable estimation error illustrate the forward marginal and inverse estimate, no trained denoiser.",
        { grid: [clean, xt, estimate], lines: [clean, xt, estimate] },
      );
    }
  }
}

// Every row defines one control and the final valid frame index.
export const controls: Record<
  string,
  [string, number, number, number, number, number]
> = {
  vgg: ["Input width", 32, 96, 32, 32, 4],
  densenet: ["Growth rate", 2, 32, 2, 4, 4],
  efficientnet: ["Resolution multiplier", 1, 2, 0.1, 1.4, 3],
  grouped: ["Input channels", 2, 16, 2, 8, 4],
  transposed: ["Second feature", 0, 5, 0.5, 3, 4],
  dimensions: ["Kernel width", 1, 5, 1, 3, 2],
  stacked: ["Second input", -2, 2, 0.1, 1, 3],
  seq2seq: ["Encoder memory", -2, 2, 0.1, 1, 4],
  tokenization: ["Characters per chunk", 1, 5, 1, 2, 3],
  qkv: ["Query feature", -3, 3, 0.25, 1, 4],
  crossattention: ["Decoder query", -3, 3, 0.25, 1, 3],
  ...Object.fromEntries(
    rules.map((id) => [
      id,
      ["Learning rate", 0.01, 0.8, 0.01, 0.1, 12] as [
        string,
        number,
        number,
        number,
        number,
        number,
      ],
    ]),
  ),
  cnn: ["First filters", 2, 32, 2, 8, 5],
  tensors: ["Station reading", 1, 20, 1, 8, 3],
  partials: ["Holding y fixed", 0, 5, 1, 2, 8],
  chain: ["Upstream input", 1, 4, 0.5, 3, 5],
  autograd: ["Leaf x", 1, 5, 1, 2, 5],
  neuron: ["Perceptron rate", 0.1, 0.6, 0.1, 0.2, 4],
  dense: ["Second feature", -3, 3, 0.5, 2, 2],
  "features-dl": ["Hinge location", -2, 2, 0.5, 0, 16],
  smooth: ["Input scale", 0.5, 2, 0.25, 1, 16],
  gates: ["Gate input", -3, 3, 0.25, 1, 3],
  forward: ["Distance", 1, 6, 0.5, 3, 4],
  kl: ["Student probability", 0.05, 0.95, 0.05, 0.5, 3],
  focal: ["Focusing exponent", 0, 5, 0.5, 2, 8],
  sgd: ["Momentum", 0, 0.95, 0.05, 0.9, 12],
  rate: ["Peak learning rate", 0.05, 1.2, 0.05, 0.4, 16],
  init: ["Incoming width", 2, 64, 1, 8, 8],
  skip: ["Residual slope", -0.9, 0.9, 0.1, 0.2, 5],
  lenet: ["Image width", 28, 48, 2, 32, 5],
  alex: ["Image width", 64, 256, 1, 224, 4],
  inception: ["Bottleneck width", 4, 32, 1, 16, 3],
  resnet: ["Growth rate", 2, 16, 1, 4, 5],
  mobile: ["Output channels", 4, 64, 1, 16, 3],
  transfer: ["Backbone rate", 0, 0.05, 0.001, 0.01, 6],
  augment: ["Horizontal shift", 0, 2, 1, 1, 3],
  bptt: ["Shared weight", 0.1, 1.5, 0.1, 0.8, 5],
  lstm: ["Forget gate", 0, 1, 0.05, 0.75, 5],
  gru: ["Update gate", 0, 1, 0.05, 0.8, 4],
  bidirectional: ["Last observation", -2, 2, 0.1, 1, 6],
  embedding: ["Position scale", 0, 2, 0.1, 1, 3],
  heads: ["Second head logit", -4, 4, 0.5, 2, 3],
  mask: ["Future score", 0, 10, 1, 5, 3],
  transformer: ["Feed-forward gain", 0, 3, 0.1, 2, 5],
  bert: ["Right context strength", -3, 3, 0.25, 2, 4],
  gpt: ["Sampling temperature", 0.25, 2, 0.25, 1, 5],
  vit: ["Projection weight", 0.25, 2, 0.25, 1, 4],
  denoise: ["Noise amplitude", 0, 3, 0.25, 1, 4],
  vae: ["Posterior deviation", 0.25, 2, 0.25, 0.5, 8],
  torch: ["Batch size", 1, 64, 1, 32, 3],
  loader: ["Batch size", 1, 5, 1, 3, 3],
  module: ["Hidden units", 1, 5, 1, 4, 3],
  project: ["SGD rate", 0.01, 0.3, 0.01, 0.1, 10],
  debug: ["Suspect label", 0, 10, 1, 9, 3],
  amp: ["Scale exponent", 0, 12, 1, 10, 4],
  checkpoint: ["New input", 1, 5, 1, 2, 4],
  edge: ["Stripe contrast", 0, 1, 0.05, 1, 4],
};
type Trace = [string, string, number][];
function traceFrame(
  rows: Trace,
  k: number,
  caption: string,
  extra: Partial<Frame> = {},
): Frame {
  const i = k % rows.length;
  return {
    labels: [rows[i][0]],
    values: [rows[i][2]],
    caption,
    trace: rows,
    cursor: i,
    ...extra,
  };
}

const distribution = (a: number[]) => {
  const m = Math.max(...a),
    e = a.map((x) => Math.exp(x - m));
  return e.map((x) => x / sum(e));
};

function lessonFrame(id: string, k: number, x: number): Frame {
  const row = (r: Trace, c: string, extra: Partial<Frame> = {}) =>
    traceFrame(r, k, c, extra);
  const table = (
    labels: string,
    values: number[],
    caption: string,
    extra: Partial<Frame> = {},
  ): Frame => ({ labels: labels.split("|"), values, caption, ...extra });
  const rule = rules.indexOf(id);
  if (rule >= 0) {
    const { path, g, d, v, s } = trajectory(rule, x, k, false, 3, 0.9);
    const w = path[k];
    const labels = ["Weight", "Gradient used"],
      values = [w, g];
    if (rule === 1 || rule === 2) {
      labels.push("Velocity");
      values.push(v);
    }
    if (rule === 3 || rule === 4) {
      labels.push("Squared scale", "Denominator");
      values.push(s, Math.sqrt(s) + 1e-8);
    }
    if (rule === 5 || rule === 6) {
      labels.push(
        "First moment",
        "Second moment",
        "Corrected mean",
        "Corrected square",
      );
      values.push(
        v,
        s,
        k ? v / (1 - 0.9 ** k) : 0,
        k ? s / (1 - 0.999 ** k) : 0,
      );
      if (rule === 6) {
        labels.push("Decay amount");
        values.push(k ? x * 0.1 * path[k - 1] : 0);
      }
    }
    if (rule === 7) {
      labels.push("Sampled target");
      values.push(k ? (k % 2 ? -1 : 1) : 0);
    }
    if (rule === 8) {
      labels.push("Row A slope", "Row B slope");
      values.push(
        k ? 2 * (path[k - 1] - (k % 2 ? -2 : 2)) : 0,
        k ? 2 * path[k - 1] : 0,
      );
    }
    labels.push("Direction", "Distance to zero");
    values.push(d, Math.abs(w));
    return table(
      labels.join("|"),
      values,
      "Weight by update · " +
        id +
        " · " +
        (k
          ? fmt(path[k - 1]) +
            " − " +
            fmt(x) +
            " × (" +
            fmt(d) +
            ") = " +
            fmt(w)
          : "Start at 3 with empty state.") +
        " " +
        (rule >= 7
          ? rule === 7
            ? "One target per update."
            : "Mean of two examples per update."
          : "Full gradient 2w."),
      { lines: [trajectory(rule, x, 12, false, 3, 0.9).path], active: k },
    );
  }
  switch (id) {
    case "cnn":
      return row(
        [
          ["Image", "4 × 3 × 32 × 32", 0],
          ["Conv 1 + ReLU", "4 × " + x + " × 32 × 32", 28 * x],
          ["Max pool", "4 × " + x + " × 16 × 16", 0],
          ["Conv 2 + ReLU", "4 × 16 × 16 × 16", 16 * (9 * x + 1)],
          ["Global mean", "4 × 16", 0],
          ["Linear", "4 × 3 logits", 51],
        ],
        "Parameters per layer · total " +
          (28 * x + 16 * (9 * x + 1) + 51) +
          ". Pooling changes shapes without learning any weights.",
      );
    case "vgg":
      return row(
        [
          ["Block 1", "64 channels", x / 2],
          ["Block 2", "128 channels", x / 4],
          ["Block 3", "256 channels", x / 8],
          ["Block 4", "512 channels", x / 16],
          ["Block 5", "512 channels", x / 32],
        ],
        "For texture recognition a single wide filter sees a large area but makes just one linear measurement before activation. Two padded 3 by 3 layers insert an extra nonlinearity and see a 5 by 5 region. At constant width C their kernels use 18C² weights compared with 25C² for a single 5 by 5 layer.",
      );
    case "densenet":
      return row(
        [
          ["Input", "Original maps", 8],
          ["Layer 1", "Append once", 8 + x],
          ["Layer 2", "Append twice", 8 + 2 * x],
          ["Layer 3", "Append three times", 8 + 3 * x],
          ["Transition", "Half the channels", (8 + 3 * x) / 2],
        ],
        "Imagine retaining both fine edges and broad textures for a later classifier. Addition mixes matching channels together. Concatenation keeps old channels addressable as distinct inputs. Predict the width of the fourth layer when four maps are added at each step.",
      );
    case "efficientnet":
      return row(
        [
          ["Depth", "Repeat factor", 1.2],
          ["Channels", "Input times output", 1.1 ** 2],
          ["Area", "Square of resolution", x ** 2],
          ["Work", "Approximate multiple", 1.2 * 1.1 ** 2 * x ** 2],
        ],
        "A larger photograph reveals small objects but also increases computation in every early layer. A wider network may represent more textures. Additional stages combine them across a larger receptive field. A fixed budget forces a trade between all three.",
      );
    case "grouped":
      return row(
        [
          ["Standard", "All inputs per output", 9 * x * 16],
          ["Two groups", "Half as many connections", 9 * x * 8],
          ["Depthwise", "One kernel per input", 9 * x],
          ["Pointwise", "Channel mixing", x * 16],
          ["Combined", "Depthwise plus mixer", 25 * x],
        ],
        "For an embedded camera, estimate the cost of mapping eight inputs to sixteen outputs. Assume 3 by 3 filters and no biases. Predict which layer can detect a contrast between two different input channels.",
      );
    case "transposed":
      return row(
        [
          ["Position 0", "Left tap", 2],
          ["Position 1", "Center tap", 4],
          ["Position 2", "Overlap", 2 + x],
          ["Position 3", "Second center", 2 * x],
          ["Position 4", "Right tap", x],
        ],
        "A segmentation system has two coarse scores and needs five fine positions. With kernel [1,2,1] and stride two, imagine stamping a scaled copy of this kernel at each coarse location. Predict the center value.",
      );
    case "dimensions":
      return row(
        [
          ["Temporal", "Four channels eight outputs", 32 * x],
          ["Planar", "Two sliding axes", 32 * x ** 2],
          ["Volume", "Three sliding axes", 32 * x ** 3],
        ],
        "Use Conv1d on four simultaneous microphone signals, Conv2d on four image bands and Conv3d on a stack with depth plus height and width. Hold the output count at eight. Which design adds a factor of three when kernel width is three?",
      );
    case "stacked":
      return row(
        [
          ["Lower t1", "Read the first input", Math.tanh(1)],
          ["Upper t1", "Read lower state", Math.tanh(Math.tanh(1))],
          [
            "Lower t2",
            "Carry lower history",
            Math.tanh(x + 0.5 * Math.tanh(1)),
          ],
          [
            "Upper t2",
            "Combine both paths",
            Math.tanh(
              Math.tanh(x + 0.5 * Math.tanh(1)) + 0.5 * Math.tanh(Math.tanh(1)),
            ),
          ],
        ],
        "An acoustic model can first summarize changes in sound and then combine those changes into longer patterns. Two axes matter here. Moving right advances time. Moving upward changes the representation of the same instant.",
      );
    case "seq2seq":
      return row(
        [
          ["Memory", "Final encoder state", x],
          ["Start", "Read zero input", Math.tanh(x)],
          ["Probability", "First token", 1 / (1 + Math.exp(-2 * Math.tanh(x)))],
          ["Teacher", "Correct previous token", Math.tanh(1 + Math.tanh(x))],
          [
            "Free run",
            "If previous choice was wrong",
            Math.tanh(-1 + Math.tanh(x)),
          ],
        ],
        "A one-to-one classifier maps a photograph to one label without requiring recurrence. A caption generator is one-to-many. A sentiment classifier is many-to-one. Tagging is aligned many-to-many. Translation is unaligned many-to-many and can emit two words for one source word.",
      );
    case "tokenization":
      return row(
        [
          ["Characters", "Length before splitting", 10],
          ["Pieces", "Round up", Math.ceil(10 / x)],
          ["Full pairs", "Square the length", Math.ceil(10 / x) ** 2],
          [
            "Causal pairs",
            "Include the diagonal",
            (Math.ceil(10 / x) * (Math.ceil(10 / x) + 1)) / 2,
          ],
        ],
        "A support model needs to read both common words and unseen part numbers. Word vocabularies can miss rare words. Characters lengthen the context. Subword algorithms learn common fragments while retaining ways to represent rare strings.",
      );
    case "qkv":
      return row(
        [
          ["Query", "First coordinate", x],
          ["First score", "Key one", x],
          ["Second score", "Key negative one", -x],
          ["First weight", "Row softmax", 1 / (1 + Math.exp(-2 * x))],
          ["Message", "Weighted values", 4 - 2 / (1 + Math.exp(-2 * x))],
        ],
        "Consider looking up a noun for a pronoun. A matching feature can encode agreement while the returned feature carries meaning. Matching and message content need not have the same width.",
      );
    case "crossattention":
      return row(
        [
          ["Left mass", "Exponentiate negative query", Math.exp(-x)],
          ["Right mass", "Exponentiate query", Math.exp(x)],
          ["Total", "Include middle mass one", Math.exp(-x) + 1 + Math.exp(x)],
          [
            "Context",
            "Weighted source values",
            (2 * Math.exp(-x) + 4 + 8 * Math.exp(x)) /
              (Math.exp(-x) + 1 + Math.exp(x)),
          ],
        ],
        "A translator may generate two target words while reading three source tokens. The lookup table is rectangular. The decoder must not see future targets, yet an offline translator may read the complete source.",
      );
    case "tensors": {
      const readings = [
        [2, x, 3],
        [4, 6, 5],
        [1, 7, 4],
        [3, 6, 9],
      ];
      return row(
        [
          ["Scalar", "One reading", x],
          ["Station vector", "Entries on day one", 3],
          ["Week matrix", "2 days × 3 stations", 6],
          ["Two weeks", "2 × 2 × 3", 12],
        ],
        "The first two rows form week one. Follow the selected reading as we stack axes.",
        {
          grid: readings.slice(0, [1, 1, 2, 4][k]),
          hot: k === 0 ? [1] : seq([0, 3, 6, 12][k], (i) => i),
        },
      );
    }
    case "partials": {
      const u = k / 2,
        h = 0.01,
        z = (t: number) => t * t + 3 * x;
      return table(
        "Cost|Secant slope|Exact x slope|y slope",
        [z(u), (z(u + h) - z(u)) / h, 2 * u, 3],
        "At x = " +
          u +
          " compare a 0.01 step with the tangent. Changing y shifts the whole curve.",
        {
          lines: [
            seq(9, (i) => z(i / 2)),
            seq(9, (i) => z(u) + 2 * u * (i / 2 - u)),
          ],
          active: k,
        },
      );
    }
    case "chain": {
      const z = 2 * x;
      return row(
        [
          ["Input", "x", x],
          ["Double", "z = 2x", z],
          ["Merge", "L = z² + x", z * z + x],
          ["Reverse square", "∂L/∂z = 2z", 2 * z],
          ["Indirect path", "2z × 2", 4 * z],
          ["Combine", "4z + 1", 4 * z + 1],
        ],
        "The same x contributes along two paths. Add their slopes after multiplying along the longer path.",
        {
          grid: [[x], [z, x], [z * z + x]],
          hot: [[0], [1], [3], [1], [0, 1], [0, 2]][k],
        },
      );
    }
    case "autograd":
      return row(
        [
          ["Create leaf", "Buffer initially empty", 0],
          ["Forward", "y = x²", x * x],
          ["Backward", "Buffer gets 2x", 2 * x],
          ["Fresh forward", "New graph, old buffer", 2 * x],
          ["Accumulate", "2x + 2x", 4 * x],
          ["Clear", "zero_grad with zeros", 0],
        ],
        "Rebuilding the graph does not reset the gradient buffer. The Python alternative sets it to None.",
        {
          grid: [
            [x, x],
            [2 * x, 2 * x],
            [k < 2 || k === 5 ? 0 : k < 4 ? 2 * x : 4 * x],
          ],
          hot: [[0], [0, 1], [2], [1], [2, 3, 4], [4]][k],
        },
      );
    case "neuron": {
      const w = -0.5 + 2 * x,
        b = x,
        z = +(2 * w + b).toFixed(10);
      return row(
        [
          ["Before", "−0.5 × 2 + 0", -1],
          ["Miss", "Target 1 − predicted 0", 1],
          ["Weight", "−0.5 + rate × 2", w],
          ["Bias", "0 + rate", b],
          ["New score", "2w + b", z],
        ],
        "The alarm fires above zero. Score after one correction gives class " +
          Number(z > 0) +
          ".",
        {
          lines: [seq(9, (i) => -i / 4), seq(9, (i) => (w * i) / 2 + b)],
          active: 4,
        },
      );
    }
    case "dense": {
      const W = [
          [1, 2],
          [-1, 1],
          [2, -1],
        ],
        b = [0, 1, -1],
        a = W[k];
      return table(
        "First term|Second term|Bias|Output",
        [a[0] * 2, a[1] * x, b[k], a[0] * 2 + a[1] * x + b[k]],
        "Rows are detectors. Highlighted row multiplies [2, " +
          x +
          "] then adds the third column.",
        {
          grid: W.map((r, i) => [...r, b[i]]),
          hot: [3 * k, 3 * k + 1, 3 * k + 2],
        },
      );
    }
    case "features-dl": {
      const d = (i: number) => i / 2 - 4 - x,
        lines = [
          seq(17, (i) => Math.max(d(i), 0)),
          seq(17, (i) => Math.max(-d(i), 0)),
          seq(17, (i) => Math.abs(d(i))),
        ];
      return table(
        "Right hinge|Left hinge|Sum",
        lines.map((a) => a[k]),
        "At input " +
          (k / 2 - 4) +
          ", opposite ReLUs combine into a V. Move the shared corner and track the minimum.",
        { lines, active: k },
      );
    }
    case "smooth": {
      const a = seq(17, (i) => ((i - 8) * x) / 2),
        s = a.map(sigmoid),
        t = a.map(Math.tanh),
        lines = [s, t, s.map((e) => e * (1 - e)), t.map((e) => 1 - e * e)];
      return table(
        "Sigmoid|Tanh|Sigmoid slope|Tanh slope",
        lines.map((l) => l[k]),
        "Compare gates and their derivatives at input " +
          a[k] +
          ". Watch both slopes approach zero.",
        { lines, active: k },
      );
    }
    case "gates": {
      const a = activate(x, 6),
        b = activate(x, 7);
      return row(
        [
          ["Signal", "x", x],
          ["SiLU gate", "1 / (1 + exp(−x))", sigmoid(x)],
          ["SiLU output", "x × sigmoid(x)", b],
          ["GELU output", "x × normal CDF(x)", a],
        ],
        "Two smooth gates attenuate the same input. The normal CDF uses a numerical approximation.",
        {
          grid: [
            [x, x],
            [b, a],
          ],
          hot: [[0, 1], [0], [2], [3]][k],
        },
      );
    }
    case "forward": {
      const z = 2 * x - 1,
        h = Math.max(0, z);
      return row(
        [
          ["Input", "Distance", x],
          ["Weighted", "2 × distance", 2 * x],
          ["Shift", "Subtract 1", z],
          ["Rectify", "max(0, score)", h],
          ["Minutes", "4 × activation", 4 * h],
        ],
        "Trace one prediction without updating a parameter.",
        { layers: [[x], [2 * x], [z], [h], [4 * h]], active: k },
      );
    }
    case "kl": {
      const a = 0.8 * Math.log(0.8 / x),
        b = 0.2 * Math.log(0.2 / (1 - x));
      return row(
        [
          ["Teacher mass", "P(A)", 0.8],
          ["A contribution", "0.8 log(0.8/q)", a],
          ["B contribution", "0.2 log(0.2/(1−q))", b],
          ["Extra surprise", "Add both terms", a + b],
        ],
        "Top row is the teacher. Bottom row is the student. Individual contributions may be negative.",
        {
          grid: [
            [0.8, 0.2],
            [x, 1 - x],
          ],
          hot: [
            [0, 1],
            [0, 2],
            [1, 3],
            [0, 1, 2, 3],
          ][k],
        },
      );
    }
    case "focal": {
      const a = seq(9, (i) => (i + 1) / 10),
        base = a.map((p) => -Math.log(p)),
        loss = base.map((e, i) => e * (1 - a[i]) ** x);
      return table(
        "NLL|Focal|Multiplier",
        [base[k], loss[k], (1 - a[k]) ** x],
        "Predicted positive probability " +
          a[k] +
          ". Compare hard and easy patches while holding gamma fixed.",
        { lines: [base, loss], active: k },
      );
    }
    case "sgd": {
      const paths = [0, 1, 2].map((j) => {
        let w = 3,
          b = 0;
        return [
          w,
          ...seq(12, () => {
            const g = 2 * w;
            b = g + x * b;
            w -= 0.1 * (j === 0 ? g : j === 1 ? b : g + x * b);
            return w;
          }),
        ];
      });
      return table(
        "SGD weight|Momentum|Nesterov",
        paths.map((a) => a[k]),
        "On w² with rate 0.1, each path starts at 3. A crossing below zero means overshoot.",
        { lines: paths, active: k },
      );
    }
    case "rate": {
      const rates = seq(
        17,
        (i) => x * Math.min(1, i / 4, Math.max(0.1, (16 - i) / 12)),
      );
      const paths = [0, 1].map((j) => {
        let w = 1;
        return [w, ...seq(16, (i) => (w *= 1 - 2 * (j ? rates[i + 1] : x)))];
      });
      return table(
        "Constant w|Scheduled w|Scheduled rate",
        [paths[0][k], paths[1][k], rates[k]],
        "Four warmup updates, then linear decay to a tenth of peak. Compare signed weights after equal updates.",
        { lines: paths, active: k },
      );
    }
    case "init": {
      const a = 2 / (x + 8),
        b = 2 / x;
      const lines = [a, b, 1 / x].map((s) => seq(9, (i) => ((x * s) / 2) ** i));
      return table(
        "Xavier|He|1 / fan-in",
        lines.map((r) => r[k]),
        "Expected second moment after " +
          k +
          " repeated ReLU stages. Each trial uses the same fan-in and reference fan-out 8. Factor = fan-in × weight variance / 2.",
        { lines, active: k },
      );
    }
    case "skip": {
      const f = 3 * x;
      return row(
        [
          ["Input", "x", 3],
          ["Identity", "Carry x", 3],
          ["Correction", "F(x) = slope × x", f],
          ["Add", "x + F(x)", 3 + f],
          ["Branch gradient", "F′", x],
          ["Total slope", "1 + F′", 1 + x],
        ],
        "Two paths reach the same output. A negative residual can partly cancel the shortcut.",
        {
          grid: [[3], [3, f], [3 + f]],
          hot: [[0], [1], [2], [3], [2], [1, 2]][k],
        },
      );
    }

    case "lenet": {
      const a = x - 4,
        b = Math.floor(a / 2),
        c = b - 4,
        d = Math.floor(c / 2),
        sizes = [x, a, b, c, d, d],
        ch = [1, 6, 6, 16, 16, 16];
      const r: Trace = [
        "Input",
        "5 × 5 filter",
        "Pool by 2",
        "Second filter",
        "Pool again",
        "Flatten",
      ].map((n, i) => [
        n,
        sizes[i] + " × " + sizes[i] + " × " + ch[i],
        sizes[i] ** 2 * ch[i],
      ]);
      return row(
        r,
        "Spatial resolution shrinks while channel count grows. The last number sets the head’s input width.",
        { tiles: [sizes[k], ch[k]] },
      );
    }
    case "alex": {
      const a = Math.floor((x - 11) / 4) + 1,
        b = x - 2,
        c = b - 2;
      return row(
        [
          ["Image", "Input side", x],
          ["Large filter", "11 wide, stride 4", a],
          ["Fine pass 1", "3 wide, stride 1", b],
          ["Fine pass 2", "Another unpadded 3", c],
          ["Fine pass 3", "Effective field width", 7],
        ],
        "Compare an AlexNet-style entrance with unpadded VGG-style filters on the original image. These are isolated operations.",
        {
          grid: [
            [x, a],
            [x, b, c, c - 2],
          ],
          hot: [[0, 2], [1], [3], [4], [5]][k],
        },
      );
    }
    case "inception": {
      const a = 64 * x,
        b = 9 * x * 32;
      return row(
        [
          ["Full filter", "9 × 64 × 32", 18432],
          ["Squeeze", "1 × 64 × width", a],
          ["Spatial filter", "9 × width × 32", b],
          ["Weights saved", "Full − both stages", 18432 - a - b],
        ],
        "Two routes from 64 to 32 channels. A parallel 8-channel branch would concatenate to 40. Counts omit biases.",
        {
          grid: [
            [64, 32],
            [64, x, 32],
            [8, 32, 40],
          ],
          hot: [
            [0, 1],
            [2, 3],
            [3, 4],
            [5, 6, 7],
          ][k],
        },
      );
    }
    case "resnet": {
      return table(
        "ResNet channels|DenseNet channels|Added features",
        [16, 16 + k * x, k * x],
        "Step " +
          k +
          ". Addition keeps width fixed. Each new DenseNet group contributes " +
          x +
          " channels to all later layers.",
        { grid: [[16], [16, ...seq(k, () => x)]], hot: [k + 1] },
      );
    }
    case "mobile": {
      const standard = 72 * x,
        cheap = 72 + 8 * x;
      return row(
        [
          ["Standard", "3 × 3 × 8 × outputs", standard],
          ["Depthwise", "One 3 × 3 per input", 72],
          ["Pointwise", "8 × outputs", 8 * x],
          ["Relative cost", "Separable / full", cheap / standard],
        ],
        "Numbers count multiplications per spatial location. At twice the image side each filter visits roughly four times as many positions.",
        { tiles: [k === 2 ? 1 : 3, k === 1 ? 8 : x] },
      );
    }
    case "transfer": {
      let a = 1,
        b = 0.5;
      const values = [[a, b, (a * b - 2) ** 2]];
      for (let j = 0; j < 6; j++) {
        const g = 2 * (a * b - 2);
        [a, b] = [a - (j < 3 ? 0 : x) * g * b, b - 0.1 * g * a];
        values.push([a, b, (a * b - 2) ** 2]);
      }
      return table(
        "Backbone|Head|Squared loss",
        values[k],
        (k <= 3
          ? "Backbone frozen for the first three updates."
          : "Both weights now train.") +
          " Input 1, target 2. Head rate 0.1. This scalar backbone starts at 1.",
        { lines: [0, 1, 2].map((j) => values.map((v) => v[j])), active: k },
      );
    }
    case "augment": {
      const a = [
          [0, 0, 1],
          [0, 1, 1],
          [0, 0, 0],
        ],
        b = a.map((r) => [...r].reverse()),
        c = b.map((r) => r.map((_, i) => r[i - x] ?? 0)),
        d = c[0].map((_, i) => c.map((r) => r[i]).reverse());
      const v = [a, b, c, d][k];
      return table(
        "Bright pixels",
        [sum(v.flat())],
        [
          "Original corner. Track its orientation.",
          "Mirror horizontally.",
          "Translate to the right. Cropping can remove evidence.",
          "Rotate clockwise. Reconsider the label for direction-sensitive tasks.",
        ][k],
        { grid: v, hot: v.flat().flatMap((e, i) => (e ? [i] : [])) },
      );
    }

    case "bptt": {
      const h = seq(4, (i) => x ** i);
      return row(
        [
          ["Day one", "h₁ = w", x],
          ["Day two", "h₂ = w²", x * x],
          ["Day three", "h₃ = w³", x ** 3],
          ["Last use", "h₂ × 1", x * x],
          ["Middle use", "h₁ × w", x * x],
          ["Shared gradient", "3 × w²", 3 * x * x],
        ],
        "Each use of the shared weight adds one path. Detach just before day three to retain only the last contribution.",
        {
          grid: [h, [x * x, x * x, x * x]],
          hot: [[1], [2], [3], [6], [5], [4, 5, 6]][k],
        },
      );
    }
    case "lstm": {
      const c = 2 * x + 0.5,
        h = 0.8 * Math.tanh(c);
      return row(
        [
          ["Old cell", "c before update", 2],
          ["Retain", "2 × forget gate", 2 * x],
          ["Write", "0.5 × candidate 1", 0.5],
          ["Cell", "Retain + write", c],
          ["Squash", "tanh(cell)", Math.tanh(c)],
          ["Visible state", "0.8 × tanh(cell)", h],
        ],
        "The top rail holds memory. The lower rail exposes only the gated reading. Gate values are supplied for inspection.",
        {
          grid: [
            [2, 2 * x, c],
            [0.5, Math.tanh(c), h],
          ],
          hot: [[0], [1], [3], [1, 2, 3], [4], [5]][k],
        },
      );
    }
    case "gru": {
      const a = Math.tanh(0.5 - 0.75);
      return row(
        [
          ["Old state", "h", 1],
          ["Reset", "0.5 × old", 0.5],
          ["Candidate", "tanh(reset − 0.75)", a],
          ["Retain", "z × old", x],
          ["New state", "z + (1−z) × candidate", x + (1 - x) * a],
        ],
        "The two mixing coefficients always sum to one. The candidate can oppose the old state.",
        {
          grid: [
            [1, a],
            [x, 1 - x],
            [x, (1 - x) * a],
          ],
          hot: [[0], [0], [1], [2, 4], [4, 5]][k],
        },
      );
    }
    case "bidirectional": {
      const a = [1, 0, x],
        b = [1, 0.5, 0.25 + x],
        c = [1 + x / 4, x / 2, x];
      return table(
        "Left state|Right state",
        [b[1], c[1]],
        k === 6
          ? "Join the center states and use the pair to seed a decoder."
          : "Each pass adds the observation to half the preceding state. Only the reverse pass carries the final observation back to the middle.",
        {
          grid: [
            a,
            b.map((v, i) => (i <= k ? v : 0)),
            c.map((v, i) => (i >= 5 - k ? v : 0)),
          ],
          hot: k < 3 ? [3 + k] : k < 6 ? [11 - k] : [4, 7],
        },
      );
    }
    case "embedding": {
      const ids = [1, 2, 1, 3],
        a = ids.map((i) => [i, -i]),
        p = ids.map((_, i) => [x * Math.sin(i), x * Math.cos(i)]);
      return table(
        "Token index|First coordinate|Second coordinate",
        [ids[k], a[k][0] + p[k][0], a[k][1] + p[k][1]],
        "Read the same table row for token 1 at positions 0 and 2. Rows show lookup, position and sum.",
        { grid: [a[k], p[k], a[k].map((v, i) => v + p[k][i])], hot: [4, 5] },
      );
    }
    case "heads": {
      const a = distribution([2, 0]),
        b = distribution([0, x]),
        u = a[0] + 5 * a[1],
        v = b[0] + 5 * b[1];
      return row(
        [
          ["Head A", "Weights × [1,5]", u],
          ["Head B", "Weights × [1,5]", v],
          ["Concatenate", "Joined width", 2],
          ["Output projection", "0.75 A + 0.25 B", 0.75 * u + 0.25 * v],
        ],
        "Each row normalizes its own pair of logits. The projection can prefer one head.",
        {
          grid: [a, b, [u, v]],
          hot: [
            [0, 1],
            [2, 3],
            [4, 5],
            [4, 5],
          ][k],
        },
      );
    }
    case "mask": {
      const a = distribution([1, 2, x]),
        b = distribution([1, 2]);
      return row(
        [
          ["Unmasked", "Future probability", a[2]],
          ["Block future", "Future probability", 0],
          ["Renormalize", "Allowed second key", b[1]],
          ["Cross-attend", "Three source keys", 3],
        ],
        "A decoder cannot see the third target here. A separate source sequence can be entirely visible. Zero denotes a blocked probability.",
        {
          grid: [a, [...b, 0], distribution([0, 1, 0])],
          hot: [[2], [5], [3, 4], [6, 7, 8]][k],
        },
      );
    }
    case "transformer": {
      const v = [2, 4],
        a = 3,
        b = [5, 7],
        n = [-1, 1],
        y = [-1, 1 + x];
      return row(
        [
          ["Source", "First token", 2],
          ["Mix", "Uniform attention", a],
          ["First skip", "2 + 3", 5],
          ["Normalize", "Across two features", 1],
          ["Local MLP", "gain × ReLU(1)", x],
          ["Second skip", "1 + gain", 1 + x],
        ],
        "Simplified block with a shared context added to both features. The local MLP acts separately on each coordinate. Epsilon omitted.",
        { grid: [v, [a, a], b, n, [0, x], y], hot: [2 * k, 2 * k + 1] },
      );
    }
    case "bert": {
      const p = sigmoid(x - 1);
      return row(
        [
          ["Hide noun", "Observed target id", 1],
          ["Left clue", "bank score", -1],
          ["Right clue", "river context", x],
          ["Combine", "Logit difference", x - 1],
          ["Masked NLL", "−log P(bank)", -Math.log(p)],
        ],
        "Only the missing position is scored. Toy words are 'the [MASK] by the river'. Change right evidence to compare bank and shop.",
        {
          tokens: [
            "the",
            k === 4 ? (p >= 0.5 ? "bank" : "shop") : "[MASK]",
            "by",
            "the",
            "river",
          ],
          cursorToken: [1, 0, 4, 1, 1][k],
          grid: [[p, 1 - p]],
        },
      );
    }
    case "gpt": {
      const words = ["We"],
        p: number[] = [];
      for (let j = 0; j <= k; j++) {
        const chance = sigmoid((j % 2 ? -1 : 1) / x);
        p.push(chance);
        if (j < k) words.push(chance > 0.5 ? "learn" : "then");
      }
      return table(
        "P(learn)|P(then)",
        [p[k], 1 - p[k]],
        "A toy model alternates logits based on prefix length. Greedy decoding appends the larger probability. Temperature changes confidence but preserves its ordering.",
        {
          tokens: words,
          cursorToken: k,
          grid: words.map((_, i) => words.map((_, j) => Number(j <= i))),
          hot: words.map((_, j) => k * words.length + j),
        },
      );
    }
    case "vit": {
      const a = [
          [1, 1, 0, 0],
          [1, 1, 0, 0],
          [0, 1, 1, 0],
          [0, 1, 1, 0],
        ],
        codes = [4 * x, 0, 2 * x, 2 * x],
        q = 2 * (k % 2) + 8 * Math.floor(k / 2);
      return table(
        "Patches read|Token sum",
        [Math.min(4, k + 1), sum(codes.slice(0, k + 1))],
        "Project each 2 × 2 tile by summing its pixels times one weight. The last row collects four scalar tokens before adding positions.",
        {
          grid: [...a, codes.map((v, j) => (j <= k ? v : 0))],
          hot: k === 4 ? [16, 17, 18, 19] : [q, q + 1, q + 4, q + 5, 16 + k],
        },
      );
    }

    case "denoise": {
      const a = [1, 1, 4, 4],
        b = [1 + x, 1 - x / 2, 4 - x, 4 + x / 2],
        c = [1 + x / 4, 4 - x / 4],
        d = [c[0], c[0], c[1], c[1]];
      const mse = (z: number[]) => sum(z.map((v, i) => (v - a[i]) ** 2)) / 4;
      return row(
        [
          ["Clean", "Reference mean", 2.5],
          ["Corrupt", "Input MSE", mse(b)],
          ["Compress", "Average first pair", c[0]],
          ["Expand", "Repeat second code", c[1]],
          ["Compare", "Output MSE", mse(d)],
        ],
        "A fixed pair-average decoder keeps the step edge but cannot remove all asymmetric noise. The target stays clean.",
        {
          grid: [a, b, c, d],
          hot: [
            [0, 1, 2, 3],
            [4, 5, 6, 7],
            [8, 9],
            [12, 13],
            [0, 1, 2, 3, 10, 11, 12, 13],
          ][k],
        },
      );
    }
    case "vae": {
      const eps = (k - 4) / 2,
        z = 2 + x * eps;
      const curves = [0, 1].map((i) =>
        seq(81, (j) => {
          const s = i ? x : 1;
          return (
            Math.exp(-0.5 * ((j / 8 - 4 - (i ? 2 : 0)) / s) ** 2) /
            (s * Math.sqrt(2 * Math.PI))
          );
        }),
      );
      return table(
        "Noise ε|Sample z|KL cost",
        [eps, z, 0.5 * (4 + x * x - 1 - 2 * Math.log(x))],
        "Prior in mint, posterior in amber. Noise sweeps fixed offsets in standard-deviation units. z = 2 + scale × ε. KL stays fixed over draws.",
        { lines: curves, active: Math.round(8 * (z + 4)) },
      );
    }
    case "torch": {
      const n = x * 128;
      return row(
        [
          ["Allocate", "Batch × 128", n],
          ["FP32 bytes", "4 × elements", 4 * n],
          ["FP16 bytes", "2 × elements", 2 * n],
          ["Linear MACs", "Batch × 128 × 64", n * 64],
        ],
        "Input memory excludes gradients and allocator overhead. The last frame counts multiply-accumulates, not bytes.",
        {
          grid: [
            [x, 128],
            [128, 64],
            [x, 64],
          ],
          hot: [
            [0, 1],
            [0, 1],
            [0, 1],
            [2, 3, 4, 5],
          ][k],
        },
      );
    }
    case "loader": {
      const ids = [3, 0, 4, 1, 2],
        data = [2, 4, 6, 8, 10],
        picked = ids.slice(0, x).map((j) => data[j]);
      return row(
        [
          ["Shuffle", "First row index", 3],
          ["Gather", "Raw batch mean", sum(picked) / x],
          ["Center", "Subtract training mean 6", sum(picked) / x - 6],
          ["Collate", "Cases in final batch", 5 % x || x],
        ],
        "Rows show the original readings, shuffled indices, fetched readings and centered batch. A final partial batch is retained.",
        {
          grid: [data, ids, picked, picked.map((v) => v - 6)],
          hot:
            k === 0
              ? [5]
              : k === 1
                ? ids.slice(0, x)
                : k === 2
                  ? seq(x, (i) => 10 + x + i)
                  : seq(5 % x || x, (i) => 9 - i),
        },
      );
    }
    case "module": {
      const h = seq(x, (i) => Math.max(0, 1 - i * 0.3));
      return row(
        [
          ["Input", "Features", 2],
          ["Register hidden", "2 × width + width", 3 * x],
          ["Register output", "width + 1", x + 1],
          ["Optimizer sees", "All parameters", 4 * x + 1],
        ],
        "Changing width changes the parameter inventory. Node numbers are example activations. Each edge and each non-input node contributes one learned number.",
        { layers: [[1, 0], h, [sum(h)]], active: [0, 1, 2, 2][k] },
      );
    }
    case "project": {
      const w = seq(11, (i) => 2 * (1 - (1 - 5 * x) ** i)),
        a = w.map((v) => 2.5 * (v - 2) ** 2),
        b = w.map((v) => (3 * v - 5) ** 2);
      return table(
        "Weight|Train MSE|Validation MSE",
        [w[k], a[k], b[k]],
        "Full-batch line through (1,2), (2,4), no bias. Validation is (3,5). Find the best epoch before opening the larger Python project.",
        { lines: [a, b], active: k },
      );
    }
    case "debug": {
      const y = [1, 2, x, 4],
        res = y.map((a, i) => i + 1 - a),
        loss = res.map((a) => a * a);
      return row(
        [
          ["Check labels", "Third label", x],
          ["Subtract", "Third residual", 3 - x],
          ["Square", "Third contribution", loss[2]],
          ["Reduce", "Batch MSE", sum(loss) / 4],
        ],
        "A fixed identity predictor should fit these rows. Inspect input, target, residual and loss rows before changing the optimizer.",
        {
          grid: [[1, 2, 3, 4], y, res, loss],
          hot: [[6], [2, 6, 10], [10, 14], [12, 13, 14, 15]][k],
        },
      );
    }
    case "amp": {
      const s = 2 ** x,
        g = 1e-8,
        u = 2 ** -24,
        a = Math.round((g * s) / u) * u;
      return row(
        [
          ["Gradient", "Full precision", g],
          ["Scale", "Multiply by 2 to the exponent", g * s],
          ["Round", "Nearest FP16 subnormal step", a],
          ["Unscale", "Divide by scale", a / s],
          ["Error", "Absolute difference", Math.abs(a / s - g)],
        ],
        "Simplified binary16 rounding for tiny magnitudes only. An update must use the unscaled gradient. Hardware can also flush subnormals.",
        { grid: [[g], [g * s], [a], [a / s]], hot: [Math.min(k, 3)] },
      );
    }
    case "checkpoint": {
      const p = 2 * x + 3;
      return row(
        [
          ["Reference", "2x + 3", p],
          ["Save", "Weight count", 2],
          ["Reload", "Correct order", p],
          ["Swapped", "2 × 3 + x", 6 + x],
          ["Parity gap", "Absolute error", Math.abs(p - 6 - x)],
        ],
        "Feature names travel with weights. Try x = 3 and ask why an equal pair can conceal a schema error.",
        {
          grid: [
            [x, 3],
            [2, 1],
            [3, x],
          ],
          hot: [
            [0, 1],
            [2, 3],
            [0, 1],
            [4, 5],
            [0, 4],
          ][k],
        },
      );
    }
    case "edge": {
      const a = seq(16, (i) => (i % 2) * x),
        b = seq(16, (i) => (Math.floor(i / 4) % 2) * x),
        img = k < 2 ? a : b;
      const horizontal =
          sum(seq(12, (i) => Math.abs(img[i + 4] - img[i]))) / 12,
        vertical =
          sum(
            seq(12, (i) => {
              const j = i + Math.floor(i / 3);
              return Math.abs(img[j + 1] - img[j]);
            }),
          ) / 12;
      return table(
        "Vertical edges|Horizontal edges",
        [vertical, horizontal],
        [
          "Read neighboring columns.",
          "Pool horizontal differences for a vertical stripe score.",
          "Rotate the image.",
          "Read neighboring rows.",
          "Choose the larger response. Zero contrast leaves a tie.",
        ][k],
        {
          grid: [
            img.slice(0, 4),
            img.slice(4, 8),
            img.slice(8, 12),
            img.slice(12),
          ],
          hot: [
            [0, 1],
            [4, 5, 6, 7],
            [0, 1, 2, 3],
            [0, 4],
            [0, 4, 8, 12],
          ][k],
        },
      );
    }
    default:
      throw new Error("Unknown lesson " + id);
  }
}

export function translate(query: number, position: number) {
  const scores = [query / Math.sqrt(2), (3 * query) / Math.sqrt(2)];
  const [a, b] = distribution(scores);
  const context = [2 * a, 4 * b];
  const logits = [
    context[1] - context[0],
    context[0] - context[1],
    position - 1,
  ];
  const probs = distribution(logits);
  return {
    scores,
    attention: [a, b],
    context,
    logits,
    probs,
    output: ["voiture", "rouge", "fin"][probs.indexOf(Math.max(...probs))],
  };
}
