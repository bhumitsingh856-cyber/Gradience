import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
test("Python examples run locally", async ({ page: p }) => {
  p.on("console", (m) => {
    if (m.type() === "error") console.log(m.text().slice(0, 300));
  });
  await p.goto("/learn/linear#Playground");
  await p.getByRole("button", { name: "Implementation" }).click();
  const run = p.getByText("Run Python", { exact: true });
  await expect(p.locator(".monaco-editor").first()).toBeVisible({
    timeout: 30000,
  });
  for (const type of ["From scratch", "NumPy", "scikit-learn"]) {
    await p.getByLabel("Implementation", { exact: true }).selectOption(type);
    await run.click();
    await expect(run).toBeVisible({ timeout: 65000 });
    await expect(p.locator("pre")).toContainText("Finished", { timeout: 1500 });
    console.log((await p.locator("pre").innerText()).slice(-150));
  }
  await run.click();
  await p.getByRole("button", { name: "Stop", exact: true }).click();
  await expect(p.locator("pre")).toContainText("Stopped");
});
test("regression workflow", async ({ page: p }) => {
  await p.goto("/learn/linear#Playground");
  const mse = p.locator(".panelhead code"),
    first = await mse.innerText();
  await p.getByLabel("Next iteration").click();
  await expect(mse).not.toHaveText(first);
  await p.getByLabel("Previous iteration").click();
  await expect(mse).toHaveText(first);
  await p.getByLabel("Add points").click();
  await p.locator("svg.chart").click({ position: { x: 45, y: 80 } });
  await expect(p.locator(".controls")).toContainText("29 observations");
  await p.getByLabel("Undo", { exact: true }).click();
  await expect(p.locator(".controls")).toContainText("28 observations");
  await p.getByText("Apply analytical fit").click();
  await p.getByText("Contours", { exact: true }).click();
  await expect(p.getByText(/Weight →/)).toBeVisible();
  await p.getByText("3D surface").click();
  await expect(
    p.locator("main canvas").or(p.getByText(/WebGL is unavailable/)),
  ).toBeVisible({ timeout: 40000 });
  await p.getByText("Save", { exact: true }).click();
  await p.getByText("Save locally").click();
  await expect(p.getByText("Saved on this device.")).toBeVisible();
});
for (const width of [390, 820, 1440])
  test("layout " + width, async ({ page: p }) => {
    await p.setViewportSize({ width, height: 940 });
    for (const path of ["/", "/learn/linear#Playground"]) {
      await p.goto(path);
      await p.waitForTimeout(1100);
      if (path !== "/")
        await expect(p.locator("svg.chart")).toBeVisible({ timeout: 20000 });
      if (path === "/") {
        await p.getByLabel("Next step").click();
        await expect(p.locator(".readout")).toContainText("11");
      }
      await p.screenshot({
        path: ".cache/" + (path === "/" ? "home" : "lab") + width + ".png",
      });
      expect(
        await p.evaluate(() => document.documentElement.scrollWidth),
      ).toBeLessThanOrEqual(width);
      if (width === 1440) {
        const results = await new AxeBuilder({ page: p })
          .withTags(["wcag2a", "wcag2aa"])
          .analyze();
        console.log(
          results.violations.map((v) => [v.id, v.nodes[0].html.slice(0, 130)]),
        );
        expect.soft(results.violations.map((v) => v.id)).toEqual([]);
      }
    }
  });

