"use client";
import { useEffect, useState, useRef } from "react";
import katex from "katex";
import "katex/dist/katex.min.css";
import Link from "next/link";
import { z } from "zod";
import { api } from "@/lib/api";
import axios from "axios";
import {
  Check,
  Copy,
  RotateCcw,
  SendHorizontal,
  Sparkles,
  Square,
  ExternalLink,
} from "lucide-react";
import { type Lab, current } from "@/store";
import {
  registry,
  evaluate,
  generate,
  preset,
  simple,
  mean,
} from "@/algorithms";
import { Account, useSession } from "@/components/layout/auth";
import { Button } from "@/components/ui";
import { read } from "@/lib/local";

const command = z
  .object({
    action: z.enum([
      "rate",
      "step",
      "start",
      "pause",
      "reset",
      "generate",
      "select",
      "highlight",
    ]),
    value: z.number().finite(),
    reason: z.string().max(500),
  })
  .strict();
type Command = z.infer<typeof command>;
const response = z.object({
  answer: z.string(),
  command: command.nullable(),
  sources: z.array(z.string()),
});

function apply(lab: Lab, cmd: Command) {
  const s = lab.getState(),
    c = s.run.config;
  switch (cmd.action) {
    case "rate":
      if (cmd.value >= 0.0001 && cmd.value <= 1) s.change({ rate: cmd.value });
      break;
    case "step":
      s.step();
      break;
    case "start":
      if (!s.playing) s.play();
      break;
    case "pause":
      lab.setState({ playing: false });
      break;
    case "select":
      lab.setState({
        selected: Math.min(
          c.data.length - 1,
          Math.max(0, Math.floor(cmd.value)),
        ),
      });
      break;
    case "highlight":
      if (simple(c.id))
        lab.setState({ variable: ["w", "b", "α", "L"][cmd.value] || "w" });
      break;
    case "reset":
      if (confirm("Reset this experiment?")) s.load(preset(c.id));
      break;
    case "generate":
      if (confirm("Replace the current dataset with a new sample?"))
        s.load({
          ...c,
          seed: c.seed + 1,
          data: generate(registry[c.id][2], c.seed + 1, c.data.length),
        });
      break;
  }
}

type Turn = { question: string; answer: string; sources: string[] };

function Source({ source }: { source: string }) {
  const match = /^(algorithms|deep|fundamentals)\/([a-z0-9-]+)\.mdx$/.exec(
    source,
  );
  if (!match) return <span className="tutorSourceChip">{source}</span>;
  const [, track, slug] = match;
  const base =
    track === "algorithms" ? "learn" : track === "deep" ? "deep" : "course";
  return (
    <Link href={"/" + base + "/" + slug} className="tutorSourceChip">
      {slug.replaceAll("-", " ")} <ExternalLink size={11} />
    </Link>
  );
}

function MathText({ text }: { text: string }) {
  return text
    .split(/(\$\$[\s\S]+?\$\$|\$[^$\n]+\$|\\\([\s\S]+?\\\)|\\\[[\s\S]+?\\\])/g)
    .map((part, i) => {
      if (i % 2 === 0 || part.length > 2048) return part;
      const displayMode = part.startsWith("$$") || part.startsWith("\\[");
      const edge = part.startsWith("\\") || displayMode ? 2 : 1;
      try {
        const html = katex.renderToString(part.slice(edge, -edge), {
          displayMode,
          trust: false,
          maxExpand: 300,
          maxSize: 10,
        });
        return <span key={i} dangerouslySetInnerHTML={{ __html: html }} />;
      } catch {
        return part;
      }
    });
}

