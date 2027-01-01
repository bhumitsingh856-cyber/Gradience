"use client";
import { useState } from "react";
export function ConceptCheck({
  question,
  options,
  correct,
  reason,
}: {
  question: string;
  options: string[];
  correct: number;
  reason: string;
}) {
  const [choice, choose] = useState<number | null>(null);
  return (
    <fieldset id="reasoning" className="conceptCheck stack">
      <legend>Check your reasoning</legend>
      <strong>{question}</strong>
      {options.map((text, i) => (
        <button
          type="button"
          key={text}
          aria-pressed={choice === i}
          className="chip"
          onClick={() => choose(i)}
        >
          {text}
        </button>
      ))}
      <div role="status">
        {choice !== null && (
          <>
            <strong>
              {choice === correct ? "That follows. " : "Reconsider. "}
            </strong>
            {reason}
          </>
        )}
      </div>
    </fieldset>
  );
}
