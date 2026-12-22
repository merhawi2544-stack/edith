"use client";

import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import { HologramParticles } from "./hologram-particles";
import type { AssistantState, ParticleDensity, WidgetSide } from "@/lib/edith/types";

type Props = {
  state: AssistantState;
  lookToward: WidgetSide | null;
  density: ParticleDensity;
};

const STATE_FIGURE: Record<AssistantState, { brightness: number; scale: number }> = {
  idle: { brightness: 1, scale: 1 },
  listening: { brightness: 1.18, scale: 1.015 },
  processing: { brightness: 1.05, scale: 1 },
  responding: { brightness: 1.25, scale: 1.01 },
};

const RING_SPEED: Record<AssistantState, number> = {
  idle: 26,
  listening: 12,
  processing: 6,
  responding: 16,
};

export function HologramAvatar({ state, lookToward, density }: Props) {
  const reduce = useReducedMotion();
  const look = lookToward === "left" ? -1 : lookToward === "right" ? 1 : 0;
  const figure = STATE_FIGURE[state];
  const ringDuration = RING_SPEED[state];

  return (
    <div className="relative h-full w-full [perspective:1200px]">
      <HologramParticles state={state} density={density} className="absolute inset-0" />

      {/* Orbit rings */}
      {[0, 1].map((i) => (
        <div
          key={i}
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 -translate-x-1/2 max-lg:-translate-y-1/2 [transform-style:preserve-3d]"
          style={{ top: i === 0 ? "40%" : "52%", width: i === 0 ? "92%" : "110%", aspectRatio: "1" }}
        >
          <motion.div
            className="absolute inset-0 rounded-full border border-primary/40 border-t-foreground/80 border-b-primary/10 shadow-[0_0_24px_var(--holo)]"
            style={{ rotateX: 76 }}
            animate={reduce ? undefined : { rotateZ: i === 0 ? 360 : -360 }}
            transition={{ duration: ringDuration * (i === 0 ? 1 : 1.4), repeat: Infinity, ease: "linear" }}
          />
        </div>
      ))}

      {/* Figure */}
      <motion.div
        className="absolute inset-x-0 bottom-[6%] top-[2%] flex justify-center"
        animate={{
          rotateY: look * 9,
          x: look * 14,
          y: reduce ? 0 : [0, -8, 0],
          scale: figure.scale,
          filter: `brightness(${figure.brightness})`,
        }}
        transition={{
          rotateY: { type: "spring", stiffness: 40, damping: 14 },
          x: { type: "spring", stiffness: 40, damping: 14 },
          y: { duration: 6, repeat: Infinity, ease: "easeInOut" },
          scale: { duration: 0.8 },
          filter: { duration: 0.6 },
        }}
      >
        <div className="holo-flicker relative isolate aspect-[3/4] h-full max-w-full mix-blend-screen [mask-image:radial-gradient(ellipse_48%_58%_at_50%_44%,black_55%,transparent_100%)]">
          <Image
            src="/images/edith-hologram.png"
            alt="EDITH, a translucent holographic woman made of cyan light"
            fill
            priority
            sizes="(min-width: 1024px) 40vw, 90vw"
            className="object-contain opacity-90 drop-shadow-[0_0_30px_var(--holo)]"
          />
          <div aria-hidden="true" className="absolute inset-0 opacity-40 mix-blend-multiply [background:repeating-linear-gradient(to_bottom,transparent_0px,transparent_2px,var(--void)_3px,transparent_4px)]" />
          <div aria-hidden="true" className="absolute inset-x-0 top-0 h-full overflow-hidden mix-blend-color-dodge">
            <div
              className="holo-sweep h-1/5 w-full bg-[linear-gradient(to_bottom,transparent,var(--holo),transparent)] opacity-70"
              style={{ animationDuration: state === "processing" ? "1.6s" : "5.5s" }}
            />
          </div>
          {/* Heart emblem pulse */}
          <motion.div
            aria-hidden="true"
            className="absolute left-1/2 top-[66%] size-16 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,var(--holo)_0%,transparent_65%)]"
            animate={
              reduce
                ? { opacity: 0.6 }
                : {
                    opacity: state === "responding" ? [0.5, 1, 0.5] : [0.25, 0.55, 0.25],
                    scale: state === "responding" ? [1, 1.6, 1] : [1, 1.15, 1],
                  }
            }
            transition={{ duration: state === "responding" ? 0.9 : 3, repeat: Infinity, ease: "easeInOut" }}
          />
        </div>
      </motion.div>

      {/* Projection base */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 flex h-[14%] items-center justify-center">
        <div className="relative aspect-[5/1] w-[78%]">
          <div className="absolute inset-0 rounded-[50%] border border-primary/50 shadow-[0_0_40px_var(--holo),inset_0_0_30px_var(--holo)]" />
          <div className="absolute inset-[16%_14%] rounded-[50%] border border-primary/60" />
          <motion.div
            className="absolute inset-[34%_32%] rounded-[50%] bg-primary/70 blur-md"
            animate={reduce ? undefined : { opacity: state === "idle" ? [0.5, 0.8, 0.5] : [0.7, 1, 0.7] }}
            transition={{ duration: state === "idle" ? 3 : 1, repeat: Infinity }}
          />
          <div className="absolute bottom-1/2 left-1/2 h-[520%] w-[44%] -translate-x-1/2 bg-[linear-gradient(to_top,color-mix(in_oklab,var(--holo)_22%,transparent),transparent)] [clip-path:polygon(0_100%,100%_100%,82%_0,18%_0)]" />
        </div>
      </div>
    </div>
  );
}
