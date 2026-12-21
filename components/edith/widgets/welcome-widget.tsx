"use client";

import { Sparkles } from "lucide-react";
import { GlassPanel, type PanelHostProps } from "../glass-panel";
import { useClock } from "@/lib/edith/use-clock";

function greeting(date: Date | null) {
  if (!date) return "Welcome back";
  const h = date.getHours();
  if (h < 12) return "Good morning";
  if (h < 18) return "Good afternoon";
  return "Good evening";
}

export function WelcomeWidget(props: PanelHostProps) {
  const now = useClock();
  return (
    <GlassPanel id="welcome" title={`${greeting(now)}, Merhawi.`} icon={Sparkles} {...props}>
      <p className="text-pretty text-base leading-relaxed text-muted-foreground">
        What would you like to do today?
      </p>
      <div aria-hidden="true" className="mt-3 h-px w-24 bg-[linear-gradient(to_right,var(--holo),transparent)]" />
    </GlassPanel>
  );
}
