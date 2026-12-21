"use client";

import { useEffect, useRef } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { RotateCcw, X } from "lucide-react";
import type { ParticleDensity } from "@/lib/edith/types";

type Props = {
  open: boolean;
  onClose: () => void;
  overlay: boolean;
  onOverlayChange: (v: boolean) => void;
  hologramVisible: boolean;
  onHologramChange: (v: boolean) => void;
  density: ParticleDensity;
  onDensityChange: (v: ParticleDensity) => void;
  onResetLayout: () => void;
};

function Switch({ id, checked, onChange, label, hint }: { id: string; checked: boolean; onChange: (v: boolean) => void; label: string; hint: string }) {
  return (
    <div className="flex items-start justify-between gap-4 py-3">
      <div>
        <p id={`${id}-label`} className="text-base font-medium text-foreground">
          {label}
        </p>
        <p className="text-sm leading-relaxed text-muted-foreground">{hint}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-labelledby={`${id}-label`}
        onClick={() => onChange(!checked)}
        className={`relative mt-1 h-6 w-11 shrink-0 rounded-full border transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${
          checked ? "border-primary bg-primary/70" : "border-border bg-glass-strong"
        }`}
      >
        <span
          aria-hidden="true"
          className={`absolute top-0.5 size-4.5 rounded-full bg-foreground shadow-[0_0_8px_var(--holo)] transition-all ${checked ? "left-[calc(100%-1.25rem)]" : "left-0.5"}`}
        />
      </button>
    </div>
  );
}

const DENSITIES: ParticleDensity[] = ["low", "medium", "high"];

export function SettingsPanel(props: Props) {
  const { open, onClose } = props;
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus();
    const onKey = (e: globalThis.KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            key="scrim"
            aria-hidden="true"
            onClick={onClose}
            className="fixed inset-0 z-50 bg-void/40 backdrop-blur-[2px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          />
          <motion.div
            key="panel"
            role="dialog"
            aria-modal="true"
            aria-labelledby="settings-title"
            initial={{ opacity: 0, x: 40, filter: "blur(10px)" }}
            animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
            exit={{ opacity: 0, x: 40, filter: "blur(10px)" }}
            transition={{ type: "spring", stiffness: 240, damping: 28 }}
            className="glass fixed inset-y-3 right-3 z-50 flex w-[min(24rem,calc(100vw-1.5rem))] flex-col rounded-lg p-5"
          >
            <div className="flex items-center justify-between">
              <h2 id="settings-title" className="text-glow text-xl font-semibold text-foreground">
                Settings
              </h2>
              <button
                ref={closeRef}
                type="button"
                onClick={onClose}
                aria-label="Close settings"
                className="grid size-8 place-items-center rounded-full text-muted-foreground hover:bg-primary/15 hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
              >
                <X aria-hidden="true" className="size-4" />
              </button>
            </div>

            <div className="mt-2 divide-y divide-border">
              <Switch
                id="overlay"
                label="Overlay mode"
                hint="Removes the backdrop so the interface floats over whatever is behind the window."
                checked={props.overlay}
                onChange={props.onOverlayChange}
              />
              <Switch
                id="hologram"
                label="Show hologram"
                hint="Hide EDITH's projection while keeping panels and voice input."
                checked={props.hologramVisible}
                onChange={props.onHologramChange}
              />
              <fieldset className="py-3">
                <legend className="text-base font-medium text-foreground">Particle density</legend>
                <div className="mt-2 grid grid-cols-3 gap-1 rounded-full border border-border bg-glass-strong p-1">
                  {DENSITIES.map((d) => (
                    <label key={d} className="relative cursor-pointer">
                      <input
                        type="radio"
                        name="density"
                        value={d}
                        checked={props.density === d}
                        onChange={() => props.onDensityChange(d)}
                        className="peer sr-only"
                      />
                      <span className="block rounded-full py-1.5 text-center text-sm capitalize text-muted-foreground transition peer-checked:bg-primary peer-checked:text-primary-foreground peer-focus-visible:outline-2 peer-focus-visible:outline-ring">
                        {d}
                      </span>
                    </label>
                  ))}
                </div>
              </fieldset>
              <div className="py-3">
                <button
                  type="button"
                  onClick={props.onResetLayout}
                  className="flex items-center gap-2 rounded-full border border-border px-4 py-2 text-sm font-medium text-foreground transition hover:border-primary/60 hover:bg-primary/15 focus-visible:outline-2 focus-visible:outline-ring"
                >
                  <RotateCcw aria-hidden="true" className="size-4" />
                  Reset widget layout
                </button>
              </div>
            </div>

            <p className="mt-auto text-sm leading-relaxed text-muted-foreground">
              This is a visual prototype. Voice recognition, computer control and the AI backend are not connected yet.
            </p>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
