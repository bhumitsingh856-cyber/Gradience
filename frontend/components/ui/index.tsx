"use client";
import Link from "next/link";
import { X } from "lucide-react";
import * as Dialog from "@radix-ui/react-dialog";
import { cva } from "class-variance-authority";
import { twMerge } from "tailwind-merge";
import { motion } from "motion/react";
const styles = cva(
  "btn inline-flex items-center justify-center gap-2 font-medium transition-colors",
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
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { label: string }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className="icon"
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
}: {
  title: string;
  open: boolean;
  close: () => void;
  children: React.ReactNode;
}) {
  return (
    <Dialog.Root open={open} onOpenChange={(v) => !v && close()}>
      <Dialog.Portal>
        <Dialog.Overlay className="overlay" />
        <Dialog.Content aria-describedby={undefined} className="modal">
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            className="stack"
          >
            <div className="row">
              <Dialog.Title className="grow text-xl font-semibold">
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
      <svg width="35" height="35" viewBox="0 0 40 40" aria-hidden>
        <g
          fill="none"
          stroke="var(--accent)"
          strokeWidth="3.4"
          strokeLinecap="round"
        >
          <path d="M3 27C19 26 11 6 33 5M5 34C25 31 16 12 36 12M15 36C29 32 24 20 37 19" />
        </g>
      </svg>
      Gradience
    </Link>
  );
}
