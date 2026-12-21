import type { Interpretation, WidgetId, WidgetSide } from "./types";

export const WIDGET_SIDE: Record<WidgetId, WidgetSide> = {
  welcome: "left",
  system: "left",
  quick: "left",
  activity: "left",
  music: "right",
  tasks: "right",
  home: "right",
};

const NOT_CONNECTED =
  "Computer control isn't connected in this prototype yet, so I've only logged the request.";

/**
 * Local, rule-based stand-in for EDITH's intelligence. It only maps a few
 * phrases to interface changes; it never claims to understand anything else.
 */
export function interpret(raw: string): Interpretation {
  const text = raw.toLowerCase().trim();
  const has = (...words: string[]) => words.some((w) => text.includes(w));

  if (has("pause", "stop music", "stop the music")) {
    return {
      reply: "Music paused.",
      effects: [{ type: "show", id: "music" }, { type: "music", playing: false }],
      focus: "music",
    };
  }

  if (has("music", "play", "song", "spotify")) {
    return {
      reply: "Playing After Hours by The Weeknd.",
      effects: [
        { type: "show", id: "music" },
        { type: "music", playing: true },
        { type: "activity", label: "Played: The Weeknd – After Hours", kind: "music" },
      ],
      focus: "music",
    };
  }

  if (has("light", "lamp")) {
    const on = !has(" off", "turn off", "switch off");
    return {
      reply: on ? "Living room lights are on." : "Living room lights are off.",
      effects: [
        { type: "show", id: "home" },
        { type: "lights", on },
        {
          type: "activity",
          label: `Turned ${on ? "on" : "off"}: Living Room Lights`,
          kind: "lights",
        },
      ],
      focus: "home",
    };
  }

  if (has("task", "todo", "to-do", "schedule", "calendar", "agenda")) {
    return {
      reply: "Here's what's coming up for you.",
      effects: [{ type: "show", id: "tasks" }],
      focus: "tasks",
    };
  }

  if (has("system", "cpu", "ram", "memory", "status", "performance", "disk")) {
    return {
      reply: "Here's your system status. The readings are simulated for now.",
      effects: [{ type: "show", id: "system" }],
      focus: "system",
    };
  }

  if (has("home", "thermostat", "security", "camera", "temperature")) {
    return {
      reply: "Opening your smart home controls.",
      effects: [{ type: "show", id: "home" }],
      focus: "home",
    };
  }

  if (has("browser", "chrome", "web", "internet", "google")) {
    return {
      reply: `I'd open your browser here. ${NOT_CONNECTED}`,
      effects: [{ type: "activity", label: "Requested: Open Browser", kind: "browser" }],
    };
  }

  if (has("game")) {
    return {
      reply: `I'd launch your games library here. ${NOT_CONNECTED}`,
      effects: [{ type: "activity", label: "Requested: Open Games", kind: "games" }],
    };
  }

  if (has("hide", "close all", "clear")) {
    return { reply: "Clearing the view.", effects: [{ type: "hide-all" }] };
  }

  if (has("show all", "show everything", "dashboard", "overview")) {
    return { reply: "Here's everything at a glance.", effects: [{ type: "show-all" }] };
  }

  if (has("hello", "hey", "hi ", "good morning", "good evening") || text === "hi") {
    return {
      reply: "Hi Merhawi. I'm here. Try asking me to play music or show your tasks.",
      effects: [{ type: "show", id: "welcome" }],
      focus: "welcome",
    };
  }

  return {
    reply:
      "My AI backend isn't connected yet, so I can't answer that properly. Try “play music”, “show my tasks”, “system status” or “turn on the lights”.",
    effects: [],
  };
}

export const VOICE_NOT_CONNECTED: Interpretation = {
  reply:
    "I can't hear you yet — voice recognition isn't connected in this prototype. Type a command below and I'll respond.",
  effects: [],
};
