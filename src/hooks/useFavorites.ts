"use client";

import { useCallback, useEffect, useState } from "react";

const STORAGE_KEY = "8ar9in:favorites";
const EVENT_NAME = "8ar9in:favorites-changed";
const MAX_FAVORITES = 8;

function readFavorites(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === "string") : [];
  } catch {
    return [];
  }
}

export function useFavorites() {
  const [favorites, setFavorites] = useState<string[]>([]);

  useEffect(() => {
    setFavorites(readFavorites());
    const sync = () => setFavorites(readFavorites());
    window.addEventListener(EVENT_NAME, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(EVENT_NAME, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  const toggleFavorite = useCallback((slug: string) => {
    const current = readFavorites();
    const exists = current.includes(slug);
    const next = exists
      ? current.filter((item) => item !== slug)
      : [slug, ...current].slice(0, MAX_FAVORITES);

    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota issues.
    }
    setFavorites(next);
    window.dispatchEvent(new Event(EVENT_NAME));
  }, []);

  const isFavorite = useCallback(
    (slug: string) => favorites.includes(slug),
    [favorites]
  );

  return { favorites, toggleFavorite, isFavorite };
}
