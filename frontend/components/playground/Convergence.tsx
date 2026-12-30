import { type Run, current } from "@/store";
import { mean, fit, linearStats } from "@/algorithms";
import { num } from "@/lib/local";
import { useState } from "react";
import { Button } from "@/components/ui";
import { mark } from "@/lib/local";
export function Convergence({
  run,
  challenge = false,
}: {
  run: Run;
  challenge?: boolean;
}) {
  const { data, params: t } = run.config;
  const [result, say] = useState("");
  const m = mean(data.map((p) => p.x)),
    v = mean(data.map((p) => p.x * p.x));
  // Largest eigenvalue of 2 [[E(x²), E(x)], [E(x), 1]].
  const maxRate = 2 / (v + 1 + Math.hypot(v - 1, 2 * m)),
    best = fit(data);
  const optimum = linearStats(data, best.w, best.b).loss;
  const initial = run.history[0].loss,
    loss = current(run).loss;
  const target = optimum + 0.01 * (initial - optimum);
  if (challenge)
    return (
      <div className="stack">
        <h3>Find a fast learning rate</h3>
        <p>
          Starting at w = b = 0, remove at least 99% of the gap between the
          starting loss and the analytical minimum in 20 steps or fewer. Use the
          step controls and history to inspect an earlier iteration.
        </p>
        <code>
          Iteration {run.cursor} · active loss {num(loss, 5)} · target ≤{" "}
          {num(target, 5)}
        </code>
        <details>
          <summary>Hint</summary>
          <p>
            On the default data try α near 0.12. Steps that are too small make
            slow progress. Oversized steps can grow the loss. Resetting the
            parameters starts a fresh timeline.
          </p>
        </details>
        <Button
          onClick={() => {
            const first = run.history[0];
            if (
              run.cursor > 0 &&
              run.cursor <= 20 &&
              !first.weights[0] &&
              !first.b &&
              initial > optimum + 1e-9 &&
              loss <= target
            ) {
              mark("skills", "fast-linear");
              say(
                "Complete. Your updates closed at least 99% of the loss gap.",
              );
            } else
              say(
                "Try again from zero. Check the current iteration and target loss.",
              );
          }}
        >
          Check convergence
        </Button>
        <p role="status">{result}</p>
      </div>
    );
  return (
    <details open={t.rate >= maxRate || undefined}>
      <summary>Stable step size · α &lt; {maxRate.toPrecision(4)}</summary>
      <p>
        For this quadratic loss, a constant positive rate below 2 divided by the
        largest Hessian eigenvalue guarantees convergence. The bound uses the
        mean of x ({num(m)}) and x² ({num(v)}).
      </p>
      <p>
        {t.rate >= maxRate
          ? "Your current rate is outside the guaranteed range. Watch for oscillations or increasing loss."
          : "This rate is inside the stable range. Small rates may still converge slowly."}
      </p>
    </details>
  );
}
