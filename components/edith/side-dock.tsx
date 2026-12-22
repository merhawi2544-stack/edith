"use client";

import { motion } from "framer-motion";
import {
  AppWindow,
  Cpu,
  FolderOpen,
  Gamepad2,
  Globe,
  House,
  Lamp,
  Music,
  Settings,
  type LucideIcon,
} from "lucide-react";

export type NavId = "home" | "files" | "browser" | "music" | "games" | "apps" | "smart-home" | "settings" | "system";

const ITEMS: { id: NavId; label: string; icon: LucideIcon }[] = [
  { id: "home", label: "Home", icon: House },
  { id: "files", label: "Files", icon: FolderOpen },
  { id: "browser", label: "Browser", icon: Globe },
  { id: "music", label: "Music", icon: Music },
  { id: "games", label: "Games", icon: Gamepad2 },
  { id: "apps", label: "Apps", icon: AppWindow },
  { id: "smart-home", label: "Smart Home", icon: Lamp },
  { id: "system", label: "System", icon: Cpu },
  { id: "settings", label: "Settings", icon: Settings },
];

type Props = {
  active: NavId;
  onSelect: (id: NavId) => void;
  className?: string;
};

export function SideDock({ active, onSelect, className = "" }: Props) {
  return (
    <motion.nav
      aria-label="EDITH"
      initial={{ opacity: 0, x: -16 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.6, delay: 0.1, ease: [0.4, 0, 0.2, 1] }}
      className={`relative z-20 flex gap-3 lg:flex-col ${className}`}
    >
      <ul className="glass flex gap-1 overflow-x-auto rounded-lg p-2 [scrollbar-width:none] lg:flex-col lg:overflow-visible">
        {ITEMS.map(({ id, label, icon: Icon }) => {
          const isActive = active === id;
          return (
            <li key={id} className="relative">
              {isActive && (
                <motion.span
                  layoutId="dock-active"
                  aria-hidden="true"
                  className="absolute inset-0 rounded-xl border border-primary/70 bg-primary/20 shadow-[0_0_18px_color-mix(in_oklab,var(--holo)_50%,transparent)]"
                  transition={{ type: "spring", stiffness: 300, damping: 30 }}
                />
              )}
              <button
                type="button"
                onClick={() => onSelect(id)}
                aria-current={isActive ? "page" : undefined}
                className={`relative flex items-center gap-2 whitespace-nowrap rounded-xl px-3 py-2 text-sm font-medium lg:gap-3 lg:py-2.5 lg:text-base transition focus-visible:outline-2 focus-visible:outline-ring lg:w-40 ${
                  isActive ? "text-foreground" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <Icon aria-hidden="true" className={`size-5 shrink-0 ${isActive ? "text-primary drop-shadow-[0_0_6px_var(--holo)]" : ""}`} />
                {label}
              </button>
            </li>
          );
        })}
      </ul>
      <div className="glass hidden rounded-lg px-4 py-3 lg:block">
        <p className="font-mono text-xs text-foreground">EDITH v0.1.0</p>
        <p className="font-mono text-xs text-muted-foreground">Visual prototype</p>
      </div>
    </motion.nav>
  );
}
