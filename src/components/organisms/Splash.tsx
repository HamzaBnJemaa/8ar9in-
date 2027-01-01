"use client";

import { useEffect, useState } from "react";
import { Footer } from "@/components/atoms/Footer";
import { useLanguage } from "@/lib/i18n";

export function Splash({ onDone }: { onDone: () => void }) {
  const { t } = useLanguage();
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
      <div className="splash-loader" aria-label={t("loading")}>
        <svg viewBox="0 0 500 500" role="img" aria-hidden="true">
          <g className="arm">
            <line className="segment" x1="250" y1="250" x2="300" y2="250"></line>
            <circle className="joint" cx="250" cy="250" r="64"></circle>
            <g className="arm1">
              <line className="segment" x1="300" y1="250" x2="400" y2="250"></line>
              <circle className="joint" cx="300" cy="250" r="30"></circle>
              <g className="arm2">
                <line className="segment" x1="400" y1="250" x2="490" y2="250"></line>
                <circle className="joint" cx="400" cy="250" r="24"></circle>
                <g className="arm3">
                  <line className="segment" x1="490" y1="250" x2="550" y2="250"></line>
                  <circle className="joint" cx="490" cy="250" r="16"></circle>
                </g>
              </g>
              <g className="arm1 clone">
                <line className="segment" x1="300" y1="250" x2="400" y2="250"></line>
                <circle className="joint" cx="300" cy="250" r="30"></circle>
                <g className="arm2">
                  <line className="segment" x1="400" y1="250" x2="490" y2="250"></line>
                  <circle className="joint" cx="400" cy="250" r="8"></circle>
                  <g className="arm3">
                    <line className="segment" x1="490" y1="250" x2="550" y2="250"></line>
                    <circle className="joint" cx="490" cy="250" r="8"></circle>
                  </g>
                  <g className="arm2 mini">
                    <line className="segment" x1="400" y1="250" x2="490" y2="250"></line>
                    <circle className="joint" cx="400" cy="250" r="8"></circle>
                    <g className="arm3">
                      <line className="segment" x1="490" y1="250" x2="550" y2="250"></line>
                      <circle className="joint" cx="490" cy="250" r="8"></circle>
                    </g>
                  </g>
                </g>
              </g>
            </g>
          </g>

          <g id="mir" className="arm">
            <line className="segment" x1="250" y1="250" x2="300" y2="250"></line>
            <circle className="joint" cx="250" cy="250" r="64"></circle>
            <g className="arm1">
              <line className="segment" x1="300" y1="250" x2="400" y2="250"></line>
              <circle className="joint" cx="300" cy="250" r="30"></circle>
              <g className="arm2">
                <line className="segment" x1="400" y1="250" x2="490" y2="250"></line>
                <circle className="joint" cx="400" cy="250" r="24"></circle>
                <g className="arm3">
                  <line className="segment" x1="490" y1="250" x2="550" y2="250"></line>
                  <circle className="joint" cx="490" cy="250" r="16"></circle>
                </g>
              </g>
              <g className="arm1 clone">
                <line className="segment" x1="300" y1="250" x2="400" y2="250"></line>
                <circle className="joint" cx="300" cy="250" r="30"></circle>
                <g className="arm2">
                  <line className="segment" x1="400" y1="250" x2="490" y2="250"></line>
                  <circle className="joint" cx="400" cy="250" r="8"></circle>
                  <g className="arm3">
                    <line className="segment" x1="490" y1="250" x2="550" y2="250"></line>
                    <circle className="joint" cx="490" cy="250" r="8"></circle>
                  </g>
                  <g className="arm2 mini">
                    <line className="segment" x1="400" y1="250" x2="490" y2="250"></line>
                    <circle className="joint" cx="400" cy="250" r="8"></circle>
                    <g className="arm3">
                      <line className="segment" x1="490" y1="250" x2="550" y2="250"></line>
                      <circle className="joint" cx="490" cy="250" r="8"></circle>
                    </g>
                  </g>
                </g>
              </g>
            </g>
          </g>
          <filter id="metaball">
            <feGaussianBlur in="SourceGraphic" stdDeviation="17" result="blur"></feGaussianBlur>
            <feColorMatrix
              in="blur"
              mode="matrix"
              values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 30 -15"
              result="fluid"
            ></feColorMatrix>
            <feComposite in="SourceGraphic" in2="fluid" operator="atop"></feComposite>
          </filter>
        </svg>
      </div>

      <div className="absolute bottom-0 left-0 right-0">
        <Footer />
      </div>

      <style jsx>{`
        .splash-loader {
          --loader-tint: rgba(151, 214, 236, 1);
          width: min(72vw, 200px);
          max-width: 200px;
          aspect-ratio: 1;
          display: flex;
          align-items: center;
          justify-content: center;
          transform: translateY(-10px);
        }

        .splash-loader svg {
          width: 100%;
          height: 100%;
          overflow: visible;
        }

        .segment {
          stroke: rgba(255, 255, 255, 0);
          stroke-width: 10;
          stroke-linecap: round;
        }

        .joint {
          fill: var(--loader-tint);
          stroke: var(--loader-tint);
          stroke-width: 0;
        }

        #mir {
          scale: -0.25;
        }

        .arm {
          filter: url("#metaball");
          transform-origin: 250px 250px;
          animation: rotate 31s ease-in-out infinite;
        }

        .arm1 {
          transform-origin: 300px 200px;
          animation: rotate 23s ease-in-out infinite;
        }

        .arm2 {
          transform-origin: 400px 200px;
          animation: rotate 17s ease-in-out infinite;
        }

        .arm3 {
          transform-origin: 490px 200px;
          animation: rotate 11s ease-in-out infinite;
        }

        .clone {
          opacity: 0.9;
        }

        .mini {
          opacity: 0.8;
        }

        @keyframes rotate {
          0% {
            transform: rotate(-90deg);
          }
          25% {
            transform: rotate(360deg);
          }
          50% {
            transform: rotate(90deg);
          }
          75% {
            transform: rotate(-360deg);
          }
          100% {
            transform: rotate(-90deg);
          }
        }
      `}</style>
    </div>
  );
}