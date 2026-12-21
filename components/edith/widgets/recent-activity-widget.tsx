"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Clock, Cpu, Gamepad2, Globe, Lightbulb, Music, type LucideIcon } from "lucide-react";
import { GlassPanel, type PanelHostProps } from "../glass-panel";
import type { ActivityItem, ActivityKind } from "@/lib/edith/types";

const ICONS: Record<ActivityKind, { icon: LucideIcon; color: string }> = {
  browser: { icon: Globe, color: "text-primary" },
  music: { icon: Music, color: "text-accent" },
  lights: { icon: Lightbulb, color: "text-foreground" },
  games: { icon: Gamepad2, color: "text-secondary" },
  system: { icon: Cpu, color: "text-primary" },
};

export function RecentActivityWidget({ items, ...props }: PanelHostProps & { items: ActivityItem[] }) {
  return (
    <GlassPanel id="activity" title="Recent Activity" icon={Clock} {...props}>
      <ul className="flex flex-col">
        <AnimatePresence initial={false}>
          {items.map((item) => {
            const { icon: Icon, color } = ICONS[item.kind];
            return (
              <motion.li
                key={item.id}
                layout
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden border-b border-border last:border-b-0"
              >
                <div className="flex items-center gap-3 py-2">
                  <span className="grid size-7 shrink-0 place-items-center rounded-full bg-glass-strong">
                    <Icon aria-hidden="true" className={`size-3.5 ${color}`} />
                  </span>
                  <span className="min-w-0 flex-1 truncate text-sm text-foreground">{item.label}</span>
                  <span className="shrink-0 text-xs text-muted-foreground">{item.time}</span>
                </div>
              </motion.li>
            );
          })}
        </AnimatePresence>
      </ul>
    </GlassPanel>
  );
}
