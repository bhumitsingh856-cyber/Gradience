"use client";
import Link from "next/link";
import { X } from "lucide-react";
import * as Dialog from "@radix-ui/react-dialog";
import { cva } from "class-variance-authority";
import { twMerge } from "tailwind-merge";
import { motion } from "motion/react";

const styles = cva(
  "btn inline-flex items-center justify-center gap-2 font-medium transition-all",
  {
    variants: {
      variant: { primary: "primary", outline: "outlineBtn", ghost: "ghost" },
    },
  },
);

export function Button({
  variant = "outline",
  className,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "outline" | "ghost";
}) {
  return (
    <button className={twMerge(styles({ variant }), className)} {...props} />
  );
}

export function Icon({
  label,
  children,
  className,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { label: string }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={twMerge("icon", className)}
      {...props}
    >
      {children}
    </button>
  );
}

export function Modal({
  title,
  open,
  close,
  children,
  className,
}: {
  title: string;
  open: boolean;
  close: () => void;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <Dialog.Root open={open} onOpenChange={(v) => !v && close()}>
      <Dialog.Portal>
        <Dialog.Overlay className="overlay" />
        <Dialog.Content
          aria-describedby={undefined}
          className={twMerge("modal", className)}
        >
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            className="stack"
          >
            <div className="row">
              <Dialog.Title className="grow text-lg font-semibold">
                {title}
              </Dialog.Title>
              <Icon label="Close" onClick={close}>
                <X />
              </Icon>
            </div>
            {children}
          </motion.div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

export function Brand() {
  return (
    <Link href="/" className="brand">
      <svg
        width="40"
        height="34"
        viewBox="0 0 46 36"
        fill="none"
        strokeLinecap="round"
        strokeWidth="4"
        aria-hidden="true"
      >
        <path stroke="var(--accent)" d="M3 31C10 21 15 0 22 14S32 23 43 4" />
        <path stroke="var(--accent-text)" d="M6 28Q15 11 21 23T38 14L43 4" />
      </svg>
      <span>Gradience</span>
    </Link>
  );
}

export function ProgressRing({
  value,
  max,
  size = 76,
  stroke = 6,
  label,
}: {
  value: number;
  max: number;
  size?: number;
  stroke?: number;
  label?: string;
}) {
  const pct = max > 0 ? Math.min(100, Math.round((value / max) * 100)) : 0;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const offset = c - (pct / 100) * c;
  return (
    <div
      className="progressRing"
      style={{ width: size, height: size }}
      aria-label={label || `${pct}% complete`}
    >
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <defs>
          <linearGradient
            id="progress-ring-grad"
            x1="0%"
            y1="0%"
            x2="100%"
            y2="100%"
          >
            <stop offset="0%" stopColor="var(--accent)" />
            <stop offset="100%" stopColor="var(--cyan)" />
          </linearGradient>
        </defs>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="var(--layer)"
          strokeWidth={stroke}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="url(#progress-ring-grad)"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={offset}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </svg>
      <div className="progressRingCenter">
        <strong>{pct}%</strong>
        <small>
          {value}/{max}
        </small>
      </div>
    </div>
  );
}
