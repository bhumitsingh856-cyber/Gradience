"use client";
import { useEffect, useState, useRef } from "react";
import { z } from "zod";
import { api } from "@/lib/api";
import axios from "axios";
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
export default function Tutor({
  lab,
  lesson = "General",
}: {
  lab?: Lab;
  lesson?: string;
}) {
  const { token, ready } = useSession(),
    id = lab?.getState().run.config.id || "general",
    key = "tutor-" + id,
    [question, set] = useState(""),
    [messages, append] = useState<string[]>([]),
    [pending, offer] = useState<Command | null>(null),
    [busy, status] = useState(""),
    [partial, stream] = useState(""),
    controller = useRef<AbortController | null>(null),
    snapshot = useRef<ReturnType<Lab["getState"]>["run"] | undefined>(
      undefined,
    ),
    sending = useRef(false);
  useEffect(() => () => controller.current?.abort(), []);
  useEffect(() => {
    set(sessionStorage.getItem(key) || "");
  }, [key]);
  async function send() {
    if (!token || !question.trim() || sending.current) return;
    sending.current = true;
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
      completed: read("done"),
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
      status("Reviewing the experiment…");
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
          if (event === "event: error") throw Error("Tutor failed");
          if (event === "event: token" && typeof content === "string")
            stream((s) => s + content);
          if (event === "event: answer") reply = response.parse(content);
        }
      }
      if (!reply) throw Error("Incomplete reply");
      const { answer, sources } = reply;
      snapshot.current = run;
      append((m) => [
        ...m,
        "You · " + question,
        answer + (sources.length ? "\nSources · " + sources.join(", ") : ""),
      ]);
      offer(reply.command);
      set("");
      sessionStorage.removeItem(key);
    } catch (e) {
      append((m) => [
        ...m,
        axios.isAxiosError(e) && e.response?.status === 429
          ? "Usage limit reached. Try again later."
          : "Tutor unavailable. Check authentication and the API configuration, then retry. Your draft is saved.",
      ]);
    } finally {
      stream("");
      status("");
      sending.current = false;
      sessionStorage.removeItem(key + "-resume");
    }
  }
  useEffect(() => {
    if (ready && token && question && sessionStorage.getItem(key + "-resume"))
      void send();
  });
  return (
    <div className="box stack">
      <h3>AI Tutor</h3>
      <p>
        Ask about {id !== "general" ? registry[id][0] : "a concept"}. Your
        question, progress and active model summary are sent to the configured
        tutor. The implementation tab includes a code excerpt.
      </p>
      {messages.map((m, i) => (
        <div className="whitespace-pre-wrap" key={i}>
          {m}
        </div>
      ))}
      {pending && lab && (
        <>
          <p>{pending.reason}</p>
          <Button
            onClick={() => {
              if (lab.getState().run === snapshot.current) apply(lab, pending);
              else
                append((m) => [
                  ...m,
                  "The experiment has changed. Ask again for an updated suggestion.",
                ]);
              offer(null);
            }}
          >
            Apply {pending.action} · {pending.value}
          </Button>
        </>
      )}
      {partial && <div className="whitespace-pre-wrap">{partial}</div>}
      <textarea
        disabled={!!busy}
        aria-label="Question"
        rows={4}
        maxLength={1600}
        placeholder="Why isn’t my model learning?"
        value={question}
        onChange={(e) => {
          set(e.target.value);
          sessionStorage.setItem(key, e.target.value);
          sessionStorage.removeItem(key + "-resume");
        }}
      />
      {token ? (
        <Button
          variant="primary"
          disabled={!!busy || !question.trim()}
          onClick={send}
        >
          {busy || "Ask tutor"}
        </Button>
      ) : (
        <div
          onClickCapture={() => {
            if (question.trim()) sessionStorage.setItem(key + "-resume", "1");
          }}
        >
          <Account ask />
        </div>
      )}
    </div>
  );
}
