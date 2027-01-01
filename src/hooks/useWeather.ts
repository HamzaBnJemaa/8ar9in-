"use client";

import { useEffect, useState } from "react";
import { getCityCoords } from "@/lib/coordinates";
import { City } from "@/types";

export interface WeatherData {
  temperature: number;
  rain: number;
  windSpeed: number;
  weatherCode: number;
}

const weatherCache = new Map<string, { data: WeatherData; ts: number }>();
const CACHE_TTL_MS = 10 * 60 * 1000;

export function useWeather(city: City) {
  const [weather, setWeather] = useState<WeatherData | null>(null);

  useEffect(() => {
    const { lat, lng } = getCityCoords(city);
    const cacheKey = `${lat.toFixed(2)},${lng.toFixed(2)}`;
    const cached = weatherCache.get(cacheKey);
    if (cached && Date.now() - cached.ts < CACHE_TTL_MS) {
      setWeather(cached.data);
      return;
    }

    const controller = new AbortController();
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}&current=temperature_2m,rain,wind_speed_10m,weather_code&timezone=auto`;

    fetch(url, { signal: controller.signal })
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        const current = json?.current;
        if (!current || typeof current.temperature_2m !== "number") return;
        const data: WeatherData = {
          temperature: Math.round(current.temperature_2m),
          rain: typeof current.rain === "number" ? Number(current.rain.toFixed(1)) : 0,
          windSpeed: typeof current.wind_speed_10m === "number" ? Math.round(current.wind_speed_10m) : 0,
          weatherCode: typeof current.weather_code === "number" ? current.weather_code : 0,
        };
        weatherCache.set(cacheKey, { data, ts: Date.now() });
        setWeather(data);
      })
      .catch(() => {
        // Silently degrade when offline or blocked.
      });

    return () => controller.abort();
  }, [city]);

  return weather;
}
