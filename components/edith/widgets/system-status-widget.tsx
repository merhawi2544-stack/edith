"use client";

import { useEffect, useState } from "react";
import { Cpu } from "lucide-react";
import { GlassPanel, type PanelHostProps } from "../glass-panel";

type Reading = { label: string; value: number; color: string };

const RADIUS = 30;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

function Ring({ label, value, color }: Reading) {
  return (
    <div className="flex flex-col items-center">
      <svg viewBox="0 0 80 80" className="size-20" role="img" aria-label={`${label} ${value}%`}>
        <circle cx="40" cy="40" r={RADIUS} fill="none" stroke="var(--border)" strokeWidth="6" />
        <circle
          cx="40"
          cy="40"
          r={RADIUS}
          fill="none"
          stroke={color}
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray={CIRCUMFERENCE}
          strokeDashoffset={CIRCUMFERENCE * (1 - value / 100)}
          transform="rotate(-90 40 40)"
          style={{ transition: "stroke-dashoffset 1.2s cubic-bezier(.4,0,.2,1)", filter: `drop-shadow(0 0 5px ${color})` }}
        />
        <text x="40" y="34" textAnchor="middle" className="fill-muted-foreground text-[10px]">
          {label}
        </text>
        <text x="40" y="51" textAnchor="middle" className="fill-foreground text-[17px] font-semibold">
          {value}%
        </text>
      </svg>
    </div>
  );
}

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

export function SystemStatusWidget(props: PanelHostProps) {
  const [cpu, setCpu] = useState(8);
  const [ram, setRam] = useState(32);
  const ssd = 78;

  useEffect(() => {
    const id = window.setInterval(() => {
      setCpu((v) => clamp(Math.round(v + (Math.random() - 0.5) * 8), 3, 46));
      setRam((v) => clamp(Math.round(v + (Math.random() - 0.5) * 3), 28, 41));
    }, 2200);
    return () => window.clearInterval(id);
  }, []);

  return (
    <GlassPanel
      id="system"
      title="System Status"
      icon={Cpu}
      actions={
        <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <span aria-hidden="true" className="size-2 rounded-full bg-accent shadow-[0_0_8px_var(--signal)]" />
          Simulated
        </span>
      }
      {...props}
    >
      <div className="flex items-center justify-around gap-2">
        <Ring label="CPU" value={cpu} color="var(--holo)" />
        <Ring label="RAM" value={ram} color="var(--electric)" />
        <Ring label="SSD" value={ssd} color="var(--signal)" />
      </div>
    </GlassPanel>
  );
}
