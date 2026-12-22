"use client";

import { useState, type FormEvent, type KeyboardEvent } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Mic, MicOff, SendHorizontal } from "lucide-react";
import type { AssistantState } from "@/lib/edith/types";

const BARS = 22;
const BAR_SHAPE = Array.from({ length: BARS }, (_, i) => 0.35 + 0.65 * Math.abs(Math.sin(i * 0.9 + 0.4)));

const STATUS: Record<AssistantState, string> = {
  idle: "Ready",
  listening: "Listening… (demo — mic not connected)",
  processing: "Processing…",
  responding: "EDITH is responding",
};

type Props = {
  state: AssistantState;
  onToggleMic: () => void;
  onSubmit: (text: string) => void;
  className?: string;
};

function Waveform({ state }: { state: AssistantState }) {
  const reduce = useReducedMotion();
  return (
    <div aria-hidden="true" className="flex h-8 items-center gap-[3px]">
      {BAR_SHAPE.map((h, i) => {
        const active = state !== "idle" && !reduce;
        const peak =
          state === "listening" ? h : state === "processing" ? 0.6 : state === "responding" ? h * 0.85 : h * 0.3;
        return (
          <motion.span
            key={i}
            className="w-[3px] rounded-full bg-primary shadow-[0_0_6px_var(--holo)]"
            style={{ height: "100%", originY: 0.5 }}
            animate={{ scaleY: active ? [peak * 0.25, peak, peak * 0.4] : peak }}
            transition={
              active
                ? {
                    duration: state === "processing" ? 0.8 : 0.5 + (i % 5) * 0.08,
                    repeat: Infinity,
                    repeatType: "mirror",
                    delay: state === "processing" ? i * 0.04 : (i % 7) * 0.05,
                  }
                : { duration: 0.4 }
            }
          />
        );
      })}
    </div>
  );
}

export function VoiceConsole({ state, onToggleMic, onSubmit, className = "" }: Props) {
  const [text, setText] = useState("");
  const listening = state === "listening";
  const reduce = useReducedMotion();

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    onSubmit(text);
    setText("");
  };

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && (e.nativeEvent.isComposing || e.keyCode === 229)) e.preventDefault();
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: 0.4, ease: [0.4, 0, 0.2, 1] }}
      className={`z-30 ${className}`}
    >
      <p role="status" aria-live="polite" className={`mb-2 text-center text-xs tracking-[0.2em] text-muted-foreground uppercase ${state === "idle" ? "max-lg:sr-only" : ""}`}>
        {STATUS[state]}
      </p>
      <form onSubmit={submit} className="glass flex items-center gap-3 rounded-full p-2 pr-3">
        <div className="relative shrink-0">
          {listening && !reduce &&
            [0, 1].map((i) => (
              <motion.span
                key={i}
                aria-hidden="true"
                className="absolute inset-0 rounded-full border border-primary"
                initial={{ scale: 1, opacity: 0.7 }}
                animate={{ scale: 1.9, opacity: 0 }}
                transition={{ duration: 1.6, repeat: Infinity, delay: i * 0.8, ease: "easeOut" }}
              />
            ))}
          <button
            type="button"
            onClick={onToggleMic}
            aria-pressed={listening}
            aria-label={listening ? "Stop listening" : "Start listening"}
            className={`relative grid size-14 place-items-center rounded-full border-2 transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${
              listening
                ? "border-foreground bg-primary text-primary-foreground shadow-[0_0_30px_var(--holo)]"
                : "border-primary/70 bg-glass-strong text-foreground shadow-[0_0_18px_color-mix(in_oklab,var(--holo)_45%,transparent)] hover:bg-primary/20"
            }`}
          >
            {listening ? <MicOff aria-hidden="true" className="size-6" /> : <Mic aria-hidden="true" className="size-6" />}
          </button>
        </div>

        <div className="hidden sm:block">
          <Waveform state={state} />
        </div>
        <span aria-hidden="true" className="hidden h-6 w-px bg-border sm:block" />

        <label htmlFor="edith-input" className="sr-only">
          Message EDITH
        </label>
        <input
          id="edith-input"
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={onKeyDown}
          placeholder="Speak to EDITH…"
          autoComplete="off"
          maxLength={280}
          className="min-w-0 flex-1 bg-transparent text-base text-foreground placeholder:text-muted-foreground focus:outline-none"
        />
        <button
          type="submit"
          aria-label="Send message"
          disabled={!text.trim()}
          className="grid size-10 shrink-0 place-items-center rounded-full border border-primary/60 text-primary transition hover:bg-primary/20 focus-visible:outline-2 focus-visible:outline-ring disabled:opacity-40"
        >
          <SendHorizontal aria-hidden="true" className="size-4" />
        </button>
      </form>
    </motion.div>
  );
}
