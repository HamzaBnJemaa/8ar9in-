"use client";

import { useState } from "react";
import { Splash } from "./Splash";

export function RootClient({ children }: { children: React.ReactNode }) {
  const [showSplash, setShowSplash] = useState(true);

  return (
    <>
      {showSplash && <Splash onDone={() => setShowSplash(false)} />}
      <div style={{ display: showSplash ? "none" : "block" }}>{children}</div>
    </>
  );
}
