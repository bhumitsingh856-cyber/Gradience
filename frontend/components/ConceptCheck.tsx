"use client";
import { mark, read, write } from "@/lib/local";
import { useState } from "react";
import { CheckCircle2, HelpCircle, RotateCcw, XCircle } from "lucide-react";

export function ConceptCheck({
  question,
  options,
  correct,
  reason,
  hint,
}: {
  question: string;
  options: string[];
  correct: number;
  reason: string;
  hint?: string;
}) {
  const [choice, choose] = useState<number | null>(null);
  const [showHint, setShowHint] = useState(false);
  const isRight = choice === correct;

  return (
    <fieldset id="reasoning" className="conceptCheck stack">
      <legend>Check your reasoning</legend>
      <div className="sectionhead" style={{ gap: "8px" }}>
        <strong style={{ fontSize: "15.5px", color: "var(--ink)" }}>
          {question}
        </strong>
        {choice !== null && (
          <button
            type="button"
            className="btn ghost"
            style={{ minHeight: "30px", padding: "0 8px", fontSize: "12.5px" }}
            onClick={() => choose(null)}
          >
            <RotateCcw size={13} /> Retry
          </button>
        )}
      </div>
      <div className="stack" style={{ gap: "8px" }}>
        {options.map((text, i) => {
          const picked = choice === i;
          const borderColor = picked
            ? i === correct
              ? "var(--green)"
              : "var(--amber)"
            : undefined;
          return (
            <button
              type="button"
              key={text}
              aria-pressed={picked}
              className="chip row"
              style={{
                borderColor,
                background: picked
                  ? i === correct
                    ? "color-mix(in srgb, var(--green) 14%, transparent)"
                    : "color-mix(in srgb, var(--amber) 14%, transparent)"
                  : "var(--bg-elevated)",
              }}
              onClick={() => {
                choose(i);
                const path = location.pathname;
                if (i === correct) {
                  mark("reasoned", path);
                  write(
                    "review",
                    read("review")
                      .split(",")
                      .filter((v) => v !== path)
                      .join(","),
                  );
                } else mark("review", path);
              }}
            >
              {picked ? (
                i === correct ? (
                  <CheckCircle2 size={16} style={{ color: "var(--green)" }} />
                ) : (
                  <XCircle size={16} style={{ color: "var(--amber)" }} />
                )
              ) : (
                <span
                  style={{
                    width: "16px",
                    height: "16px",
                    borderRadius: "50%",
                    border: "1.5px solid var(--rule)",
                    flexShrink: 0,
                  }}
                />
              )}
              <span>{text}</span>
            </button>
          );
        })}
      </div>
      {hint && choice === null && (
        <div>
          <button
            type="button"
            className="btn ghost"
            style={{ minHeight: "30px", padding: "0 8px", fontSize: "12.5px" }}
            onClick={() => setShowHint(!showHint)}
          >
            <HelpCircle size={14} /> {showHint ? "Hide hint" : "Show hint"}
          </button>
          {showHint && (
            <p style={{ margin: "6px 0 0", fontSize: "13px" }}>{hint}</p>
          )}
        </div>
      )}
      <div role="status">
        {choice !== null && (
          <div
            style={{
              padding: "10px 12px",
              borderRadius: "10px",
              background: isRight
                ? "color-mix(in srgb, var(--green) 12%, transparent)"
                : "color-mix(in srgb, var(--amber) 12%, transparent)",
              border: `1px solid ${isRight ? "var(--green)" : "var(--amber)"}`,
              fontSize: "13.5px",
            }}
          >
            <strong>{isRight ? "That follows. " : "Reconsider. "}</strong>
            {reason}
          </div>
        )}
      </div>
    </fieldset>
  );
}
