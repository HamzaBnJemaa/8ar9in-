"use client";

import { useEffect, useRef } from "react";

interface RainOverlayProps {
  className?: string;
  intensity?: "light" | "dark" | "medium" | string;
}

export function RainOverlay({ className = "", intensity: _intensity }: RainOverlayProps) {
  const frontRef = useRef<HTMLDivElement | null>(null);
  const backRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const front = frontRef.current;
    const back = backRef.current;
    if (!front || !back) return;

    function makeItRain() {
      if (!frontRef.current || !backRef.current) return;

      const currentFront = frontRef.current;
      const currentBack = backRef.current;

      currentFront.innerHTML = "";
      currentBack.innerHTML = "";

      let increment = 0;
      let drops = "";
      let backDrops = "";

      while (increment < 100) {
        const randoHundo = Math.floor(Math.random() * 98) + 1;
        const randoFiver = Math.floor(Math.random() * (5 - 2 + 1)) + 2;
        increment += randoFiver;

        drops +=
          '<div class="drop" style="left: ' +
          increment +
          '%; bottom: ' +
          (randoFiver + randoFiver - 1 + 100) +
          "%; animation-delay: 0." +
          randoHundo +
          "s; animation-duration: 0.5" +
          randoHundo +
          "s;\"><div class=\"stem\" style=\"animation-delay: 0." +
          randoHundo +
          "s; animation-duration: 0.5" +
          randoHundo +
          "s;\"></div><div class=\"splat\" style=\"animation-delay: 0." +
          randoHundo +
          "s; animation-duration: 0.5" +
          randoHundo +
          "s;\"></div></div>";

        backDrops +=
          '<div class="drop" style="right: ' +
          increment +
          "%; bottom: " +
          (randoFiver + randoFiver - 1 + 100) +
          "%; animation-delay: 0." +
          randoHundo +
          "s; animation-duration: 0.5" +
          randoHundo +
          "s;\"><div class=\"stem\" style=\"animation-delay: 0." +
          randoHundo +
          "s; animation-duration: 0.5" +
          randoHundo +
          "s;\"></div><div class=\"splat\" style=\"animation-delay: 0." +
          randoHundo +
          "s; animation-duration: 0.5" +
          randoHundo +
          "s;\"></div></div>";
      }

      currentFront.innerHTML = drops;
      currentBack.innerHTML = backDrops;
    }

    makeItRain();

    return () => {
      if (frontRef.current) frontRef.current.innerHTML = "";
      if (backRef.current) backRef.current.innerHTML = "";
    };
  }, []);

  return (
    <div className={`rain-overlay pointer-events-none ${className}`} aria-hidden>
      <div ref={frontRef} className="rain front-row" />
      <div ref={backRef} className="rain back-row" />
    </div>
  );
}
