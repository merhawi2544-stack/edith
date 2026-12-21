"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import type { AssistantState, ParticleDensity } from "@/lib/edith/types";

const COUNTS: Record<ParticleDensity, number> = { low: 700, medium: 1600, high: 3200 };

/** Per-state targets: flow speed, orbit pull toward the body, glow intensity. */
const STATE_TARGETS: Record<AssistantState, { speed: number; pull: number; glow: number }> = {
  idle: { speed: 0.35, pull: 0, glow: 0.75 },
  listening: { speed: 0.9, pull: 0.45, glow: 1.15 },
  processing: { speed: 1.8, pull: 0.2, glow: 1 },
  responding: { speed: 0.6, pull: -0.15, glow: 1.35 },
};

const vertexShader = /* glsl */ `
  uniform float uTime;
  uniform float uPull;
  uniform float uPixelRatio;
  attribute float aRadius;
  attribute float aAngle;
  attribute float aOffset;
  attribute float aSpeed;
  attribute float aSize;
  varying float vAlpha;

  void main() {
    float h = 4.6;
    float y = mod(aOffset + uTime * aSpeed, h) - h * 0.5;
    float angle = aAngle + uTime * 0.25 * aSpeed + y * 0.35;
    float r = aRadius * (1.0 - uPull * (0.6 + 0.4 * sin(uTime + aAngle)));
    vec3 pos = vec3(cos(angle) * r, y, sin(angle) * r * 0.55);

    vec4 mv = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = aSize * uPixelRatio * (6.0 / -mv.z);

    float edge = smoothstep(h * 0.5, h * 0.25, abs(y));
    float twinkle = 0.55 + 0.45 * sin(uTime * 3.0 * aSpeed + aAngle * 7.0);
    vAlpha = edge * twinkle;
  }
`;

const fragmentShader = /* glsl */ `
  uniform vec3 uColor;
  uniform float uGlow;
  varying float vAlpha;

  void main() {
    float d = length(gl_PointCoord - 0.5);
    float core = smoothstep(0.5, 0.0, d);
    gl_FragColor = vec4(uColor * uGlow, core * core * vAlpha * uGlow);
  }
`;

type Props = {
  state: AssistantState;
  density: ParticleDensity;
  className?: string;
};

export function HologramParticles({ state, density, className }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const stateRef = useRef(state);

  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: false, powerPreference: "low-power" });
    } catch {
      return;
    }
    const pixelRatio = Math.min(window.devicePixelRatio, 2);
    renderer.setPixelRatio(pixelRatio);
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 50);
    camera.position.set(0, 0.2, 6.5);

    const count = COUNTS[density];
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);
    const radius = new Float32Array(count);
    const angle = new Float32Array(count);
    const offset = new Float32Array(count);
    const speed = new Float32Array(count);
    const size = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      radius[i] = 0.7 + Math.pow(Math.random(), 0.7) * 1.9;
      angle[i] = Math.random() * Math.PI * 2;
      offset[i] = Math.random() * 4.6;
      speed[i] = 0.4 + Math.random() * 0.9;
      size[i] = 1.5 + Math.random() * 3.5;
    }
    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute("aRadius", new THREE.BufferAttribute(radius, 1));
    geometry.setAttribute("aAngle", new THREE.BufferAttribute(angle, 1));
    geometry.setAttribute("aOffset", new THREE.BufferAttribute(offset, 1));
    geometry.setAttribute("aSpeed", new THREE.BufferAttribute(speed, 1));
    geometry.setAttribute("aSize", new THREE.BufferAttribute(size, 1));

    const holo = getComputedStyle(document.documentElement).getPropertyValue("--holo").trim() || "#5fe3ff";
    const material = new THREE.ShaderMaterial({
      vertexShader,
      fragmentShader,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uPull: { value: 0 },
        uGlow: { value: 0.75 },
        uPixelRatio: { value: pixelRatio },
        uColor: { value: new THREE.Color(holo) },
      },
    });

    const points = new THREE.Points(geometry, material);
    points.frustumCulled = false;
    scene.add(points);

    const resize = () => {
      const { clientWidth: w, clientHeight: h } = container;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(container);

    let raf = 0;
    let last = performance.now();
    let time = 0;
    let flow = STATE_TARGETS.idle.speed;
    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      const target = STATE_TARGETS[stateRef.current];
      const ease = 1 - Math.pow(0.04, dt);
      flow += (target.speed - flow) * ease;
      time += dt * (reduceMotion ? flow * 0.2 : flow);
      material.uniforms.uTime.value = time;
      material.uniforms.uPull.value += (target.pull - material.uniforms.uPull.value) * ease;
      material.uniforms.uGlow.value += (target.glow - material.uniforms.uGlow.value) * ease;
      renderer.render(scene, camera);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
      geometry.dispose();
      material.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [density]);

  return <div ref={containerRef} aria-hidden="true" className={className} />;
}