test("advanced classifiers fit real decision grids", async ({ page }) => {
  await page.goto("/advanced");
  for (const id of ["svm", "forest", "boosting"]) {
    await page.getByLabel("Advanced model").selectOption(id);
    await page.getByText("Fit classifier").click();
    if (id === "forest")
      await expect(
        page.getByText("Forest votes for observation 1"),
      ).toBeVisible({ timeout: 20000 });
    await expect(page.getByText(/Training accuracy/)).toBeVisible({
      timeout: 20000,
    });
  }
});
test("inspection, drag, playback and practice", async ({ page }) => {
  await page.goto("/learn/linear#Playground");
  const first = page.locator(".chart circle").first();
  await first.scrollIntoViewIfNeeded();
  await page.waitForTimeout(350);
  const x = await first.getAttribute("cx"),
    bbox = (await first.boundingBox())!;
  await page.mouse.move(bbox.x + bbox.width / 2, bbox.y + bbox.height / 2);
  await page.mouse.down();
  await page.mouse.move(bbox.x + 50, bbox.y + 50, { steps: 5 });
  await page.mouse.up();
  await expect(first).not.toHaveAttribute("cx", x!);
  await page.getByRole("button", { name: "Train", exact: true }).click();
  await expect(page.getByLabel("Jump to iteration")).not.toHaveValue("0");
  await page.getByRole("button", { name: "Pause", exact: true }).click();
  await page.getByText("Apply analytical fit").click();
  await page.getByRole("button", { name: "Mathematics", exact: true }).click();
  await expect(page.locator(".katex-error")).toHaveCount(0);
  await page.getByRole("button", { name: "Practice", exact: true }).click();
  await page.getByRole("button", { name: "Check result" }).click();
  await expect(page.getByText(/Challenge complete/)).toBeVisible();
  await page
    .getByPlaceholder("Round to three decimals if needed")
    .fill("1.667");
  await page.getByText("Check calculation", { exact: true }).click();
  await expect(page.getByText(/Correct. Square 1/)).toBeVisible();
});
test("studio imports data into a workspace", async ({ page }) => {
  await page.goto("/datasets");
  await page.getByLabel("CSV file").setInputFiles({
    name: "sample.csv",
    mimeType: "text/csv",
    buffer: Buffer.from("x,y\n1,3\n2,5\n3,7"),
  });
  page.once("dialog", (d) => d.accept());
  await page.getByText("Load selected columns").click();
  await page.getByText("Open in workspace").click();
  await expect(page.locator(".controls")).toContainText("3 observations", {
    timeout: 20000,
  });
  await page.getByText("Apply analytical fit").click();
  await expect(page.locator(".panelhead code")).toHaveText("MSE 0.0000");
});
test("diagnostic plots render for each model family", async ({ page }) => {
  for (const [id, title] of [
    ["linear", "Residuals against input"],
    ["logistic", "Active confusion matrix"],
    ["kmeans", "Elbow method"],
  ]) {
    await page.goto("/learn/" + id + "#Playground");
    await page.getByRole("button", { name: "Evaluation", exact: true }).click();
    await expect(page.getByText(title)).toBeVisible();
  }
});

import { ids } from "../algorithms";
test("guest pages and all algorithms render", async ({ page: p }) => {
  test.setTimeout(240000);
  const errors: string[] = [];
  p.on("pageerror", (e) => errors.push(e.message.slice(0, 160)));
  for (const path of [
    "advanced",
    "dashboard",
    "algorithms",
    "roadmap",
    "math",
    "practice",
    "settings",
    "code",
    "compare",
    "datasets",
    "playground",
    "notes",
    "tutor",
    "saved",
    ...ids.map((id) => "learn/" + id),
  ]) {
    const response = await p.goto("/" + path, {
      waitUntil: "domcontentloaded",
      timeout: 30000,
    });
    expect(response?.status(), path).toBe(200);
    await expect(p.getByRole("heading", { level: 1 })).toBeVisible({
      timeout: 30000,
    });
    if (path.startsWith("learn/")) {
      for (const name of ["Learn", "Mathematics"]) {
        await p.getByRole("button", { name, exact: true }).click();
        await expect(p.locator(".prose>h2").first()).toBeVisible({
          timeout: 20000,
        });
        await expect(p.locator(".katex-error"), path).toHaveCount(0);
        expect(await p.locator(".prose").innerText()).not.toContain(
          "Opening chapter",
        );
      }
    } else await p.waitForTimeout(300);
    await expect(p.getByText("Something interrupted this lesson.")).toHaveCount(
      0,
    );
  }
  expect(errors).toEqual([]);
});
test("save, restore, edit and version", async ({ page: p }) => {
  await p.goto("/learn/linear#Playground");
  await p.getByLabel("Next iteration").click();
  const value = await p.locator(".panelhead code").innerText();
  await p.getByText("Save", { exact: true }).click();
  await p.getByText("Save locally").click();
  await expect(p.getByText("Saved on this device.")).toBeVisible();
  await p.goto("/saved");
  await p.getByText("Restore", { exact: true }).click();
  await expect(p.locator(".panelhead code")).toHaveText(value);
  await p.getByLabel("Next iteration").click();
  await p.getByText("Save", { exact: true }).click();
  await p.getByText("Save new version").click();
  await expect(p.getByText("Saved on this device.")).toBeVisible();
  await p.goto("/saved");
  await expect(p.getByText(/2 versions/)).toBeVisible();
});

