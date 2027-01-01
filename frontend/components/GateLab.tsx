"use client";
import { useState } from "react";
import { gateCell, fmt, translate } from "@/algorithms/deep";
import { Range } from "./ui/Range";
export default function GateLab() {
  const [x, input] = useState(1),
    [h, hidden] = useState(0.5),
    [w, weight] = useState(1);
  const a = gateCell(x, h, 2, w);
  return (
    <figure className="mini">
      <figcaption>One learned cell · previous cell fixed at 2</figcaption>
      <Range
        label="Current input x"
        min={-2}
        max={2}
        step={0.1}
        value={x}
        onChange={input}
      />
      <Range
        label="Previous hidden h"
        min={-1}
        max={1}
        step={0.1}
        value={h}
        onChange={hidden}
      />
      <Range
        label="Forget weight w"
        min={-3}
        max={3}
        step={0.1}
        value={w}
        onChange={weight}
      />
      <div className="gateDiagram">
        {[
          "Forget σ(wx − h)",
          "Input σ(x + h)",
          "Candidate tanh(2h)",
          "Output σ(h − x)",
        ].map((label, j) => (
          <div key={label}>
            {label}
            <br />
            <code>{fmt([a.f, a.i, a.candidate, a.o][j])}</code>
          </div>
        ))}
      </div>
      <output aria-live="polite">
        Memory ↓ {fmt(a.retained)} retained + ({fmt(a.write)}) written ={" "}
        {fmt(a.cell)}
        <br />
        Hidden ↓ {fmt(a.o)} × tanh({fmt(a.cell)}) = {fmt(a.hidden)}
      </output>
      <button
        className="btn outlineBtn"
        onClick={() => {
          input(1);
          hidden(0.5);
          weight(1);
        }}
      >
        Restore cell example
      </button>
    </figure>
  );
}

export function TranslationLab() {
  const [query, setQuery] = useState(1),
    [position, setPosition] = useState(1);
  const a = translate(query, position);
  return (
    <figure className="mini">
      <figcaption>Encoder → decoder → vocabulary · one head</figcaption>
      <Range
        label="Query scale"
        min={-2}
        max={2}
        step={0.1}
        value={query}
        onChange={setQuery}
      />
      <Range
        label="Output position"
        min={1}
        max={3}
        step={1}
        value={position}
        onChange={setPosition}
      />
      <div className="gateDiagram">
        {["red", "car"].map((s, i) => (
          <div key={s}>
            {s} · {fmt(a.scores[i])}
            <br />
            <meter aria-label={s + " attention"} value={a.attention[i]} />{" "}
            {fmt(a.attention[i])}
          </div>
        ))}
      </div>
      <output>
        Visible target prefix ·{" "}
        {["start", "voiture", "rouge"].slice(0, position).join(" → ")}
        <br />
        Context ↓ [{a.context.map(fmt).join(", ")}]
      </output>
      <div className="gateDiagram">
        {["voiture", "rouge", "fin"].map((s, i) => (
          <div key={s}>
            {s}
            <br />
            Score {fmt(a.logits[i])}
            <br />P = {fmt(a.probs[i])}
          </div>
        ))}
      </div>
      <strong aria-live="polite">Highest probability → {a.output}</strong>
      <p>
        Change the query sign and watch the same source deliver a different
        message. This miniature readout scores the two words by opposite
        differences of the context coordinates. The end score is position minus
        one. The prefix is teacher-forced. A trained decoder would learn these
        scores from its hidden vector.
      </p>
    </figure>
  );
}
