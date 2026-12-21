"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { interpret, VOICE_NOT_CONNECTED } from "./interpret";
import type { AssistantState, Interpretation } from "./types";

const LISTEN_MS = 4200;
const PROCESS_MS = 1300;
const RESPOND_MS = 7000;

export function useAssistant(onResult: (result: Interpretation) => void) {
  const [state, setState] = useState<AssistantState>("idle");
  const [transcript, setTranscript] = useState("");
  const [reply, setReply] = useState("");
  const timers = useRef<number[]>([]);
  const onResultRef = useRef(onResult);

  useEffect(() => {
    onResultRef.current = onResult;
  }, [onResult]);

  const clearTimers = useCallback(() => {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
  }, []);

  useEffect(() => clearTimers, [clearTimers]);

  const later = useCallback((fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms));
  }, []);

  const run = useCallback(
    (heard: string, resolve: () => Interpretation) => {
      clearTimers();
      setTranscript(heard);
      setReply("");
      setState("processing");
      later(() => {
        const result = resolve();
        setReply(result.reply);
        setState("responding");
        onResultRef.current(result);
        later(() => setState("idle"), RESPOND_MS);
      }, PROCESS_MS);
    },
    [clearTimers, later],
  );

  const submit = useCallback(
    (text: string) => {
      const value = text.trim();
      if (!value) return;
      run(value, () => interpret(value));
    },
    [run],
  );

  const finishListening = useCallback(() => {
    run("", () => VOICE_NOT_CONNECTED);
  }, [run]);

  const toggleListening = useCallback(() => {
    if (state === "listening") {
      finishListening();
      return;
    }
    clearTimers();
    setTranscript("");
    setReply("");
    setState("listening");
    later(finishListening, LISTEN_MS);
  }, [state, clearTimers, later, finishListening]);

  const dismiss = useCallback(() => {
    clearTimers();
    setState("idle");
  }, [clearTimers]);

  return { state, transcript, reply, submit, toggleListening, dismiss };
}