function FormattedAnswer({ text }: { text: string }) {
  const blocks = text
    .split(/(```[\s\S]*?```)/g)
    .flatMap((block) =>
      block.startsWith("```")
        ? [block]
        : block.split(/(^\|.+\| *\n\|[ :|-]+\| *(?:\n\|.*\| *)+)/gm),
    );
  return (
    <div className="stack" style={{ gap: "8px" }}>
      {blocks.map((block, idx) => {
        if (block.startsWith("|") && /^\|[ :|-]+\| *$/m.test(block)) {
          const rows = block
            .trim()
            .split("\n")
            .map((row) => row.trim().slice(1, -1).split("|"));
          return (
            <div key={idx} style={{ overflowX: "auto" }}>
              <table>
                <thead>
                  <tr>
                    {rows[0].map((v, i) => (
                      <th key={i}>{v}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {rows.slice(2).map((row, i) => (
                    <tr key={i}>
                      {row.map((v, j) => (
                        <td key={j}>
                          <MathText text={v} />
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          );
        }
        if (block.startsWith("```") && block.endsWith("```")) {
          const lines = block.slice(3, -3).split("\n");
          const code = (
            lines[0]?.trim().match(/^[a-z0-9]+$/i) ? lines.slice(1) : lines
          )
            .join("\n")
            .trim();
          return (
            <pre
              key={idx}
              style={{
                margin: 0,
                padding: "10px 12px",
                borderRadius: "8px",
                background: "var(--bg)",
                border: "1px solid var(--border)",
                fontSize: "12.5px",
                overflowX: "auto",
              }}
            >
              <code>{code}</code>
            </pre>
          );
        }
        return (
          <div
            key={idx}
            className="whitespace-pre-wrap"
            style={{ fontSize: "13.5px" }}
          >
            {block.split(/(`[^`\n]+`|\*\*[^*\n]+\*\*)/g).map((part, j) => {
              if (part.startsWith("`") && part.endsWith("`")) {
                return (
                  <code
                    key={j}
                    style={{
                      padding: "1px 5px",
                      borderRadius: "4px",
                      background: "var(--layer)",
                      fontSize: "12.5px",
                    }}
                  >
                    {part.slice(1, -1)}
                  </code>
                );
              }
              if (part.startsWith("**") && part.endsWith("**")) {
                return <strong key={j}>{part.slice(2, -2)}</strong>;
              }
              return <MathText key={j} text={part} />;
            })}
          </div>
        );
      })}
    </div>
  );
}

export default function Tutor(props: Parameters<typeof Conversation>[0]) {
  const { userId } = useSession();
  return (
    <Conversation
      key={JSON.stringify([
        userId,
        props.track,
        props.chapter,
        props.lab?.getState().run.config.id,
      ])}
      {...props}
    />
  );
}

function Conversation({
  lab,
  lesson = "General",
  chapter,
  track,
}: {
  lab?: Lab;
  lesson?: string;
  chapter?: string;
  track?: "deep" | "fundamentals";
}) {
  const { token, ready, userId } = useSession(),
    id = lab?.getState().run.config.id || "general",
    guestKey = "tutor-" + (chapter ? track + "-" + chapter : id),
    key = userId ? guestKey + "-" + userId : guestKey,
    [question, set] = useState(""),
    [messages, append] = useState<Turn[]>([]),
    [error, report] = useState(""),
    [pending, offer] = useState<Command | null>(null),
    [busy, status] = useState(""),
    [partial, stream] = useState(""),
    [copiedIdx, setCopiedIdx] = useState<number | null>(null),
    controller = useRef<AbortController | null>(null),
    snapshot = useRef<ReturnType<Lab["getState"]>["run"] | undefined>(
      undefined,
    ),
    sending = useRef(false);

  useEffect(() => () => controller.current?.abort(), []);
  useEffect(() => {
    if (!ready) return;
    if (userId && sessionStorage.getItem(guestKey + "-resume")) {
      const draft = sessionStorage.getItem(guestKey);
      if (draft) {
        sessionStorage.setItem(key, draft);
        sessionStorage.setItem(key + "-resume", "1");
      }
      sessionStorage.removeItem(guestKey);
      sessionStorage.removeItem(guestKey + "-resume");
    }
    set(sessionStorage.getItem(key) || "");
  }, [key, guestKey, userId, ready]);

  async function send() {
    if (!token || !question.trim() || sending.current) return;
    sending.current = true;
    report("");
    sessionStorage.removeItem(key + "-resume");
    status("Connecting…");
    const request = new AbortController();
    controller.current = request;
    offer(null);
    const state = lab?.getState(),
      run = state?.run,
      c = run?.config,
      f = run && current(run),
      r = c && f ? evaluate(c, f) : undefined;
    const context = {
      algorithm: id,
      lesson,
      chapter,
      track,
      experiment: chapter
        ? (
            document.querySelector<HTMLElement>("figure.mini")?.dataset
              .experiment ?? document.querySelector("figure.mini")?.textContent
          )?.slice(0, 1500)
        : undefined,
      completed: read(
        chapter ? (track === "deep" ? "deep" : "course") : "done",
      ),
      ...(state && run && c && f && r
        ? {
            iteration: run.cursor,
            playing: state.playing,
            parameters: c.params,
            weights: f.weights,
            centers: id === "kmeans" ? f.centers : undefined,
            class_counts: c.data.reduce(
              (counts, p) => {
                counts[p.c] = (counts[p.c] || 0) + 1;
                return counts;
              },
              {} as Record<number, number>,
            ),
            covariance: r.pc ? [r.pc.xx, r.pc.xy, r.pc.yy] : undefined,
            rule: r.rule?.slice(0, 800),
            bias: f.b,
            losses: run.history
              .slice(Math.max(0, run.cursor - 9), run.cursor + 1)
              .map((q) => q.loss),
            metrics: r.metrics,
            gradients: r.gradients,
            bias_gradient: r.db,
            selected: c.data[state.selected],
            prediction: r.predictions[state.selected],
            variable: state.variable,
            rows: c.data.length,
            mean_x: mean(c.data.map((p) => p.x)),
            mean_y: mean(c.data.map((p) => p.y)),
          }
        : {}),
      code:
        lesson === "Implementation"
          ? sessionStorage.getItem("code-" + id)?.slice(0, 2200)
          : undefined,
    };
    try {
      const res = await api.post(
        "/tutor",
        { question, context },
        {
          headers: { Authorization: "Bearer " + (await token()) },
          timeout: 85000,
          adapter: "fetch",
          signal: request.signal,
          responseType: "stream",
        },
      );
      const reader = (res.data as ReadableStream<BufferSource>)
        .pipeThrough(new TextDecoderStream())
        .getReader();
      let buffer = "",
        reply: z.infer<typeof response> | undefined;
      status("Reviewing your question…");
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += value;
        const frames = buffer.split(/\r?\n\r?\n/);
        buffer = frames.pop() || "";
        for (const frame of frames) {
          const [event, data] = frame.split(/\r?\n/);
          if (!data?.startsWith("data: ")) continue;
          const content = JSON.parse(data.slice(6));
          if (event === "event: sources") status("Writing an explanation…");
          if (event === "event: error") throw Error("Tutor failed");
          if (event === "event: token" && typeof content === "string")
            stream((s) => s + content);
          if (event === "event: answer") reply = response.parse(content);
        }
      }
      if (!reply) throw Error("Incomplete reply");
      const { answer, sources } = reply;
      snapshot.current = run;
      append((m) => [...m, { question, answer, sources }]);
      offer(reply.command);
      set("");
      sessionStorage.removeItem(key);
    } catch (e) {
      const code = axios.isAxiosError(e) ? e.response?.status : undefined;
      report(
        request.signal.aborted
          ? "Stopped. Your question is still editable."
          : code === 401
            ? "Your session expired. Sign in again."
            : code === 429
              ? "Hourly question limit reached. Try again next hour."
              : code === 503
                ? "Tutor service unavailable. Check the server’s database connection and tutor settings."
                : code === 422
                  ? "The experiment context could not be read. Check your inputs and retry."
                  : code === undefined && axios.isAxiosError(e)
                    ? "Cannot reach the tutor API. Check the API server and allowed web origin."
                    : "The reply was interrupted. Your draft is saved. Try again.",
      );
    } finally {
      stream("");
      status("");
      sending.current = false;
    }
  }

  useEffect(() => {
    if (ready && token && question && sessionStorage.getItem(key + "-resume"))
      void send();
  });

  const topicName =
    id !== "general" ? registry[id][0] : chapter ? lesson : "ML & DL concepts";

  const prompts = lab
    ? [
        "Explain my current prediction using the selected row.",
        "What should I inspect in this run?",
      ]
    : chapter === "lenet"
      ? [
          "Why use pooling layers?",
          "How many weights does C3 learn?",
          "Compare LeNet-5 with AlexNet.",
        ]
      : chapter
        ? [
            "Explain this lesson using a small numerical example.",
            "Walk me through the current simulation.",
            "Give me one hint for the practice question.",
          ]
        : [
            "Explain overfitting using a small example.",
            "Compare LeNet-5 with modern CNNs.",
            "Quiz me on gradient descent.",
          ];

  return (
    <div className="box studyTutor">
      <div className="tutorHeader">
        <div className="tutorIdentity">
          <div className="tutorAvatar">
            <Sparkles size={16} />
          </div>
          <div>
            <h3 style={{ margin: 0, fontSize: "15px" }}>AI Tutor</h3>
            <small style={{ fontSize: "11.5px", color: "var(--muted)" }}>
              Ask about {topicName}
            </small>
          </div>
        </div>
        {messages.length > 0 && (
          <button
            type="button"
            className="btn ghost"
            style={{ minHeight: "30px", padding: "0 8px", fontSize: "12px" }}
            onClick={() => {
              append([]);
              offer(null);
              report("");
            }}
          >
            <RotateCcw size={13} /> New chat
          </button>
        )}
      </div>

      <p style={{ margin: 0, fontSize: "12.5px" }}>
        Shares your question, progress and{" "}
        {id !== "general" ? "experiment summary" : "lesson context"} when you
        ask. {!token && "Sign in for AI replies."}
      </p>

      {!messages.length && !busy && !question && (
        <div className="tutorPromptChips">
          {prompts.map((q) => (
            <button
              type="button"
              key={q}
              onClick={() => {
                set(q);
                sessionStorage.setItem(key, q);
              }}
            >
              {q}
            </button>
          ))}
        </div>
      )}

      {(messages.length > 0 || partial) && (
        <div className="tutorMessages">
          {messages.map((m, i) => (
            <div key={i} className="stack" style={{ gap: "8px" }}>
              <div className="tutorBubbleUser">{m.question}</div>
              <div className="tutorBubbleAssistant">
                <FormattedAnswer text={m.answer} />
                <div
                  className="row"
                  style={{
                    justifyContent: "space-between",
                    flexWrap: "wrap",
                    gap: "8px",
                  }}
                >
                  <div className="tutorSources">
                    {m.sources.map((source) => (
                      <Source key={source} source={source} />
                    ))}
                  </div>
                  <button
                    type="button"
                    className="btn ghost"
                    style={{
                      minHeight: "26px",
                      padding: "0 6px",
                      fontSize: "11.5px",
                    }}
                    onClick={() => {
                      navigator.clipboard?.writeText(m.answer);
                      setCopiedIdx(i);
                      setTimeout(() => setCopiedIdx(null), 1500);
                    }}
                  >
                    {copiedIdx === i ? <Check size={12} /> : <Copy size={12} />}
                    {copiedIdx === i ? "Copied" : "Copy"}
                  </button>
                </div>
              </div>
            </div>
          ))}
          {partial && (
            <div className="tutorBubbleAssistant">
              <FormattedAnswer text={partial} />
            </div>
          )}
        </div>
      )}

      {error && (
        <p
          role="status"
          style={{ margin: 0, fontSize: "13px", color: "var(--amber)" }}
        >
          {error}
        </p>
      )}

      {pending && lab && (
        <div className="tutorActionCard">
          <strong style={{ fontSize: "13px" }}>
            Suggested experiment update
          </strong>
          <p style={{ margin: 0, fontSize: "13px" }}>{pending.reason}</p>
          <div className="row flex-wrap">
            <Button
              variant="primary"
              onClick={() => {
                if (lab.getState().run === snapshot.current)
                  apply(lab, pending);
                else
                  report(
                    "The experiment has changed. Ask again for an updated suggestion.",
                  );
                offer(null);
              }}
            >
              Apply {pending.action} · {pending.value}
            </Button>
            <Button onClick={() => offer(null)}>Dismiss suggestion</Button>
          </div>
        </div>
      )}

      <div className="tutorComposer">
        <div className="tutorInputRow">
          <textarea
            disabled={!!busy}
            aria-label="Question"
            rows={chapter ? 1 : 2}
            maxLength={1600}
            placeholder={
              lab
                ? "Why isn’t my model learning?"
                : chapter
                  ? "Ask a follow-up…"
                  : "Ask about machine learning or deep learning…"
            }
            onKeyDown={(e) => {
              if ((e.ctrlKey || e.metaKey) && e.key === "Enter" && !busy) {
                e.preventDefault();
                void send();
              }
            }}
            value={question}
            onChange={(e) => {
              set(e.target.value);
              sessionStorage.setItem(key, e.target.value);
              sessionStorage.removeItem(key + "-resume");
            }}
          />
          {busy ? (
            <Button
              aria-label="Stop response"
              onClick={() => controller.current?.abort()}
            >
              <Square size={14} /> Stop
            </Button>
          ) : token ? (
            <Button
              variant="primary"
              aria-label="Ask tutor"
              disabled={!question.trim()}
              onClick={send}
            >
              <SendHorizontal size={15} /> Ask tutor
            </Button>
          ) : null}
        </div>
        {busy && (
          <span
            role="status"
            style={{ fontSize: "12px", color: "var(--cyan)" }}
          >
            {busy}
          </span>
        )}
        {!token && !busy && (
          <div
            onClickCapture={() => {
              if (question.trim()) sessionStorage.setItem(key + "-resume", "1");
            }}
          >
            <Account ask />
          </div>
        )}
      </div>
    </div>
  );
}