test("public lessons persist notes and bookmarks without sign-in", async ({
  page,
}) => {
  await page.goto("/learn/linear#Playground");
  await page.getByLabel("Bookmark", { exact: true }).click();
  await page.getByRole("button", { name: "Notes", exact: true }).click();
  await page
    .getByLabel(/Private notes/)
    .fill("Check the slope against the direct fit.");
  await page.goto("/notes");
  await expect(
    page.getByText("Check the slope against the direct fit."),
  ).toBeVisible();
  await expect(
    page.locator(".listlinks").getByText("Linear Regression"),
  ).toBeVisible();
});
test("light appearance survives navigation", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel("Toggle theme").click();
  await expect(page.locator("html")).toHaveClass(/light/);
  await page.getByText("Start learning", { exact: true }).first().click();
  await page.getByRole("button", { name: "Playground", exact: true }).click();
  await expect(page.locator(".chart")).toBeVisible();
  await expect(page.locator("html")).toHaveClass(/light/);
  await expect(page.locator("main canvas")).toHaveCount(0);
  await page.screenshot({ path: ".cache/light.png" });
});
test("guest can export both chart formats", async ({ page }) => {
  await page.goto("/learn/linear#Playground");
  for (const type of ["svg", "png"]) {
    const pending = page.waitForEvent("download", { timeout: 15000 });
    if (type === "svg") await page.getByLabel("Export SVG").click();
    else await page.getByText("PNG", { exact: true }).click();
    const download = await pending;
    expect(download.suggestedFilename()).toBe("linear." + type);
    expect(await download.failure()).toBeNull();
  }
});
test("dashboard and roadmap use local activity", async ({ page }) => {
  await page.goto("/roadmap");
  await page.getByRole("button", { name: "11", exact: true }).click();
  await expect(page.getByText(/Correct. Next up/)).toBeVisible();
  await page.reload();
  await expect(page.getByText(/Mathematical foundations ✓/)).toBeVisible();
  await page.goto("/learn/knn");
  await page.getByRole("button", { name: "Mark complete" }).click();
  await page.goto("/dashboard");
  await expect(page.getByText(/1 of 12 lessons completed/)).toBeVisible();
});
test("divergence can be undone without losing the current data", async ({
  page,
}) => {
  await page.goto("/learn/linear#Playground");
  await page
    .getByRole("spinbutton", { name: "Learning rate · α value" })
    .fill("1");
  await page.getByRole("button", { name: "Train", exact: true }).click();
  await expect(page.getByText(/Loss diverged/)).toBeVisible({ timeout: 15000 });
  await page.getByLabel("Undo", { exact: true }).click();
  await expect(page.getByLabel("Jump to iteration")).toHaveValue("0");
  await page.getByRole("button", { name: "Evaluation", exact: true }).click();
  await expect(page.getByText(/validation fit diverged/)).toBeVisible();
});

