"use client";

import { useEffect, useState } from "react";

interface WeatherData {
  temperature: number;
}

function Rain() {
  const drops = Array.from({ length: 60 }, (_, i) => ({
    id: i,
    left: Math.random() * 100,
    delay: Math.random() * 2,
    duration: 0.8 + Math.random() * 0.4,
  }));

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {drops.map((drop) => (
        <div
          key={drop.id}
          className="rain-drop"
          style={{
            left: `${drop.left}%`,
            animationDelay: `${drop.delay}s`,
            animationDuration: `${drop.duration}s`,
          }}
        />
      ))}
    </div>
  );
}

export default function Home() {
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [time, setTime] = useState<string>("");

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      const timeString = now.toLocaleTimeString("en-US", {
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
        timeZone: "Europe/Oslo",
      });
      setTime(timeString);
    };

    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    async function fetchWeather() {
      try {
        const res = await fetch(
          "https://api.open-meteo.com/v1/forecast?latitude=68.2&longitude=14.4&current=temperature_2m&timezone=Europe/Oslo"
        );
        if (!res.ok) throw new Error("Failed to fetch weather");
        const data = await res.json();
        setWeather({ temperature: Math.round(data.current.temperature_2m) });
      } catch (err) {
        setError(err instanceof Error ? err.message : "Something went wrong");
      } finally {
        setLoading(false);
      }
    }

    fetchWeather();
  }, []);

  return (
    <div className="min-h-screen flex items-center justify-center p-8">
      <div
        className="relative w-[400px] h-[400px] rounded-[16px] overflow-hidden"
        style={{
          backgroundImage: `url('/mountain-bg.jpg')`,
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        {/* Dark overlay for better text readability */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-transparent to-black/40" />

        {/* Rain effect */}
        <Rain />

        {/* Content */}
        <div className="absolute inset-0 p-8 flex flex-col justify-between text-white">
          {/* Top row */}
          <div className="flex justify-between items-start">
            {/* Left: Today + Time */}
            <div>
              <p className="text-lg font-semibold">Today</p>
              <p className="text-lg font-semibold">{time}</p>
            </div>

            {/* Right: Temperature */}
            <div>
              {loading && (
                <p className="text-7xl font-black tracking-tight opacity-50">--°</p>
              )}
              {error && (
                <p className="text-lg font-semibold text-red-400">Error</p>
              )}
              {weather && (
                <p
                  className="text-7xl font-black"
                  style={{ letterSpacing: "-2px" }}
                >
                  {weather.temperature}°
                </p>
              )}
            </div>
          </div>

          {/* Bottom: Location */}
          <div>
            <p className="text-lg font-semibold">Lofoten</p>
            <p className="text-lg font-semibold">Norway</p>
          </div>
        </div>
      </div>
    </div>
  );
}
