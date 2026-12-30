"use client";
import { implementations } from "@/content/implementations";
import Editor, { loader } from "@monaco-editor/react";
import { useState, useEffect, useRef } from "react";
import { useTheme } from "next-themes";
import { type Run } from "@/store";
import { isClass, simple, isReg } from "@/algorithms";
import { download } from "@/lib/local";
import { Button } from "@/components/ui";
loader.config({ paths: { vs: "/monaco/vs" } });
function examples({ config: { id, data, params: t } }: Run) {
  const input =
    "rows = " + JSON.stringify(data.map((p) => [p.x, p.y, p.c])) + "\n";
  const imports = input + "import numpy as np\nX = np.array(rows)\n";
  const models = {
    linear: "linear_model.LinearRegression()",
    descent: "linear_model.LinearRegression()",
    logistic: "linear_model.LogisticRegression()",
    ridge: "linear_model.Ridge(alpha=" + t.lambda + "*len(X))",
    lasso: "linear_model.Lasso(alpha=" + t.lambda + "/2)",
    polynomial:
      "pipeline.make_pipeline(preprocessing.PolynomialFeatures(" +
      t.degree +
      ", include_bias=False), linear_model.LinearRegression())",
    knn:
      "neighbors.KNeighborsClassifier(n_neighbors=" +
      Math.min(t.k, data.length) +
      ")",
    tree:
      "tree.DecisionTreeClassifier(max_depth=" + t.depth + ",random_state=42)",
    bayes: "naive_bayes.GaussianNB()",
    dbscan: "cluster.DBSCAN(eps=" + t.eps + ", min_samples=" + t.min + ")",
    kmeans:
      "cluster.KMeans(n_clusters=" +
      Math.min(t.k, data.length) +
      ", random_state=42)",
    pca: "decomposition.PCA(n_components=1)",
  };
  const code: Record<string, string> = simple(id)
    ? {}
    : implementations({ id, data, params: t, seed: 42 });
  if (simple(id)) {
    code["From scratch"] =
      input +
      `# Start from a horizontal line at zero.
w = b = 0.0
alpha = ${t.rate}
n = len(rows)
for step in range(100):
    # Accumulate both gradients at the same weights.
    dw = db = 0.0
    for x, y, _ in rows:
        error = w*x + b - y
        dw += 2*error*x/n
        db += 2*error/n
    # Take one simultaneous step.
    w -= alpha*dw
    b -= alpha*db
mse = sum((w*x+b-y)**2 for x,y,_ in rows)/n
print("weight", w, "bias", b, "MSE", mse)`;
    code.NumPy =
      imports +
      `# Append a column of ones for the intercept.
A = np.column_stack([X[:,0], np.ones(len(X))])
y = X[:,1]
# Solve without explicitly inverting A.T @ A.
w, b = np.linalg.lstsq(A, y, rcond=None)[0]
print(w, b, np.mean((w*X[:,0]+b-y)**2))`;
  }
  const family = models[id].split(".")[0];
  code["scikit-learn"] =
    imports +
    "from sklearn import " +
    family +
    (id === "polynomial" ? ", preprocessing, linear_model" : "") +
    "\nmodel = " +
    models[id] +
    "\n" +
    (isReg(id)
      ? 'model.fit(X[:, :1], X[:, 1])\nprint(model.predict(X[:, :1]))\nprint("R²", model.score(X[:, :1], X[:, 1]))'
      : isClass(id)
        ? "model.fit(X[:, :2], X[:, 2])\nprint(model.predict(X[:, :2]))"
        : "print(model." +
          (id === "pca" ? "fit_transform" : "fit_predict") +
          "(X[:, :2]))");
  return code;
}
// An opaque-origin iframe starts a disposable worker. Its CSP only permits runtime assets.
function sandbox() {
  const assets = location.origin + "/python/";
  const worker = `self.onmessage=async({data:code})=>{
 try{
 const {loadPyodide}=await import("${assets}pyodide.mjs")
 const py=await loadPyodide({indexURL:"${assets}",stdout:s=>postMessage({out:s}),stderr:s=>postMessage({out:s})})
 await py.loadPackagesFromImports(code)
 await py.runPythonAsync(code)
 postMessage({done:true})
 }catch(e){postMessage({error:String(e)})}
 }`;
  return `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline' 'unsafe-eval' blob: ${assets}; worker-src blob:; connect-src ${assets} blob:; object-src 'none'"><script>
 const w=new Worker(URL.createObjectURL(new Blob([${JSON.stringify(worker)}],{type:'text/javascript'})))
 w.onmessage=e=>parent.postMessage(e.data,'*')
 w.onerror=e=>parent.postMessage({error:e.message||'Worker failed'},'*')
 onmessage=e=>{if(e.source===parent)w.postMessage(e.data)}
 parent.postMessage({ready:true},'*')
 </script>`;
}
export default function Code(
  props: { run: Run } | { snippet: string; lesson: string },
) {
  const key = "run" in props ? props.run.config.id : "concept-" + props.lesson;
  const samples: Record<string, string> =
      "run" in props
        ? examples(props.run)
        : { "Lesson example": props.snippet },
    [kind, setKind] = useState(
      () => sessionStorage.getItem("kind-" + key) || Object.keys(samples)[0],
    ),
    [text, setText] = useState(
      () => sessionStorage.getItem("code-" + key) || samples[kind],
    ),
    [out, log] = useState(""),
    [busy, setBusy] = useState(false),
    frame = useRef<HTMLIFrameElement>(null),
    timer = useRef<number>(0),
    { resolvedTheme } = useTheme();
  function stop() {
    window.clearTimeout(timer.current);
    setBusy(false);
  }
  useEffect(() => {
    if (!busy) return;
    let count = 0;
    function onMessage(e: MessageEvent) {
      if (e.source !== frame.current?.contentWindow || !e.data) return;
      if (e.data.ready) frame.current?.contentWindow?.postMessage(text, "*");
      else if (e.data.done || e.data.error) {
        log(
          (s) =>
            s +
            (e.data.error ? String(e.data.error).slice(-4000) : "✓ Finished"),
        );
        stop();
      } else if (typeof e.data.out === "string") {
        count += e.data.out.length + 1;
        if (count > 32000) {
          log((s) => s + "Output limit reached.");
          stop();
        } else log((s) => s + e.data.out + "\n");
      }
    }
    window.addEventListener("message", onMessage);
    timer.current = window.setTimeout(() => {
      log((s) => s + "Execution stopped after 60 seconds.");
      stop();
    }, 60000);
    return () => {
      window.removeEventListener("message", onMessage);
      clearTimeout(timer.current);
    };
  }, [busy, text]);
  function edit(s: string) {
    setText(s);
    sessionStorage.setItem("code-" + key, s);
    sessionStorage.setItem("draft-" + key + kind, s);
  }
  return (
    <div className="stack box">
      <div className="row flex-wrap">
        <h3 className="grow">Python laboratory</h3>
        <select
          disabled={busy}
          aria-label="Implementation"
          value={kind}
          onChange={(e) => {
            const next = e.target.value;
            setKind(next);
            sessionStorage.setItem("kind-" + key, next);
            const value =
              sessionStorage.getItem("draft-" + key + next) ?? samples[next];
            setText(value);
            sessionStorage.setItem("code-" + key, value);
          }}
        >
          {Object.keys(samples).map((k) => (
            <option key={k}>{k}</option>
          ))}
        </select>
        <Button disabled={busy} onClick={() => edit(samples[kind])}>
          Reset code
        </Button>
        <Button onClick={() => navigator.clipboard.writeText(text)}>
          Copy
        </Button>
        <Button onClick={() => download(key + ".py", text)}>
          Download .py
        </Button>
        <Button
          variant="primary"
          onClick={() => {
            if (busy) {
              stop();
              log((s) => s + "Stopped");
            } else {
              log("");
              setBusy(true);
            }
          }}
        >
          {busy ? "Stop" : "Run Python"}
        </Button>
      </div>
      <p>
        Reset code restores the current example. Each run starts a clean Python
        session in your browser. Available packages include NumPy, SciPy and
        scikit-learn.
      </p>
      <Editor
        language="python"
        theme={resolvedTheme === "dark" ? "vs-dark" : "light"}
        value={text}
        onChange={(v) => edit(v || "")}
        height="410px"
        options={{
          minimap: { enabled: false },
          readOnly: busy,
          fontSize: 14,
          automaticLayout: true,
          scrollBeyondLastLine: false,
        }}
      />
      {busy && (
        <iframe
          hidden
          title="Isolated Python runtime"
          sandbox="allow-scripts"
          srcDoc={sandbox()}
          ref={frame}
        />
      )}
      <strong>Output {busy && "· Running…"}</strong>
      <pre role="status">
        {out || "Run your program to inspect the output."}
      </pre>
      {"run" in props && simple(props.run.config.id) && (
        <details>
          <summary>Walk through the implementation</summary>
          <ol className="article">
            <li>
              Read rows as x, y and an unused class label. Initialize w and b to
              zero.
            </li>
            <li>
              Compute each signed prediction error. Multiply by 2/n for the bias
              derivative and by x again for the weight derivative.
            </li>
            <li>
              Accumulate over all rows before subtracting either gradient.
              Repeat 100 times.
            </li>
            <li>
              Compute fresh errors at the final parameters. Squaring and
              averaging reports training MSE. Compare this against NumPy’s
              direct least-squares solution.
            </li>
            <li>
              If numbers overflow, reduce α. If a library import fails, verify
              the local Python assets.
            </li>
          </ol>
        </details>
      )}
    </div>
  );
}
