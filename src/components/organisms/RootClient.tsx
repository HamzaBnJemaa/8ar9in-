"use client";

import React, { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { Splash } from "@/components/organisms/Splash";

const SPLASH_KEY = "ar9in-splash-seen";

export function RootClient({ children }: { children: React.ReactNode }) {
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
          <div className="pointer-events-auto flex flex-col items-center gap-3 rounded-2xl border border-white/10 bg-storm-surface/90 px-6 py-5 shadow-2xl">
            <div className="h-9 w-9 animate-spin rounded-full border-2 border-white/20 border-t-electric" />
            <p className="font-body text-sm font-semibold text-white">
              {isOffline ? "Connexion instable..." : "Chargement..."}
            </p>
          </div>
        </div>
      )}
    </>
  );
}

export default RootClient;
