import { fmt, type Frame } from "@/algorithms/deep";
// Each node is placed in calculation order. Edges may fork, join or run backward.
type Diagram = { labels: string[]; xy: number[][]; edges: number[][] };
const diagrams: Record<string, Diagram> = {
  cnn: {
    labels: ["RGB", "Conv 1", "Pool", "Conv 2", "Average", "Classifier"],
    xy: [
      [53, 38],
      [235, 38],
      [422, 38],
      [422, 160],
      [235, 160],
      [53, 160],
    ],
    edges: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
      [4, 5],
    ],
  },
  stacked: {
    labels: ["Lower 1", "Upper 1", "Lower 2", "Upper 2"],
    xy: [
      [90, 157],
      [90, 38],
      [390, 157],
      [390, 38],
    ],
    edges: [
      [0, 1],
      [0, 2],
      [1, 3],
      [2, 3],
    ],
  },
  qkv: {
    labels: ["Query", "Key A", "Key B", "Weight A", "Mix"],
    xy: [
      [54, 100],
      [177, 38],
      [177, 162],
      [302, 100],
      [426, 100],
    ],
    edges: [
      [0, 1],
      [0, 2],
      [1, 3],
      [2, 3],
      [3, 4],
    ],
  },
  densenet: {
    labels: ["Input", "Dense 1", "Dense 2", "Dense 3", "Compress"],
    xy: [
      [54, 38],
      [175, 38],
      [303, 38],
      [423, 38],
      [423, 163],
    ],
    edges: [
      [0, 1],
      [0, 2, 100],
      [0, 3, 150],
      [1, 2],
      [1, 3, 98],
      [2, 3],
      [3, 4],
    ],
  },
  chain: {
    labels: ["x", "2x", "z² + x", "2z", "4z", "4z + 1"],
    xy: [
      [55, 35],
      [200, 35],
      [345, 35],
      [345, 160],
      [200, 160],
      [55, 160],
    ],
    edges: [
      [0, 1],
      [1, 2],
      [0, 2, 84],
      [2, 3],
      [3, 4],
      [4, 5],
      [2, 5, 100],
    ],
  },
  autograd: {
    labels: ["Leaf", "Graph A", "Grad A", "Graph B", "Total", "Clear"],
    xy: [
      [50, 100],
      [177, 33],
      [307, 33],
      [177, 167],
      [307, 167],
      [434, 100],
    ],
    edges: [
      [0, 1],
      [1, 2],
      [0, 3],
      [3, 4],
      [2, 4],
      [4, 5],
    ],
  },
  neuron: {
    labels: ["Score", "Error", "Weight", "Bias", "Decision"],
    xy: [
      [52, 100],
      [172, 100],
      [295, 36],
      [295, 164],
      [427, 100],
    ],
    edges: [
      [0, 1],
      [1, 2],
      [1, 3],
      [2, 4],
      [3, 4],
    ],
  },
  gates: {
    labels: ["Input", "Sigmoid", "SiLU", "GELU"],
    xy: [
      [57, 100],
      [236, 36],
      [419, 36],
      [419, 164],
    ],
    edges: [
      [0, 1],
      [1, 2],
      [0, 2, 108],
      [0, 3],
    ],
  },
  kl: {
    labels: ["Teacher", "Dog", "Wolf", "Sum"],
    xy: [
      [56, 100],
      [235, 38],
      [235, 162],
      [420, 100],
    ],
    edges: [
      [0, 1],
      [0, 2],
      [1, 3],
      [2, 3],
    ],
  },
  skip: {
    labels: ["x", "Identity", "F(x)", "Sum", "F′", "1 + F′"],
    xy: [
      [50, 96],
      [194, 34],
      [194, 160],
      [343, 96],
      [428, 166],
      [428, 32],
    ],
    edges: [
      [0, 1],
      [0, 2],
      [1, 3],
      [2, 3],
      [3, 4],
      [4, 5],
      [1, 5],
    ],
  },
  alex: {
    labels: ["Image", "Coarse", "Fine 1", "Fine 2", "Field"],
    xy: [
      [54, 100],
      [275, 36],
      [175, 162],
      [297, 162],
      [425, 162],
    ],
    edges: [
      [0, 1],
      [0, 2],
      [2, 3],
      [3, 4],
    ],
  },
  inception: {
    labels: ["Full cost", "1 × 1", "3 × 3", "Saving"],
    xy: [
      [55, 40],
      [55, 158],
      [232, 158],
      [421, 98],
    ],
    edges: [
      [0, 3],
      [1, 2],
      [2, 3],
    ],
  },
  mobile: {
    labels: ["Full", "Depth", "Mix", "Ratio"],
    xy: [
      [175, 35],
      [54, 155],
      [294, 155],
      [426, 35],
    ],
    edges: [
      [0, 3],
      [1, 2],
      [2, 3],
    ],
  },
  bptt: {
    labels: ["h₁", "h₂", "h₃", "Last", "Middle", "Total"],
    xy: [
      [60, 36],
      [240, 36],
      [420, 36],
      [420, 160],
      [240, 160],
      [60, 160],
    ],
    edges: [
      [0, 1],
      [1, 2],
      [2, 3],
      [1, 3],
      [3, 4],
      [0, 4],
      [4, 5],
    ],
  },
  lstm: {
    labels: ["Cell in", "Forget", "Write", "Cell out", "Tanh", "Read"],
    xy: [
      [53, 36],
      [218, 36],
      [218, 162],
      [421, 36],
      [421, 162],
      [53, 162],
    ],
    edges: [
      [0, 1],
      [1, 3],
      [2, 3],
      [3, 4],
      [4, 5, 104],
    ],
  },
  gru: {
    labels: ["Old h", "Reset", "Proposal", "Keep", "New h"],
    xy: [
      [53, 103],
      [190, 36],
      [317, 36],
      [234, 164],
      [427, 103],
    ],
    edges: [
      [0, 1],
      [1, 2],
      [0, 3],
      [2, 4],
      [3, 4],
    ],
  },
  heads: {
    labels: ["Head A", "Head B", "Join", "Project"],
    xy: [
      [57, 38],
      [57, 162],
      [231, 100],
      [418, 100],
    ],
    edges: [
      [0, 2],
      [1, 2],
      [2, 3],
    ],
  },
  mask: {
    labels: ["Future", "Block", "Allowed", "Source"],
    xy: [
      [51, 42],
      [240, 42],
      [425, 42],
      [240, 155],
    ],
    edges: [
      [0, 1],
      [1, 2],
      [3, 2],
    ],
  },
  transformer: {
    labels: ["Token", "Context", "Add", "Norm", "MLP", "Add"],
    xy: [
      [53, 35],
      [222, 35],
      [423, 35],
      [423, 165],
      [222, 165],
      [53, 165],
    ],
    edges: [
      [0, 1],
      [1, 2],
      [0, 2, 91],
      [2, 3],
      [3, 4],
      [4, 5],
      [3, 5, 109],
    ],
  },
  bert: {
    labels: ["Mask", "Left", "Right", "Logit", "Loss"],
    xy: [
      [55, 99],
      [177, 33],
      [177, 167],
      [300, 99],
      [430, 99],
    ],
    edges: [
      [0, 1],
      [0, 2],
      [1, 3],
      [2, 3],
      [3, 4],
    ],
  },
  denoise: {
    labels: ["Clean", "Corrupt", "Code", "Decode", "MSE"],
    xy: [
      [54, 37],
      [54, 166],
      [230, 100],
      [420, 166],
      [420, 37],
    ],
    edges: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
      [0, 4],
    ],
  },
  torch: {
    labels: ["Values", "FP32", "FP16", "MACs"],
    xy: [
      [56, 98],
      [236, 35],
      [236, 162],
      [423, 98],
    ],
    edges: [
      [0, 1],
      [0, 2],
      [0, 3],
    ],
  },
  amp: {
    labels: ["Raw", "Scale", "Round", "Unscale", "Error"],
    xy: [
      [54, 34],
      [231, 34],
      [422, 98],
      [231, 164],
      [54, 164],
    ],
    edges: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
      [0, 4],
    ],
  },
  checkpoint: {
    labels: ["Given", "Save", "Reload", "Swap", "Gap"],
    xy: [
      [55, 100],
      [178, 100],
      [302, 33],
      [302, 167],
      [430, 100],
    ],
    edges: [
      [0, 1],
      [1, 2],
      [1, 3],
      [2, 4],
      [3, 4],
    ],
  },
};
export function SignalPath({ sim, f }: { sim: string; f: Frame }) {
  const d = diagrams[sim],
    k = f.cursor ?? 0,
    trace = f.trace;
  if (!d || !trace) return null;
  return (
    <svg
      viewBox="0 0 480 200"
      role="img"
      aria-label={d.labels[k] + " · " + trace[k][1] + " = " + fmt(trace[k][2])}
    >
      {d.edges.map(([a, b, bend]) => {
        const [x, y] = d.xy[a],
          [u, v] = d.xy[b];
        const path =
          "M" +
          x +
          " " +
          y +
          (bend
            ? " Q" + (x + u) / 2 + " " + (2 * bend - (y + v) / 2) + " "
            : " L") +
          u +
          " " +
          v;
        return (
          <path
            key={a + "-" + b}
            d={path}
            fill="none"
            stroke={b === k ? "var(--green)" : "var(--muted)"}
            strokeWidth={b === k ? 3 : 1.5}
            opacity={b > k ? 0.28 : 1}
            className={b === k ? "activeEdge" : ""}
          />
        );
      })}
      {d.xy.map(([x, y], i) => (
        <g key={i} transform={"translate(" + x + " " + y + ")"}>
          <rect
            x="-47"
            y="-29"
            width="94"
            height="58"
            rx="10"
            fill="var(--layer)"
            stroke={
              k === i
                ? "var(--green)"
                : i < k
                  ? "var(--accent)"
                  : "var(--border)"
            }
            strokeWidth={k === i ? 3 : 1}
          />
          <text textAnchor="middle" y="-6" fill="currentColor" fontSize="15">
            {d.labels[i]}
          </text>
          <text
            textAnchor="middle"
            y="16"
            fontSize="15"
            fill={i === k ? "var(--green)" : "currentColor"}
          >
            {i > k ? "?" : fmt(trace[i][2])}
          </text>
        </g>
      ))}
    </svg>
  );
}
