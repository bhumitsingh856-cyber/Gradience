"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  Play,
  Pause,
  RotateCcw,
  StepForward,
  Maximize2,
  Minimize2,
} from "lucide-react";
import { gsap } from "gsap";
import { Icon } from "@/components/ui";
import { land, trail, paint } from "@/components/visualization/landscape";

export default function Landscape() {
  const canvas = useRef<HTMLCanvasElement>(null),
    [rate, setRate] = useState(0.06),
    [index, setIndex] = useState(14),
    [play, setPlay] = useState(false),
    [big, setBig] = useState(false),
    [angle, setAngle] = useState(0);
  const preview = useRef(true);
  const drag = useRef<number | null>(null);
  const steps = useMemo(() => trail(rate), [rate]),
    i = Math.floor(index),
    p = steps[i];

  useEffect(() => {
    if (!play) return;
    const obj = { i: index },
      end = steps.length - 1;
    const tween = gsap.to(obj, {
      i: end,
      duration: (end - index) * 0.32,
      ease: "none",
      onUpdate() {
        setIndex(
          matchMedia("(prefers-reduced-motion: reduce)").matches
            ? Math.trunc(obj.i)
            : obj.i,
        );
      },
      onComplete() {
        setPlay(false);
      },
    });
    return () => {
      tween.kill();
    };
    // The tween owns the fractional frame until paused.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [play, rate]);

  useEffect(() => {
    const el = canvas.current!;
    const draw = () =>
      paint(
        el,
        angle,
        steps,
        index,
        document.documentElement.classList.contains("light"),
      );
    draw();
    const observer = new MutationObserver(draw);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });
    return () => observer.disconnect();
  }, [angle, index, steps]);

  useEffect(() => {
    const esc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setBig(false);
    };
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, []);

  const reset = () => {
    setPlay(false);
    setIndex(0);
    setAngle(0);
  };

  return (
    <div data-playing={play} className={"landscape " + (big ? "expanded" : "")}>
      <div className="landtitle row">
        <small>Interactive Lab</small>
        <strong>3D Loss Landscape</strong>
        <span className="grow" />
        <span className="live">
          <i />
          Live simulation
        </span>
        <Icon
          label={big ? "Exit fullscreen" : "Fullscreen"}
          onClick={() => setBig(!big)}
        >
          {big ? <Minimize2 /> : <Maximize2 />}
        </Icon>
      </div>
      <div className="plotarea">
        <canvas
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
              e.preventDefault();
              setAngle((a) => a + (e.key === "ArrowLeft" ? -0.1 : 0.1));
            }
          }}
          width={1380}
          height={740}
          ref={canvas}
          title="Drag horizontally to rotate the loss landscape"
          aria-label="Three-dimensional loss surface and gradient descent trajectory"
          onPointerDown={(e) => {
            drag.current = e.clientX;
            e.currentTarget.setPointerCapture(e.pointerId);
          }}
          onPointerMove={(e) => {
            if (drag.current !== null) {
              const d = e.clientX - drag.current;
              drag.current = e.clientX;
              setAngle((a) => a + d * 0.009);
            }
          }}
          onPointerUp={() => (drag.current = null)}
          onPointerCancel={() => (drag.current = null)}
        />
        <div className="lossBadge" aria-hidden="true">
          ℒ(θ)
        </div>
        <div className="readout">
          Loss <b>{land(p.x, p.y).toFixed(4)}</b> · Step <b>{i}</b>
        </div>
      </div>
      <div className="row transport">
        <button
          aria-label={play ? "Pause descent" : "Run descent"}
          className="run"
          onClick={() => {
            if (preview.current || i === steps.length - 1) setIndex(0);
            preview.current = false;
            setPlay(!play);
          }}
        >
          {play ? <Pause /> : <Play />}
        </button>
        <Icon
          label="Next step"
          disabled={i >= steps.length - 1}
          onClick={() => {
            setPlay(false);
            preview.current = false;
            setIndex(i + 1);
          }}
        >
          <StepForward />
        </Icon>
        <Icon label="Reset descent" onClick={reset}>
          <RotateCcw />
        </Icon>
        <span className="divider" />
        <label>
          Learning rate
          <input
            aria-label="Learning rate"
            type="range"
            min=".01"
            max=".18"
            step=".01"
            value={rate}
            onChange={(e) => {
              setPlay(false);
              setRate(+e.target.value);
            }}
          />
          <output>{rate.toFixed(2)}</output>
        </label>
      </div>
    </div>
  );
}
