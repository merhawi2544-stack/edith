"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence } from "framer-motion";
import { Eye } from "lucide-react";
import { TopBar } from "./top-bar";
import { SideDock, type NavId } from "./side-dock";
import { HologramAvatar } from "./hologram-avatar";
import { VoiceConsole } from "./voice-console";
import { ResponseBubble } from "./response-bubble";
import { SettingsPanel } from "./settings-panel";
import type { PanelHostProps } from "./glass-panel";
import { WelcomeWidget } from "./widgets/welcome-widget";
import { SystemStatusWidget } from "./widgets/system-status-widget";
import { QuickActionsWidget } from "./widgets/quick-actions-widget";
import { RecentActivityWidget } from "./widgets/recent-activity-widget";
import { NowPlayingWidget } from "./widgets/now-playing-widget";
import { UpcomingTasksWidget } from "./widgets/upcoming-tasks-widget";
import { SmartHomeWidget } from "./widgets/smart-home-widget";
import { useAssistant } from "@/lib/edith/use-assistant";
import { interpret, WIDGET_SIDE } from "@/lib/edith/interpret";
import type {
  ActivityItem,
  ActivityKind,
  Interpretation,
  ParticleDensity,
  SmartHomeState,
  Task,
  WidgetId,
  WidgetSide,
} from "@/lib/edith/types";

const LEFT: WidgetId[] = ["welcome", "system", "quick", "activity"];
const RIGHT: WidgetId[] = ["music", "tasks", "home"];
const ALL: WidgetId[] = [...LEFT, ...RIGHT];

const SEED_ACTIVITY: ActivityItem[] = [
  { id: 3, label: "Opened: Google Chrome", kind: "browser", time: "2 min ago" },
  { id: 2, label: "Played: The Weeknd – After Hours", kind: "music", time: "3 min ago" },
  { id: 1, label: "Turned on: Living Room Lights", kind: "lights", time: "5 min ago" },
];

const SEED_TASKS: Task[] = [
  { id: "german", title: "Finish German assignment", due: "Tomorrow", done: false },
  { id: "gym", title: "Gym", due: "Tomorrow", done: false },
  { id: "friends", title: "Play with friends", due: "Today", done: false },
];

const NAV_COMMAND: Partial<Record<NavId, string>> = {
  browser: "open browser",
  music: "play music",
  games: "open games",
  "smart-home": "show smart home",
  system: "system status",
};

