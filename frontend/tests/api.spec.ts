import { test, expect } from "@playwright/test";
import { fit, generate, linearStats } from "../algorithms";
test("custom regression matches scikit-learn", async ({ request }) => {
  for (const seed of [1, 42, 123]) {
    const data = generate("Noisy", seed),
      { w, b } = fit(data);
    const res = await request.post(
      (process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000") + "/fit",
      {
        data: { model: "linear", rows: data.map((p) => [p.x, p.y, p.c]) },
      },
    );
    expect(res.ok()).toBeTruthy();
    const actual = await res.json();
    expect(w).toBeCloseTo(actual.w, 10);
    expect(b).toBeCloseTo(actual.b, 10);
    expect(linearStats(data, w, b).loss).toBeCloseTo(actual.loss, 10);
  }
});
