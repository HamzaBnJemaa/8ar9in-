"use client";

import { useEffect, useRef } from "react";

export type RainIntensity = "light" | "medium" | "heavy" | "dark";

interface RainOverlayProps {
  className?: string;
  intensity?: RainIntensity;
}

interface Drop {
  x: number;
  y: number;
  len: number;
  speed: number;
  width: number;
  alpha: number;
  layer: 0 | 1 | 2; // 0 = far, 1 = mid, 2 = near
  hueShift: number;
}

interface Splash {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
}

const INTENSITY_CONFIG: Record<
  "light" | "medium" | "heavy",
  { density: number; speedMult: number; windBase: number; splashChance: number; lightning: boolean }
> = {
  light: { density: 0.00008, speedMult: 0.92, windBase: 0.16, splashChance: 0.25, lightning: false },
  medium: { density: 0.00013, speedMult: 1.15, windBase: 0.22, splashChance: 0.4, lightning: false },
  heavy: { density: 0.00021, speedMult: 1.45, windBase: 0.28, splashChance: 0.6, lightning: true },
};

export function RainOverlay({ className = "", intensity = "light" }: RainOverlayProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const level: "light" | "medium" | "heavy" =
      intensity === "heavy" || intensity === "dark"
        ? "heavy"
        : intensity === "medium"
          ? "medium"
          : "light";
    const cfg = INTENSITY_CONFIG[level];

    let width = 0;
    let height = 0;
    let drops: Drop[] = [];
    let splashes: Splash[] = [];
    let rafId = 0;
    let lastTime = performance.now();
    let elapsed = 0;
    let nextLightningAt = 10 + Math.random() * 10;
    let flashAlpha = 0;
    let paused = document.hidden;

    function createDrop(startRandomY: boolean): Drop {
      const r = Math.random();
      const layer: 0 | 1 | 2 = r < 0.55 ? 0 : r < 0.88 ? 1 : 2;
      const layerScale = layer === 0 ? 0.6 : layer === 1 ? 1 : 1.42;

      return {
        x: Math.random() * (width + 160) - 80,
        y: startRandomY ? Math.random() * height : -Math.random() * 140 - 20,
        len: (16 + Math.random() * 18) * layerScale,
        speed: (420 + Math.random() * 220) * layerScale * cfg.speedMult,
        width: layer === 0 ? 0.65 : layer === 1 ? 1.05 : 1.5,
        alpha:
          layer === 0
            ? 0.14 + Math.random() * 0.12
            : layer === 1
              ? 0.28 + Math.random() * 0.18
              : 0.45 + Math.random() * 0.22,
        layer,
        hueShift: Math.random(),
      };
    }

    function resize() {
      if (!canvas || !ctx) return;

      width = Math.max(1, window.innerWidth);
      height = Math.max(1, window.innerHeight);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const targetCount = Math.min(200, Math.max(40, Math.round(width * height * cfg.density)));
      if (drops.length < targetCount) {
        while (drops.length < targetCount) drops.push(createDrop(true));
      } else if (drops.length > targetCount) {
        drops.length = targetCount;
      }
    }

    function drawFrame(now: number) {
      if (!ctx) return;
      if (paused) {
        lastTime = now;
        return;
      }

      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      elapsed += dt;

      ctx.clearRect(0, 0, width, height);

      // Gentle breeze gust variation.
      const wind = cfg.windBase + Math.sin(elapsed * 0.45) * 0.04;

      // Occasional distant ambient storm sheen (only on heavy intensity).
      if (cfg.lightning) {
        if (elapsed >= nextLightningAt) {
          flashAlpha = 0.09;
          nextLightningAt = elapsed + 12 + Math.random() * 14;
        }
        if (flashAlpha > 0.002) {
          ctx.fillStyle = `rgba(186, 230, 253, ${flashAlpha.toFixed(4)})`;
          ctx.fillRect(0, 0, width, height);
          flashAlpha *= Math.pow(0.06, dt);
        } else {
          flashAlpha = 0;
        }
      }

      // Draw drops back-to-front with gradient tails for smooth glossy motion.
      ctx.lineCap = "round";
      for (let i = 0; i < drops.length; i += 1) {
        const d = drops[i];
        d.x += d.speed * wind * dt;
        d.y += d.speed * dt;

        const tailX = d.x - d.len * wind;
        const tailY = d.y - d.len;

        const grad = ctx.createLinearGradient(tailX, tailY, d.x, d.y);
        const color =
          d.hueShift > 0.35
            ? `127, 193, 255` // electric-soft storm blue
            : `224, 242, 254`; // crisp icy highlight
        grad.addColorStop(0, `rgba(${color}, 0)`);
        grad.addColorStop(0.7, `rgba(${color}, ${(d.alpha * 0.65).toFixed(3)})`);
        grad.addColorStop(1, `rgba(240, 249, 255, ${d.alpha.toFixed(3)})`);

        ctx.strokeStyle = grad;
        ctx.lineWidth = d.width;
        ctx.beginPath();
        ctx.moveTo(tailX, tailY);
        ctx.lineTo(d.x, d.y);
        ctx.stroke();

        // Recycle drop once it exits the bottom or right edge.
        if (d.y - d.len > height || d.x > width + 100) {
          if (d.layer >= 1 && d.y > height && d.x > 0 && d.x < width && Math.random() < cfg.splashChance) {
            if (splashes.length < 32) {
              splashes.push({
                x: d.x,
                y: height - 2 - Math.random() * 4,
                radius: 1,
                maxRadius: 6 + d.layer * 4 + Math.random() * 4,
                alpha: 0.32 + d.layer * 0.08,
              });
            }
          }
          drops[i] = createDrop(false);
        }
      }

      // Draw subtle flat elliptical splash ripples along the bottom edge.
      for (let i = splashes.length - 1; i >= 0; i -= 1) {
        const s = splashes[i];
        s.radius += dt * 36;
        s.alpha -= dt * 1.15;

        if (s.alpha <= 0.01 || s.radius >= s.maxRadius) {
          splashes.splice(i, 1);
          continue;
        }

        ctx.strokeStyle = `rgba(186, 230, 253, ${s.alpha.toFixed(3)})`;
        ctx.lineWidth = 0.9;
        ctx.beginPath();
        ctx.ellipse(s.x, s.y, s.radius, s.radius * 0.28, 0, 0, Math.PI * 2);
        ctx.stroke();
      }

      rafId = window.requestAnimationFrame(drawFrame);
    }

    const handleVisibility = () => {
      paused = document.hidden;
      if (!paused) {
        lastTime = performance.now();
        rafId = window.requestAnimationFrame(drawFrame);
      } else {
        window.cancelAnimationFrame(rafId);
      }
    };

    resize();
    rafId = window.requestAnimationFrame(drawFrame);
    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, [intensity]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 z-0 h-full w-full ${className}`}
    />
  );
}