export function EdithInterface() {
  const rootRef = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState<Set<WidgetId>>(() => new Set(ALL));
  const [layoutKey, setLayoutKey] = useState(0);
  const [hover, setHover] = useState<WidgetSide | null>(null);
  const [glance, setGlance] = useState<WidgetSide | null>(null);
  const glanceTimer = useRef<number | undefined>(undefined);
  const [hologramVisible, setHologramVisible] = useState(true);
  const [overlay, setOverlay] = useState(false);
  const [density, setDensity] = useState<ParticleDensity>("medium");
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [activeNav, setActiveNav] = useState<NavId>("home");
  const [playing, setPlaying] = useState(true);
  const [home, setHome] = useState<SmartHomeState>({ lights: true, thermostat: 20, security: true, camera: true });
  const [activity, setActivity] = useState<ActivityItem[]>(SEED_ACTIVITY);
  const [tasks, setTasks] = useState<Task[]>(SEED_TASKS);
  const nextActivityId = useRef(SEED_ACTIVITY.length + 1);

  useEffect(() => {
    document.documentElement.dataset.overlay = String(overlay);
  }, [overlay]);

  useEffect(() => () => window.clearTimeout(glanceTimer.current), []);

  const logActivity = useCallback((label: string, kind: ActivityKind) => {
    const id = nextActivityId.current++;
    setActivity((prev) => [{ id, label, kind, time: "Just now" }, ...prev].slice(0, 4));
  }, []);

  const applyResult = useCallback(
    (result: Interpretation) => {
      for (const effect of result.effects) {
        switch (effect.type) {
          case "show":
            setVisible((prev) => new Set(prev).add(effect.id));
            break;
          case "show-all":
            setVisible(new Set(ALL));
            break;
          case "hide-all":
            setVisible(new Set());
            break;
          case "music":
            setPlaying(effect.playing);
            break;
          case "lights":
            setHome((h) => ({ ...h, lights: effect.on }));
            break;
          case "activity":
            logActivity(effect.label, effect.kind);
            break;
        }
      }
      if (result.focus) {
        setGlance(WIDGET_SIDE[result.focus]);
        window.clearTimeout(glanceTimer.current);
        glanceTimer.current = window.setTimeout(() => setGlance(null), 2600);
      }
    },
    [logActivity],
  );

  const assistant = useAssistant(applyResult);

  const closeWidget = useCallback((id: WidgetId) => {
    setVisible((prev) => {
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
    setHover(null);
  }, []);

  const handleNav = (id: NavId) => {
    setActiveNav(id);
    if (id === "settings") {
      setSettingsOpen(true);
      return;
    }
    if (id === "home") {
      setVisible(new Set(ALL));
      return;
    }
    const command = NAV_COMMAND[id];
    if (command) {
      assistant.submit(command);
      return;
    }
    const label = id === "files" ? "Files" : "Apps";
    assistant.submit(`open ${label.toLowerCase()}`);
  };

  const host = (side: WidgetSide, index: number): PanelHostProps => ({
    side,
    index,
    dragBounds: rootRef,
    onClose: closeWidget,
    onAttend: setHover,
  });

  const renderWidget = (id: WidgetId, side: WidgetSide, index: number) => {
    const props = host(side, index);
    const key = `${id}-${layoutKey}`;
    switch (id) {
      case "welcome":
        return <WelcomeWidget key={key} {...props} />;
      case "system":
        return <SystemStatusWidget key={key} {...props} />;
      case "quick":
        return <QuickActionsWidget key={key} {...props} onCommand={assistant.submit} />;
      case "activity":
        return <RecentActivityWidget key={key} {...props} items={activity} />;
      case "music":
        return <NowPlayingWidget key={key} {...props} playing={playing} onPlayingChange={setPlaying} />;
      case "tasks":
        return (
          <UpcomingTasksWidget
            key={key}
            {...props}
            tasks={tasks}
            onToggle={(taskId) => setTasks((ts) => ts.map((t) => (t.id === taskId ? { ...t, done: !t.done } : t)))}
          />
        );
      case "home":
        return (
          <SmartHomeWidget
            key={key}
            {...props}
            home={home}
            onChange={(next) => {
              if (next.lights !== home.lights) logActivity(`Turned ${next.lights ? "on" : "off"}: Living Room Lights`, "lights");
              setHome(next);
            }}
          />
        );
    }
  };

  const column = (ids: WidgetId[], side: WidgetSide) => (
    <AnimatePresence>
      {ids.filter((id) => visible.has(id)).map((id, i) => renderWidget(id, side, i))}
    </AnimatePresence>
  );

  return (
    <div ref={rootRef} className="edith-backdrop relative min-h-dvh overflow-x-clip text-foreground">
      <div className="flex min-h-dvh flex-col gap-4 p-3 pb-36 sm:p-4 sm:pb-36 lg:grid lg:grid-cols-[auto_minmax(280px,340px)_minmax(0,1fr)_minmax(300px,380px)] lg:grid-rows-[auto_minmax(0,1fr)] lg:pb-4">
        <TopBar
          className="lg:col-span-4"
          hologramVisible={hologramVisible}
          onToggleHologram={() => setHologramVisible((v) => !v)}
          onOpenSettings={() => setSettingsOpen(true)}
        />

        <SideDock active={activeNav} onSelect={handleNav} className="sticky top-2 order-1 lg:static lg:order-none" />

        <main className="relative order-2 flex flex-col items-center lg:order-none lg:min-h-[calc(100dvh-8rem)]">
          <h2 className="sr-only">EDITH hologram</h2>
          <div className="relative h-[52svh] min-h-[340px] w-full max-w-md sm:h-[60svh] sm:max-w-lg lg:h-auto lg:min-h-0 lg:max-w-none lg:flex-1">
            {hologramVisible ? (
              <HologramAvatar state={assistant.state} lookToward={hover ?? glance} density={density} />
            ) : (
              <div className="grid h-full place-items-center">
                <button
                  type="button"
                  onClick={() => setHologramVisible(true)}
                  className="glass flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium text-foreground focus-visible:outline-2 focus-visible:outline-ring"
                >
                  <Eye aria-hidden="true" className="size-4 text-primary" />
                  Show EDITH
                </button>
              </div>
            )}
            <div className="pointer-events-none absolute inset-x-0 top-[6%] flex justify-center px-4 [&>*]:pointer-events-auto">
              <ResponseBubble
                state={assistant.state}
                transcript={assistant.transcript}
                reply={assistant.reply}
                onDismiss={assistant.dismiss}
              />
            </div>
          </div>
          <div
            aria-hidden="true"
            className="pointer-events-none fixed inset-x-0 bottom-0 z-20 h-36 bg-gradient-to-t from-background via-background/80 to-transparent lg:hidden"
          />
          <VoiceConsole
            state={assistant.state}
            onToggleMic={assistant.toggleListening}
            onSubmit={assistant.submit}
            className="fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] mx-auto max-w-2xl lg:static lg:w-full lg:max-w-xl"
          />
        </main>

        <div className="order-3 flex flex-col gap-4 sm:grid sm:grid-cols-2 sm:items-start lg:order-none lg:col-start-2 lg:row-start-2 lg:flex lg:flex-col">
          {column(LEFT, "left")}
        </div>
        <div className="order-4 flex flex-col gap-4 sm:grid sm:grid-cols-2 sm:items-start lg:order-none lg:col-start-4 lg:row-start-2 lg:flex lg:flex-col">
          {column(RIGHT, "right")}
        </div>
      </div>

      <SettingsPanel
        open={settingsOpen}
        onClose={() => {
          setSettingsOpen(false);
          setActiveNav("home");
        }}
        overlay={overlay}
        onOverlayChange={setOverlay}
        hologramVisible={hologramVisible}
        onHologramChange={setHologramVisible}
        density={density}
        onDensityChange={setDensity}
        onResetLayout={() => {
          setVisible(new Set(ALL));
          setLayoutKey((k) => k + 1);
        }}
      />
    </div>
  );
}
