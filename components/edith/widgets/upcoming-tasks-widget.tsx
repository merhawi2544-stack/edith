"use client";

import { Check, CalendarDays } from "lucide-react";
import { GlassPanel, type PanelHostProps } from "../glass-panel";
import type { Task } from "@/lib/edith/types";

type Props = PanelHostProps & {
  tasks: Task[];
  onToggle: (id: string) => void;
};

export function UpcomingTasksWidget({ tasks, onToggle, ...props }: Props) {
  const open = tasks.filter((t) => !t.done).length;
  return (
    <GlassPanel
      id="tasks"
      title="Upcoming Tasks"
      icon={CalendarDays}
      actions={<span className="text-xs text-muted-foreground">{open} open</span>}
      {...props}
    >
      <ul className="flex flex-col">
        {tasks.map((task) => (
          <li key={task.id} className="border-b border-border last:border-b-0">
            <label className="flex cursor-pointer items-center gap-3 py-2.5">
              <input
                type="checkbox"
                checked={task.done}
                onChange={() => onToggle(task.id)}
                className="peer sr-only"
              />
              <span
                aria-hidden="true"
                className="grid size-5 shrink-0 place-items-center rounded-full border-2 border-primary/70 transition peer-checked:border-accent peer-checked:bg-accent peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ring"
              >
                {task.done ? <Check className="size-3 text-primary-foreground" strokeWidth={3} /> : null}
              </span>
              <span className={`min-w-0 flex-1 truncate text-base transition ${task.done ? "text-muted-foreground line-through" : "text-foreground"}`}>
                {task.title}
              </span>
              <span className="shrink-0 text-sm text-muted-foreground">{task.due}</span>
            </label>
          </li>
        ))}
      </ul>
    </GlassPanel>
  );
}
