"use client";

import { useEffect, useState } from "react";
import { Splash } from "./Splash";

export function RootClient({ children }: { children: React.ReactNode }) {
  const [showSplash, setShowSplash] = useState<boolean | null>(null);

  useEffect(() => {
    const shown = typeof window !== "undefined" && window.localStorage.getItem("8ar9in:splashShown") === "true";
    setShowSplash(!shown);
  }, []);

  if (showSplash === null) return null;

  return (
    <>
      {showSplash && (
        <Splash
          onDone={() => {
            try {
              window.localStorage.setItem("8ar9in:splashShown", "true");
            } catch (e) {}
            setShowSplash(false);
          }}
        />
      )}
      <div style={{ display: showSplash ? "none" : "block" }}>{children}</div>
    </>
  );
}
