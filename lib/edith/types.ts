export type AssistantState = "idle" | "listening" | "processing" | "responding";

export type WidgetId =
  | "welcome"
  | "system"
  | "quick"
  | "activity"
  | "music"
  | "tasks"
  | "home";

export type WidgetSide = "left" | "right";

export type ParticleDensity = "low" | "medium" | "high";

export type ActivityKind = "browser" | "music" | "lights" | "games" | "system";

export type ActivityItem = {
  id: number;
  label: string;
  kind: ActivityKind;
  time: string;
};

export type Task = {
  id: string;
  title: string;
  due: string;
  done: boolean;
};

export type SmartHomeState = {
  lights: boolean;
  thermostat: number;
  security: boolean;
  camera: boolean;
};

export type Effect =
  | { type: "show"; id: WidgetId }
  | { type: "show-all" }
  | { type: "hide-all" }
  | { type: "music"; playing: boolean }
  | { type: "lights"; on: boolean }
  | { type: "activity"; label: string; kind: ActivityKind };

export type Interpretation = {
  reply: string;
  effects: Effect[];
  focus?: WidgetId;
};
