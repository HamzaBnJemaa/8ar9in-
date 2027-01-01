"use client";

import React, { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { Splash } from "@/components/organisms/Splash";
import { useLanguage } from "@/lib/i18n";

const SPLASH_KEY = "ar9in-splash-seen";

export function RootClient({ children }: { children: React.ReactNode }) {
  const { t } = useLanguage();
  const pathname = usePathname();
  const isFirstRoute = useRef(true);
  const [showSplash, setShowSplash] = useState(false);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [isOffline, setIsOffline] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const seen = window.sessionStorage.getItem(SPLASH_KEY) === "1";
    if (!seen) {
      setShowSplash(true);
      window.sessionStorage.setItem(SPLASH_KEY, "1");
    }

    const syncNetworkState = () => {
      const offline = typeof navigator !== "undefined" && !navigator.onLine;
      setIsOffline(offline);
    };

    syncNetworkState();
    window.addEventListener("online", syncNetworkState);
    window.addEventListener("offline", syncNetworkState);

    if ("serviceWorker" in navigator && process.env.NODE_ENV === "production") {
      navigator.serviceWorker.register("/sw.js").catch(() => undefined);
    }

    return () => {
      window.removeEventListener("online", syncNetworkState);
      window.removeEventListener("offline", syncNetworkState);
    };
  }, []);

  useEffect(() => {
    if (isFirstRoute.current) {
      isFirstRoute.current = false;
      return;
    }

    setIsTransitioning(true);
    const timeout = window.setTimeout(() => setIsTransitioning(false), 700);

    return () => window.clearTimeout(timeout);
  }, [pathname]);

  const shouldBlock = isTransitioning || isOffline;

  return (
    <>
      {showSplash && <Splash onDone={() => setShowSplash(false)} />}

      <div className={showSplash ? "pointer-events-none" : ""}>{children}</div>

      {shouldBlock && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-sm">
          <div className="flex flex-col items-center gap-2">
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
            <p className="font-body text-sm font-semibold text-white">
              {isOffline ? t("unstableConnection") : t("loading")}
            </p>
          </div>
        </div>
      )}

      <style jsx>{`
        .splash-loader {
          --loader-tint: rgba(151, 214, 236, 1);
          width: min(48px, 12vw);
          max-width: 64px;
          aspect-ratio: 1;
          display: flex;
          align-items: center;
          justify-content: center;
          transform: translateY(-2px);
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
    </>
  );
}

export default RootClient;
