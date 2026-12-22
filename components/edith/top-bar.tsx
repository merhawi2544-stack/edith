"use client";

import { motion } from "framer-motion";
import { Cloud, Eye, EyeOff, Settings2 } from "lucide-react";
import { useClock } from "@/lib/edith/use-clock";

type Props = {
  hologramVisible: boolean;
  onToggleHologram: () => void;
  onOpenSettings: () => void;
  className?: string;
};

function EdithMark() {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true" className="size-12 drop-shadow-[0_0_10px_var(--holo)] sm:size-14">
      <polygon points="24,2 43,13 43,35 24,46 5,35 5,13" fill="none" stroke="var(--holo)" strokeWidth="2.5" />
      <polygon points="24,9 37,16.5 37,31.5 24,39 11,31.5 11,16.5" fill="color-mix(in oklab, var(--holo) 14%, transparent)" stroke="var(--holo)" strokeOpacity="0.5" />
      <path d="M30 17H19v14h11M19 24h9" fill="none" stroke="var(--ice)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

const card = "glass flex items-center gap-3 rounded-2xl px-4 py-2";

export function TopBar({ hologramVisible, onToggleHologram, onOpenSettings, className = "" }: Props) {
  const now = useClock();
  const time = now ? now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", hour12: false }) : "--:--";
  const date = now
    ? now.toLocaleDateString([], { weekday: "short", month: "short", day: "numeric", year: "numeric" })
    : "\u00a0";

  return (
    <motion.header
      initial={{ opacity: 0, y: -12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: [0.4, 0, 0.2, 1] }}
      className={`relative z-20 flex flex-wrap items-center justify-between gap-3 ${className}`}
    >
      <div className="flex items-center gap-3">
        <EdithMark />
        <div>
          <h1 className="text-glow text-2xl font-semibold tracking-[0.28em] text-foreground sm:text-3xl">E.D.I.T.H.</h1>
          <p className="text-sm text-muted-foreground sm:text-base">Your AI. Always with you.</p>
        </div>
      </div>

      <div className="flex w-full items-center justify-between gap-2 sm:w-auto sm:justify-start sm:gap-3">
        <div className={card}>
          <div>
            <p className="font-mono text-2xl font-medium leading-none text-foreground" suppressHydrationWarning>
              <time dateTime={now?.toISOString()}>{time}</time>
            </p>
            <p className="mt-1 text-xs text-muted-foreground">{date}</p>
          </div>
        </div>

        <div className={`${card} hidden sm:flex`} title="Demo weather data">
          <Cloud aria-hidden="true" className="size-7 text-primary" />
          <div>
            <p className="text-xl font-medium leading-none text-foreground">12°C</p>
            <p className="mt-1 text-xs text-muted-foreground">Bussum</p>
          </div>
        </div>

        <div className={card}>
          <div className="hidden md:block">
            <p className="flex items-center gap-1.5 text-sm font-semibold text-accent">
              <span aria-hidden="true" className="size-2 rounded-full bg-accent shadow-[0_0_8px_var(--signal)]" />
              Interface online
            </p>
            <p className="text-xs text-muted-foreground">AI backend not connected</p>
          </div>
          <button
            type="button"
            onClick={onToggleHologram}
            aria-pressed={hologramVisible}
            aria-label={hologramVisible ? "Hide hologram" : "Show hologram"}
            className="grid size-9 place-items-center rounded-full border border-border text-foreground transition hover:bg-primary/15 focus-visible:outline-2 focus-visible:outline-ring"
          >
            {hologramVisible ? <Eye aria-hidden="true" className="size-4" /> : <EyeOff aria-hidden="true" className="size-4" />}
          </button>
          <button
            type="button"
            onClick={onOpenSettings}
            aria-label="Open settings"
            className="grid size-9 place-items-center rounded-full border border-border text-foreground transition hover:bg-primary/15 focus-visible:outline-2 focus-visible:outline-ring"
          >
            <Settings2 aria-hidden="true" className="size-4" />
          </button>
          <span
            aria-label="Signed in as Merhawi"
            role="img"
            className="grid size-10 place-items-center rounded-full bg-secondary text-lg font-semibold text-foreground shadow-[0_0_14px_var(--electric)]"
          >
            M
          </span>
        </div>
      </div>
    </motion.header>
  );
}
