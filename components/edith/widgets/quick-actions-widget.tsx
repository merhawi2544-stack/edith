"use client";

import { Gamepad2, Globe, Lightbulb, Music, Zap } from "lucide-react";
import { GlassPanel, type PanelHostProps } from "../glass-panel";

const ACTIONS = [
  { label: "Open Browser", command: "open browser", icon: Globe },
  { label: "Play Music", command: "play music", icon: Music },
  { label: "Turn on Lights", command: "turn on the lights", icon: Lightbulb },
  { label: "Open Games", command: "open games", icon: Gamepad2 },
];

export function QuickActionsWidget({ onCommand, ...props }: PanelHostProps & { onCommand: (text: string) => void }) {
  return (
    <GlassPanel id="quick" title="Quick Actions" icon={Zap} {...props}>
      <div className="grid grid-cols-2 gap-2">
        {ACTIONS.map(({ label, command, icon: Icon }) => (
          <button
            key={label}
            type="button"
            onClick={() => onCommand(command)}
            className="flex items-center gap-2 rounded-full border border-border bg-glass-strong px-3 py-2 text-left text-sm font-medium text-foreground transition hover:border-primary/60 hover:bg-primary/15 hover:shadow-[0_0_16px_color-mix(in_oklab,var(--holo)_35%,transparent)] focus-visible:outline-2 focus-visible:outline-ring"
          >
            <Icon aria-hidden="true" className="size-4 shrink-0 text-primary" />
            <span className="truncate">{label}</span>
          </button>
        ))}
      </div>
    </GlassPanel>
  );
}
