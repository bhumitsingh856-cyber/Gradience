"use client";
import { useSession } from "@/components/layout/auth";
import Link from "next/link";
import dynamic from "next/dynamic";
import { useEffect, useState, useMemo } from "react";
import { Group, Panel, Separator } from "react-resizable-panels";
import {
  Undo2,
  Redo2,
  Maximize2,
  Minimize2,
  PanelLeft,
  Save,
  Bookmark,
  MessageSquareText,
  NotebookPen,
  RotateCcw,
  ChevronRight,
  Check,
} from "lucide-react";
import {
  type Id,
  registry,
  ids,
  evaluate,
  simple,
  iterative,
  preset,
  isReg,
} from "@/algorithms";
import { current, makeLab, parseRun } from "@/store";
import {
  useLocal,
  mark,
  list,
  write,
  save,
  all,
  num,
  download,
  type Saved,
} from "@/lib/local";
import { Modal, Icon, Button } from "@/components/ui";
import { Scatter } from "@/components/visualization/Scatter";
import { Controls, Toolbar } from "@/components/playground/Controls";
import { Inspector } from "@/components/playground/Inspector";
import { Contour, History } from "@/components/visualization/Loss";
import { Chapter } from "@/components/Chapter";
import { Practice, Evaluation } from "@/components/Lesson";
const Surface = dynamic(() => import("@/components/visualization/Surface"), {
  ssr: false,
  loading: () => <p>Preparing surface…</p>,
});
const Code = dynamic(() => import("@/components/playground/Code"), {
  ssr: false,
});
const Tutor = dynamic(() => import("@/components/playground/Tutor"), {
  ssr: false,
});
function useReport(
  c: Parameters<typeof evaluate>[0],
  frame: Parameters<typeof evaluate>[1],
) {
  return useMemo(() => evaluate(c, frame), [c, frame]);
}
const tabs = [
  "Learn",
  "Mathematics",
  "Playground",
  "Implementation",
  "Practice",
];
export default function Workspace({
  id,
  standalone,
}: {
  id: Id;
  standalone?: boolean;
}) {
  const { token, login, ready } = useSession();
  const authKey = "gradience-auth-" + id;
  const [lab] = useState(() => makeLab(id)),
    { run, playing, speed, undo, past, future, error, load } = lab(),
    { config: c } = run;
  const [tab, switchTab] = useState(standalone ? "Playground" : "Learn"),
    [notesOpen, setNotesOpen] = useState(false),
    [evaluation, setEval] = useState(false),
    [view, setView] = useState(id === "descent" ? "Contours" : "Model"),
    [full, setFull] = useState(false),
    [side, setSide] = useState(false),
    [ai, setAi] = useState(false),
    [compare, setCompare] = useState(false),
    [saving, setSaving] = useState(false),
    [saved, setSaved] = useState<Saved>(),
    [name, setName] = useState<string>(registry[id][0]),
    [notice, setNotice] = useState(""),
    [narrow, setNarrow] = useState(
      () => matchMedia("(max-width: 900px)").matches,
    );
  function setTab(t: string) {
    if (!tabs.includes(t)) return;
    if (t !== "Playground") {
      lab.setState({ playing: false });
      setFull(false);
    }
    switchTab(t);
    history.replaceState(null, "", "#" + t);
    window.scrollTo(0, 0);
  }
  useEffect(() => {
    if (!ai || token) return;
    const persist = () => {
      const { run, variable, selected } = lab.getState();
      try {
        sessionStorage.setItem(
          authKey,
          JSON.stringify({
            ...run,
            version: 1,
            tab,
            view,
            variable,
            selected,
            key: saved?.key,
          }),
        );
      } catch {
        setNotice("Storage is full. Save your run before leaving this page.");
      }
    };
    persist();
    window.addEventListener("pagehide", persist);
    return () => window.removeEventListener("pagehide", persist);
  }, [ai, authKey, lab, token, tab, view, saved]);
  useEffect(() => {
    if (!ready || !token) return;
    const raw = sessionStorage.getItem(authKey);
    if (!raw) return;
    sessionStorage.removeItem(authKey);
    if (ai) return;
    try {
      const value = JSON.parse(raw);
      const restored = parseRun(value);
      if (restored.config.id !== id) return;
      lab.getState().replace(restored, false);
      lab.setState({
        selected:
          Number.isInteger(value.selected) &&
          value.selected >= 0 &&
          value.selected < restored.config.data.length
            ? value.selected
            : 0,
        variable: ["w", "b", "x", "y", "ŷ", "α", "n", "L"].includes(
          value.variable,
        )
          ? value.variable
          : "w",
      });
      if (value.key)
        all().then((items) => {
          const item = items.find((i) => i.key === value.key);
          setSaved(item);
          if (item) setName(item.name);
        });
      if (
        simple(id) &&
        ["Model", "Contours", "3D surface"].includes(value.view)
      )
        setView(value.view);
      if (tabs.includes(value.tab)) switchTab(value.tab);
      setAi(true);
    } catch {
      setNotice("Could not restore the previous AI session.");
    }
  }, [authKey, id, lab, ready, token, ai]);
  const [panelLayout] = useState(() => {
    try {
      return (
        JSON.parse(localStorage.getItem("gradience:layout") || "null") ||
        undefined
      );
    } catch {
      return undefined;
    }
  });
  const notes = useLocal("note-" + id),
    starred = list(useLocal("stars")).includes(id),
    done = list(useLocal("done")).includes(id);
  useEffect(() => {
    mark("recent", id);
    const raw = sessionStorage.getItem("resume");
    if (raw) {
      try {
        const v = JSON.parse(raw),
          run = parseRun(v);
        if (run.config.id === id) {
          lab.getState().replace(run, false);
          switchTab("Playground");
          if (v.key)
            all().then((items) => {
              const item = items.find((t) => t.key === v.key);
              setSaved(item);
              if (item) setName(item.name);
            });
        }
      } catch {
        setNotice("Could not restore this experiment.");
      }
      sessionStorage.removeItem("resume");
    }
    function sync() {
      const key = location.hash.slice(1);
      if (tabs.includes(key)) switchTab(key);
      if (key === "Notes") setNotesOpen(true);
      if (key === "Visualize" || key === "Evaluation") switchTab("Playground");
      if (key === "Evaluation") setEval(true);
    }
    sync();
    window.addEventListener("hashchange", sync);
    const m = matchMedia("(max-width: 900px)"),
      resize = () => setNarrow(m.matches);
    resize();
    m.addEventListener("change", resize);
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") setFull(false);
      if (
        !document.querySelector(".work .toolbar") ||
        e.target !== document.body ||
        e.ctrlKey ||
        e.metaKey ||
        !iterative(id)
      )
        return;
      const s = lab.getState();
      if (e.key === " ") {
        e.preventDefault();
        s.play();
      } else if (e.key === "ArrowRight") {
        if (s.run.cursor < s.run.history.length - 1) s.jump(s.run.cursor + 1);
        else s.step();
      } else if (e.key === "ArrowLeft") s.jump(s.run.cursor - 1);
    };
    window.addEventListener("keydown", key);
    return () => {
      m.removeEventListener("change", resize);
      window.removeEventListener("keydown", key);
      window.removeEventListener("hashchange", sync);
    };
  }, [id, lab]);
  useEffect(() => {
    if (!playing) return;
    const t = setInterval(() => lab.getState().step(true), 1000 / speed);
    return () => clearInterval(t);
  }, [playing, speed, lab]);
  const r = useReport(c, current(run));
  const center = (
    <div className="stack">
      <div className="box flush">
        <div className="row flex-wrap panelhead">
          {(simple(id) ? ["Model", "Contours", "3D surface"] : ["Model"]).map(
            (v) => (
              <button
                key={v}
                className="chip"
                aria-pressed={view === v}
                onClick={() => setView(v)}
              >
                {v}
              </button>
            ),
          )}
          <span className="grow" />
          <code>
            {Object.keys(r.metrics)[0]} {num(Object.values(r.metrics)[0], 4)}
          </code>
          {isReg(id) && past.length > 0 && (
            <label className="muted">
              <input
                type="checkbox"
                checked={compare}
                onChange={() => setCompare(!compare)}
              />{" "}
              Previous model
            </label>
          )}
        </div>
        {iterative(id) && <Toolbar lab={lab} />}
        {view === "Model" ? (
          <Scatter
            lab={lab}
            run={run}
            previous={compare ? past.at(-1) : undefined}
          />
        ) : view === "Contours" ? (
          <Contour run={run} />
        ) : (
          <Surface run={run} />
        )}
      </div>
      <div className="metrics">
        {Object.entries(r.metrics).map(([key, val]) => (
          <div key={key}>
            <span>{key}</span>
            <strong>
              {[
                "TP",
                "FP",
                "TN",
                "FN",
                "Nodes",
                "Clusters",
                "Noise",
                "Centroids",
              ].includes(key)
                ? val
                : num(val, 4)}
            </strong>
          </div>
        ))}
      </div>
      {iterative(id) && <History run={run} />}
      <details className="fold">
        <summary>Guide this experiment</summary>
        <p>
          {registry[id][3]} Predict what will happen if you{" "}
          {iterative(id)
            ? "advance one step"
            : "move a point near the edge of a group"}
          . Try it and compare the first metric above with its previous value.
          Select a point and open the inspector to explain the result.
        </p>
      </details>
      <details className="fold">
        <summary>Equation inspector</summary>
        <Inspector lab={lab} />
      </details>
    </div>
  );
  const controls = (
    <div className="stack">
      <Controls lab={lab} />
      <Button
        aria-pressed={evaluation}
        onClick={() => {
          setEval(!evaluation);
          if (!evaluation)
            setTimeout(
              () => document.getElementById("evaluation")?.scrollIntoView(),
              80,
            );
        }}
      >
        Evaluation
      </Button>
    </div>
  );
  return (
    <main
      className={
        "work " +
        (full ? "full" : "") +
        (tab === "Playground" ? " inLab" : " studying")
      }
    >
      <div className="sectionhead">
        <div className="row muted">
          <Icon label="Curriculum" onClick={() => setSide(!side)}>
            <PanelLeft />
          </Icon>
          <Link href="/algorithms">Algorithms</Link>
          <ChevronRight size={14} />
          {registry[id][1]}
        </div>
        <div className="row flex-wrap labActions">
          <Icon label="Notes" onClick={() => setNotesOpen(true)}>
            <NotebookPen />
          </Icon>
          {tab === "Playground" && (
            <>
              <Icon label="Undo" disabled={!past.length} onClick={() => undo()}>
                <Undo2 />
              </Icon>
              <Icon
                label="Redo"
                disabled={!future.length}
                onClick={() => undo(true)}
              >
                <Redo2 />
              </Icon>
              <Icon
                label="Reset experiment"
                onClick={() => {
                  if (confirm("Restore the initial dataset and parameters?"))
                    load(preset(id));
                }}
              >
                <RotateCcw />
              </Icon>
            </>
          )}
          <Icon
            label="Bookmark"
            aria-pressed={starred}
            onClick={() => mark("stars", id, true)}
          >
            <Bookmark fill={starred ? "currentColor" : "none"} />
          </Icon>
          {tab === "Playground" && (
            <>
              <Icon label="Toggle fullscreen" onClick={() => setFull(!full)}>
                {full ? <Minimize2 /> : <Maximize2 />}
              </Icon>
              <Button onClick={() => setSaving(true)}>
                <Save /> Save
              </Button>
            </>
          )}
          <Button
            variant="primary"
            disabled={!ready}
            aria-expanded={ai}
            onClick={() => {
              if (ai) sessionStorage.removeItem(authKey);
              else if (!token) {
                lab.setState({ playing: false });
                login?.();
              }
              setAi(!ai);
            }}
          >
            <MessageSquareText /> Ask AI
          </Button>
        </div>
      </div>
      <div className="workhead sectionhead">
        <h1>
          {standalone ? "ML playground · " : ""}
          {registry[id][0]}
        </h1>
        <button
          className="chip row"
          aria-pressed={done}
          onClick={() => mark("done", id, true)}
        >
          <Check size={15} />
          {done ? "Completed" : "Mark complete"}
        </button>
      </div>
      <div className="tabs">
        {tabs.map((t) => (
          <button key={t} aria-pressed={tab === t} onClick={() => setTab(t)}>
            {t}
          </button>
        ))}
      </div>
      {(error || notice) && (
        <div role="status" className="alert sectionhead">
          {error || notice}
          <button
            onClick={() => {
              lab.setState({ error: "" });
              setNotice("");
            }}
          >
            Dismiss
          </button>
        </div>
      )}
      <div className="workbody">
        {side && (
          <aside className="stack box curriculum">
            <h3>Curriculum</h3>
            {ids.map((a) => (
              <Link
                key={a}
                className={id === a ? "accent" : ""}
                href={"/learn/" + a}
              >
                {registry[a][0]}
              </Link>
            ))}
            <Link href="/roadmap" className="link">
              All modules →
            </Link>
          </aside>
        )}
        <div className="grow min-w-0 stack">
          {tab === "Playground" &&
            (narrow || side || ai ? (
              <div className="labgrid">
                {center}
                {controls}
              </div>
            ) : (
              <Group
                orientation="horizontal"
                onLayoutChanged={(layout) =>
                  write("layout", JSON.stringify(layout))
                }
                defaultLayout={panelLayout}
              >
                <Panel id="plot" defaultSize="72%" minSize="50%">
                  {center}
                </Panel>
                <Separator className="resize" />
                <Panel id="parameters" defaultSize="28%" minSize="240px">
                  {controls}
                </Panel>
              </Group>
            ))}
          {tab === "Playground" && evaluation && (
            <section id="evaluation">
              <Evaluation run={run} />
            </section>
          )}
          {(tab === "Learn" || tab === "Mathematics") && (
            <Chapter
              id={id}
              math={tab === "Mathematics"}
              go={setTab}
              lab={lab}
            />
          )}
          {tab === "Practice" && <Practice lab={lab} go={setTab} />}

          <Modal
            title="Notes"
            open={notesOpen}
            close={() => setNotesOpen(false)}
          >
            <label className="stack box">
              Private notes on this device
              <textarea
                rows={10}
                value={notes}
                onChange={(e) => write("note-" + id, e.target.value)}
              />
            </label>
          </Modal>
          <div hidden={tab !== "Implementation"}>
            {tab === "Implementation" && <Code run={run} />}
          </div>
        </div>
        {ai && (
          <aside className="tutor">
            <Button
              onClick={() => {
                sessionStorage.removeItem(authKey);
                setAi(false);
              }}
            >
              Close tutor
            </Button>
            <Tutor lab={lab} lesson={tab} />
          </aside>
        )}
      </div>
      <Modal
        open={saving}
        close={() => setSaving(false)}
        title="Save experiment"
      >
        <label className="stack">
          Experiment name
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={80}
          />
        </label>
        <Button
          variant="primary"
          disabled={!name.trim()}
          onClick={async () => {
            try {
              const key = await save(run, name, saved);
              setSaved((await all()).find((v) => v.key === key));
              setSaving(false);
              setNotice("Saved on this device.");
            } catch {
              setNotice("Saving failed. Check browser storage permissions.");
              setSaving(false);
            }
          }}
        >
          {saved ? "Save new version" : "Save locally"}
        </Button>
        <Button
          onClick={() =>
            download(
              id + ".json",
              JSON.stringify({ ...run, version: 1 }),
              "application/json",
            )
          }
        >
          Export JSON
        </Button>
        <Link href="/saved" className="link">
          Manage saved experiments
        </Link>
      </Modal>
    </main>
  );
}
