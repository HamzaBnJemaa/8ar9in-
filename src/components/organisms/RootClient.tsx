"use client";

import React, { useEffect, useState } from "react";
import { Splash } from "@/components/organisms/Splash";
import { useLanguage } from "@/lib/i18n";

const SPLASH_KEY = "ar9in-splash-seen";

export function RootClient({ children }: { children: React.ReactNode }) {
  const { t } = useLanguage();
  const [showSplash, setShowSplash] = useState(false);
  const [isOffline, setIsOffline] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const seen = window.sessionStorage.getItem(SPLASH_KEY) === "1";
    if (!seen) {
      setShowSplash(true);
      window.sessionStorage.setItem(SPLASH_KEY, "1");
    }

    const syncNetworkState = () => {
      setIsOffline(typeof navigator !== "undefined" && !navigator.onLine);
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

  return (
    <>
      {showSplash && <Splash onDone={() => setShowSplash(false)} />}

      {isOffline && (
        <div
          role="status"
          aria-live="polite"
          className="sticky top-0 z-40 flex items-center justify-center gap-2 border-b border-caution/30 bg-storm-deep/95 px-4 py-2 text-center font-body text-xs font-semibold text-caution backdrop-blur-md"
        >
          <span className="h-2 w-2 rounded-full bg-caution" aria-hidden="true" />
          <span>{t("unstableConnection")}</span>
        </div>
      )}

      <div className={showSplash ? "pointer-events-none" : ""}>{children}</div>
    </>
  );
}

export default RootClient;