test("worked data, guest sign-in, draft and section state", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/learn/linear#Mathematics");
  await page.getByRole("button", { name: "Step 2", exact: true }).click();
  await expect(page.locator(".prose")).toContainText("0.56147");
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(390);
  page.once("dialog", (d) => d.accept());
  await page.getByText("Load worked example").click();
  await expect(page.locator(".controls")).toContainText("3 observations");
  await page.getByLabel("Next iteration").click();
  const loss = await page.locator(".panelhead code").innerText();
  await page.getByRole("button", { name: "Ask AI", exact: true }).click();
  await page.getByText("Continue as guest").click();
  await page
    .getByLabel("Question", { exact: true })
    .fill("Explain the last update");
  await page.getByText("Close tutor").click();
  await page.getByText("Ask AI", { exact: true }).click();
  await page.getByText("Continue as guest").click();
  await expect(page.getByLabel("Question", { exact: true })).toHaveValue(
    "Explain the last update",
  );
  await page.getByText("Close tutor").click();
  await page.getByRole("button", { name: "Learn", exact: true }).click();
  await page.getByRole("button", { name: "Playground", exact: true }).click();
  await expect(page.locator(".panelhead code")).toHaveText(loss);
});

test("plane, projection and dendrogram respond to controls", async ({
  page,
}) => {
  await page.goto("/advanced");
  await page.getByText("Multiple regression", { exact: true }).click();
  await page.getByText("Fit least-squares plane").click();
  await expect(page.getByLabel("Weight 1 value")).not.toHaveValue("0.4");
  await page.getByText("3D PCA", { exact: true }).click();
  await page.getByText("Project onto axis").click();
  await expect(page.getByText("Restore cloud")).toBeVisible();
  await page.getByText("Hierarchical clustering", { exact: true }).click();
  await page.getByLabel("Linkage").selectOption("single");
  await page.getByLabel("Cut height value").fill("0");
  await expect(page.getByText(/12 groups/)).toBeVisible();
});

test("studio shares its rows between comparison models", async ({ page }) => {
  await page.goto("/datasets");
  await page.getByText("Compare this dataset").click();
  await expect(page.getByLabel("Use dataset from studio")).toBeChecked();
  await expect(page.getByLabel("Task", { exact: true })).toBeDisabled();
  await expect(page.locator("svg.chart")).toHaveCount(2);
});

import { course } from "../content/fundamentals/course";
test("core lessons teach and grade at phone width", async ({ page }) => {
  test.setTimeout(180000);
  await page.setViewportSize({ width: 390, height: 844 });
  for (const lesson of course) {
    await page.goto("/course/" + lesson.id);
    await expect(page.locator("figure.mini")).toBeVisible();
    await expect(page.locator("pre")).toBeVisible();
    await page.locator("form input").fill(lesson.answer);
    await page.getByText("Check answer", { exact: true }).click();
    await expect(page.getByText(/^Correct\./)).toBeVisible();
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
      lesson.id,
    ).toBeLessThanOrEqual(390);
  }
  await page.goto("/roadmap");
  await expect(page.getByText("17 of 17 practiced")).toBeVisible();
});
test("guided descent and KNN worker redraw", async ({ page }) => {
  await page.goto("/learn/descent");
  await page.getByLabel("Learning rate value").fill("0.5");
  await expect(page.locator(".mini")).toContainText("Squared error 0");
  await page.goto("/learn/knn#Playground");
  const layer = page.locator("svg.chart image");
  await expect(layer).toHaveAttribute("href", /^data:image/);
  const before = await layer.getAttribute("href");
  await page.getByLabel("Neighbors · k value").fill("17");
  await expect(layer).not.toHaveAttribute("href", before!);
});

test("concept code opens the lesson example in a disposable worker", async ({
  page,
}) => {
  await page.goto("/course/paradigms");
  await expect(page.locator("figure.mini")).toBeVisible();
  await page.getByText("Edit and run this example").click();
  await page.getByText("Run Python", { exact: true }).click();
  await expect(page.locator("pre[role=status]")).toContainText("0.3", {
    timeout: 60000,
  });
});
