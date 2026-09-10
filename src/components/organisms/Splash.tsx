"use client";

import { useEffect, useState } from "react";
import { Footer } from "@/components/atoms/Footer";

export function Splash({ onDone }: { onDone: () => void }) {
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    const leave = setTimeout(() => setLeaving(true), 1600);
    const done = setTimeout(onDone, 2100);
    return () => {
      clearTimeout(leave);
      clearTimeout(done);
    };
  }, [onDone]);

  return (
    <div
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-storm-gradient transition-opacity duration-500 ${
        leaving ? "pointer-events-none opacity-0" : "opacity-100"
      }`}
    >
      <div className="loader">
        <span>8ar9in ?</span>
        <span>8ar9in ?</span>
      </div>

      <div className="absolute bottom-0 left-0 right-0">
        <Footer />
      </div>

      <style jsx>{`
        .loader {
          position: relative;
          width: 260px;
          height: 60px;
        }
        .loader span {
          position: absolute;
          top: 50%;
          left: 50%;
          color: #fff;
          transform: translate(-50%, -50%);
          font-family: var(--font-montserrat), sans-serif;
          font-weight: 800;
          font-size: 38px;
          letter-spacing: 5px;
          white-space: nowrap;
        }
        .loader span:nth-child(1) {
          color: transparent;
          -webkit-text-stroke: 0.3px rgb(128, 198, 255);
        }
        .loader span:nth-child(2) {
          color: rgb(128, 198, 255);
          -webkit-text-stroke: 1px rgb(128, 198, 255);
          animation: uiverse723 3s ease-in-out infinite;
        }
        @keyframes uiverse723 {
          0%,
          100% {
            clip-path: polygon(
              0% 45%,
              15% 44%,
              32% 50%,
              54% 60%,
              70% 61%,
              84% 59%,
              100% 52%,
              100% 100%,
              0% 100%
            );
          }
          50% {
            clip-path: polygon(
              0% 60%,
              16% 65%,
              34% 66%,
              51% 62%,
              67% 50%,
              84% 45%,
              100% 46%,
              100% 100%,
              0% 100%
            );
          }
        }
      `}</style>
    </div>
  );
}
