"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Pause, Play, Repeat, Shuffle, SkipBack, SkipForward, Volume2, Disc3 } from "lucide-react";
import { GlassPanel, type PanelHostProps } from "../glass-panel";

const DURATION = 218;

const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

type Props = PanelHostProps & {
  playing: boolean;
  onPlayingChange: (playing: boolean) => void;
};

export function NowPlayingWidget({ playing, onPlayingChange, ...props }: Props) {
  const [position, setPosition] = useState(84);
  const [volume, setVolume] = useState(62);
  const [shuffle, setShuffle] = useState(false);
  const [repeat, setRepeat] = useState(true);

  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => setPosition((p) => (p + 1) % DURATION), 1000);
    return () => window.clearInterval(id);
  }, [playing]);

  const iconBtn =
    "grid size-9 place-items-center rounded-full text-muted-foreground transition hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring";

  return (
    <GlassPanel id="music" title="Now Playing" icon={Disc3} {...props}>
      <div className="flex items-center gap-4">
        <div className="relative size-24 shrink-0 overflow-hidden rounded-xl border border-border shadow-[0_0_20px_color-mix(in_oklab,var(--holo)_30%,transparent)]">
          <Image src="/images/album-after-hours.png" alt="Album art for After Hours" fill sizes="96px" className="object-cover" />
        </div>
        <div className="min-w-0">
          <p className="truncate text-xl font-semibold text-foreground">After Hours</p>
          <p className="truncate text-base text-muted-foreground">The Weeknd</p>
        </div>
      </div>

      <div className="mt-4">
        <label htmlFor="track-position" className="sr-only">
          Track position
        </label>
        <input
          id="track-position"
          type="range"
          min={0}
          max={DURATION}
          value={position}
          onChange={(e) => setPosition(Number(e.target.value))}
          className="edith-range w-full"
          style={{ "--fill": `${(position / DURATION) * 100}%` } as React.CSSProperties}
        />
        <div className="mt-1 flex justify-between font-mono text-xs text-muted-foreground">
          <span>{fmt(position)}</span>
          <span>{fmt(DURATION)}</span>
        </div>
      </div>

      <div className="mt-2 flex items-center justify-between">
        <button type="button" aria-pressed={shuffle} aria-label="Shuffle" onClick={() => setShuffle((s) => !s)} className={`${iconBtn} ${shuffle ? "text-primary" : ""}`}>
          <Shuffle aria-hidden="true" className="size-4" />
        </button>
        <button type="button" aria-label="Previous track" onClick={() => setPosition(0)} className={iconBtn}>
          <SkipBack aria-hidden="true" className="size-5 fill-current" />
        </button>
        <button
          type="button"
          aria-label={playing ? "Pause" : "Play"}
          onClick={() => onPlayingChange(!playing)}
          className="grid size-14 place-items-center rounded-full bg-primary text-primary-foreground shadow-[0_0_24px_var(--holo)] transition hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          {playing ? <Pause aria-hidden="true" className="size-6 fill-current" /> : <Play aria-hidden="true" className="ml-0.5 size-6 fill-current" />}
        </button>
        <button type="button" aria-label="Next track" onClick={() => setPosition(DURATION - 5)} className={iconBtn}>
          <SkipForward aria-hidden="true" className="size-5 fill-current" />
        </button>
        <button type="button" aria-pressed={repeat} aria-label="Repeat" onClick={() => setRepeat((r) => !r)} className={`${iconBtn} ${repeat ? "text-primary" : ""}`}>
          <Repeat aria-hidden="true" className="size-4" />
        </button>
      </div>

      <div className="mt-2 flex items-center gap-3">
        <Volume2 aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />
        <label htmlFor="volume" className="sr-only">
          Volume
        </label>
        <input
          id="volume"
          type="range"
          min={0}
          max={100}
          value={volume}
          onChange={(e) => setVolume(Number(e.target.value))}
          className="edith-range w-full"
          style={{ "--fill": `${volume}%` } as React.CSSProperties}
        />
      </div>
    </GlassPanel>
  );
}
