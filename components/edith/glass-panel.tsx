"use client";

import { useState, type ReactNode, type RefObject } from "react";
import { AnimatePresence, motion, useDragControls } from "framer-motion";
import { ChevronDown, GripHorizontal, X, type LucideIcon } from "lucide-react";
import type { WidgetId, WidgetSide } from "@/lib/edith/types";

export type PanelHostProps = {
  side: WidgetSide;
  index: number;
  dragBounds: RefObject<HTMLElement | null>;
  onClose: (id: WidgetId) => void;
  onAttend: (side: WidgetSide | null) => void;
};

type Props = PanelHostProps & {
  id: WidgetId;
  title: string;
  icon?: LucideIcon;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
};

export function GlassPanel({
  id,
  title,
  icon: Icon,
  actions,
  children,
  className = "",
  side,
  index,
  dragBounds,
  onClose,
  onAttend,
}: Props) {
  const controls = useDragControls();
  const [collapsed, setCollapsed] = useState(false);
  const titleId = `widget-${id}-title`;

  return (
    <motion.section
      layout="position"
      aria-labelledby={titleId}
      drag
      dragListener={false}
      dragControls={controls}
      dragMomentum={false}
      dragElastic={0.04}
      dragConstraints={dragBounds}
      whileDrag={{ scale: 1.02, zIndex: 40 }}
      initial={{ opacity: 0, y: 16, scale: 0.95, filter: "blur(10px)" }}
      animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
      exit={{ opacity: 0, scale: 0.92, filter: "blur(10px)", transition: { duration: 0.25 } }}
      transition={{ type: "spring", stiffness: 200, damping: 24, delay: 0.15 + index * 0.07 }}
      onPointerEnter={() => onAttend(side)}
      onPointerLeave={() => onAttend(null)}
      onFocus={() => onAttend(side)}
      onBlur={() => onAttend(null)}
      className={`glass group relative z-10 rounded-lg p-4 ${className}`}
    >
      <header className="flex items-center gap-2.5">
        <div
          onPointerDown={(e) => {
            if (e.pointerType !== "touch") controls.start(e);
          }}
          className="flex min-w-0 flex-1 items-center gap-2.5 lg:cursor-grab lg:active:cursor-grabbing"
        >
          {Icon ? <Icon aria-hidden="true" className="size-5 shrink-0 text-primary drop-shadow-[0_0_6px_var(--holo)]" /> : null}
          <h2 id={titleId} className="truncate text-lg font-semibold leading-tight text-foreground">
            {title}
          </h2>
          <GripHorizontal aria-hidden="true" className="size-4 shrink-0 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
        </div>
        {actions}
        <div className="flex items-center gap-0.5 opacity-60 transition-opacity group-focus-within:opacity-100 group-hover:opacity-100">
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            aria-expanded={!collapsed}
            aria-label={collapsed ? `Expand ${title}` : `Collapse ${title}`}
            className="grid size-7 place-items-center rounded-full text-muted-foreground transition hover:bg-primary/15 hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
          >
            <ChevronDown aria-hidden="true" className={`size-4 transition-transform ${collapsed ? "-rotate-90" : ""}`} />
          </button>
          <button
            type="button"
            onClick={() => onClose(id)}
            aria-label={`Close ${title}`}
            className="grid size-7 place-items-center rounded-full text-muted-foreground transition hover:bg-primary/15 hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
          >
            <X aria-hidden="true" className="size-4" />
          </button>
        </div>
      </header>
      <AnimatePresence initial={false}>
        {!collapsed && (
          <motion.div
            key="body"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
            className="overflow-hidden"
          >
            <div className="pt-3">{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.section>
  );
}
