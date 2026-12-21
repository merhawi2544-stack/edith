"use client";

import { Cctv, House, Lightbulb, Lock, LockOpen, Minus, Plus, Thermometer } from "lucide-react";
import { GlassPanel, type PanelHostProps } from "../glass-panel";
import type { SmartHomeState } from "@/lib/edith/types";

type Props = PanelHostProps & {
  home: SmartHomeState;
  onChange: (next: SmartHomeState) => void;
};

const tile =
  "flex flex-col items-center gap-1 rounded-2xl border border-border bg-glass-strong px-2 py-3 text-center transition focus-visible:outline-2 focus-visible:outline-ring";

export function SmartHomeWidget({ home, onChange, ...props }: Props) {
  const toggle = (key: "lights" | "security" | "camera") => onChange({ ...home, [key]: !home[key] });
  const active = "border-primary/60 shadow-[inset_0_0_18px_color-mix(in_oklab,var(--holo)_25%,transparent)]";

  return (
    <GlassPanel
      id="home"
      title="Smart Home"
      icon={House}
      actions={<span className="text-xs text-muted-foreground">Demo devices</span>}
      {...props}
    >
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        <button type="button" aria-pressed={home.lights} onClick={() => toggle("lights")} className={`${tile} ${home.lights ? active : ""}`}>
          <Lightbulb aria-hidden="true" className={`size-6 ${home.lights ? "fill-primary/40 text-primary drop-shadow-[0_0_8px_var(--holo)]" : "text-muted-foreground"}`} />
          <span className="text-sm font-medium text-foreground">Lights</span>
          <span className={`text-xs ${home.lights ? "text-primary" : "text-muted-foreground"}`}>{home.lights ? "On" : "Off"}</span>
        </button>

        <div className={`${tile} ${active}`}>
          <Thermometer aria-hidden="true" className="size-6 text-primary" />
          <span className="text-sm font-medium text-foreground">Thermostat</span>
          <div className="flex items-center gap-1">
            <button
              type="button"
              aria-label="Decrease temperature"
              onClick={() => onChange({ ...home, thermostat: Math.max(15, home.thermostat - 1) })}
              className="grid size-5 place-items-center rounded-full text-muted-foreground hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
            >
              <Minus aria-hidden="true" className="size-3" />
            </button>
            <span className="font-mono text-xs text-primary" aria-live="polite">
              {home.thermostat}°C
            </span>
            <button
              type="button"
              aria-label="Increase temperature"
              onClick={() => onChange({ ...home, thermostat: Math.min(26, home.thermostat + 1) })}
              className="grid size-5 place-items-center rounded-full text-muted-foreground hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
            >
              <Plus aria-hidden="true" className="size-3" />
            </button>
          </div>
        </div>

        <button type="button" aria-pressed={home.security} onClick={() => toggle("security")} className={`${tile} ${home.security ? active : ""}`}>
          {home.security ? (
            <Lock aria-hidden="true" className="size-6 text-primary" />
          ) : (
            <LockOpen aria-hidden="true" className="size-6 text-muted-foreground" />
          )}
          <span className="text-sm font-medium text-foreground">Security</span>
          <span className={`text-xs ${home.security ? "text-primary" : "text-muted-foreground"}`}>{home.security ? "Armed" : "Disarmed"}</span>
        </button>

        <button type="button" aria-pressed={home.camera} onClick={() => toggle("camera")} className={`${tile} ${home.camera ? active : ""}`}>
          <Cctv aria-hidden="true" className={`size-6 ${home.camera ? "text-primary" : "text-muted-foreground"}`} />
          <span className="text-sm font-medium text-foreground">Camera</span>
          <span className={`text-xs ${home.camera ? "text-accent" : "text-muted-foreground"}`}>{home.camera ? "Online" : "Offline"}</span>
        </button>
      </div>
    </GlassPanel>
  );
}
