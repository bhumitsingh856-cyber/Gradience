import { mkdir, cp, readFile, writeFile, access } from "node:fs/promises";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
const dir = fileURLToPath(new URL(".", import.meta.url));
process.chdir(dir);
await mkdir("public/python", { recursive: true });
await cp("node_modules/monaco-editor/min/vs", "public/monaco/vs", {
  recursive: true,
  force: false,
});
for (const file of [
  "pyodide.mjs",
  "pyodide.asm.mjs",
  "pyodide.asm.wasm",
  "python_stdlib.zip",
  "pyodide-lock.json",
])
  await cp("node_modules/pyodide/" + file, "public/python/" + file, {
    force: true,
  });
if (process.argv.includes("--wheels")) {
  const { packages } = JSON.parse(
    await readFile("public/python/pyodide-lock.json", "utf-8"),
  );
  const { version } = JSON.parse(
    await readFile("node_modules/pyodide/package.json", "utf-8"),
  );
  const queue = new Set(["numpy", "scikit-learn"]);
  for (const name of queue) {
    const pkg = packages[name];
    pkg.depends.forEach((d) => queue.add(d));
    const target = "public/python/" + pkg.file_name;
    try {
      await access(target);
      continue;
    } catch {}
    console.log("Fetching", pkg.file_name);
    const response = await fetch(
      "https://cdn.jsdelivr.net/pyodide/v" + version + "/full/" + pkg.file_name,
    );
    if (!response.ok) throw Error(response.statusText);
    const bytes = Buffer.from(await response.arrayBuffer());
    if (createHash("sha256").update(bytes).digest("hex") !== pkg.sha256)
      throw Error("Wheel integrity check failed");
    await writeFile(target, bytes);
  }
}
