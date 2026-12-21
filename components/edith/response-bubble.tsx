"use client";

import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import type { AssistantState } from "@/lib/edith/types";

type Props = {
  state: AssistantState;
  transcript: string;
  reply: string;
  onDismiss: () => void;
};

export function ResponseBubble({ state, transcript, reply, onDismiss }: Props) {
  const show = state === "processing" || state === "responding";

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          key="bubble"
          initial={{ opacity: 0, y: 12, scale: 0.94, filter: "blur(8px)" }}
          animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
          exit={{ opacity: 0, y: -8, scale: 0.96, filter: "blur(8px)" }}
          transition={{ type: "spring", stiffness: 220, damping: 24 }}
          className="glass relative w-full max-w-md rounded-lg px-5 py-4"
          aria-live="polite"
        >
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Dismiss response"
            className="absolute right-2 top-2 grid size-7 place-items-center rounded-full text-muted-foreground hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
          >
            <X aria-hidden="true" className="size-4" />
          </button>
          {transcript ? (
            <p className="pr-6 text-sm text-muted-foreground">
              <span className="sr-only">You said: </span>“{transcript}”
            </p>
          ) : null}
          {state === "processing" ? (
            <div className="mt-2 flex items-center gap-1.5" aria-label="EDITH is thinking">
              {[0, 1, 2].map((i) => (
                <motion.span
                  key={i}
                  className="size-2 rounded-full bg-primary shadow-[0_0_8px_var(--holo)]"
                  animate={{ opacity: [0.3, 1, 0.3], y: [0, -3, 0] }}
                  transition={{ duration: 0.9, repeat: Infinity, delay: i * 0.15 }}
                />
              ))}
            </div>
          ) : (
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="mt-1 pr-6 text-pretty text-base leading-relaxed text-foreground"
            >
              <span className="font-semibold text-primary">EDITH </span>
              {reply}
            </motion.p>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
