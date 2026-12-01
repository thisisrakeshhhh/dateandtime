"use client";

import React, { useEffect, useState } from "react";
import { Place } from "@/lib/places";
import { getPlaceTimeInfo } from "@/lib/time";
import { DateTime } from "luxon";
import { Play, Pause, RotateCcw, Clock, X, Sun, Moon } from "lucide-react";

interface PinnedWatchlistProps {
  pinnedPlaces: Place[];
  activePlaceSlug?: string | null;
  timeOffsetMinutes: number;
  onSelectPlace: (place: Place) => void;
  onRemovePin: (slug: string) => void;
}

export function PinnedWatchlist({
  pinnedPlaces,
  activePlaceSlug,
  timeOffsetMinutes,
  onSelectPlace,
  onRemovePin,
}: PinnedWatchlistProps) {
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setTick((t) => t + 1), 15000);
    return () => clearInterval(id);
  }, []);

  if (pinnedPlaces.length === 0) return null;

  // Use tick to keep live clock fresh
  void tick;
  const refDt = DateTime.now().plus({ minutes: timeOffsetMinutes });

  return (
    <div
      aria-label="Pinned cities watchlist"
      className="absolute top-3 left-3 md:top-4 md:left-4 z-[1001] flex items-center gap-1.5 max-w-[calc(100%-24px)] md:max-w-[calc(100%-460px)] overflow-x-auto no-scrollbar touch-pan-x py-0.5"
    >
      {pinnedPlaces.map((place) => {
        const info = getPlaceTimeInfo(place.timezone, place.lat, place.lng, refDt);
        const isActive = activePlaceSlug === place.slug;
        return (
          <div
            key={place.slug}
            className={`group flex items-center gap-1.5 pl-3 pr-1.5 py-2 md:py-1.5 min-h-[36px] rounded-full text-xs font-medium backdrop-blur-md border shadow-sm transition-all shrink-0 ${
              isActive
                ? "bg-neutral-900/90 text-white border-neutral-800 dark:bg-white/95 dark:text-neutral-900 dark:border-white"
                : "bg-white/85 dark:bg-[#1a1a1a]/85 text-neutral-800 dark:text-neutral-100 border-neutral-200/80 dark:border-white/10 hover:border-[#E85D4E]/60"
            }`}
          >
            <button
              type="button"
              onClick={() => onSelectPlace(place)}
              className="flex items-center gap-1.5 cursor-pointer"
            >
              {info.isDaytime ? (
                <Sun className="w-3 h-3 text-amber-500 shrink-0" />
              ) : (
                <Moon className="w-3 h-3 text-indigo-400 shrink-0" />
              )}
              <span className="font-semibold">{place.name}</span>
              <span
                className={`tabular-nums text-[11px] ${
                  isActive
                    ? "text-neutral-300 dark:text-neutral-600"
                    : "text-neutral-500 dark:text-neutral-400"
                }`}
              >
                {info.formattedTime}
              </span>
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onRemovePin(place.slug);
              }}
              aria-label={`Unpin ${place.name}`}
              className={`p-0.5 rounded-full transition-opacity cursor-pointer ${
                isActive
                  ? "text-neutral-400 hover:text-white dark:hover:text-neutral-900"
                  : "text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 opacity-70 group-hover:opacity-100"
              }`}
            >
              <X className="w-3 h-3" />
            </button>
          </div>
        );
      })}
    </div>
  );
}

interface TimeTravelScrubberProps {
  timeOffsetMinutes: number;
  onChangeOffset: (minutes: number) => void;
  userTimezone: string;
  hiddenOnMobile?: boolean;
}

export function TimeTravelScrubber({
  timeOffsetMinutes,
  onChangeOffset,
  userTimezone,
  hiddenOnMobile = false,
}: TimeTravelScrubberProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!isPlaying) return;
    const id = setInterval(() => {
      onChangeOffset(
        timeOffsetMinutes + 30 > 720 ? -720 : timeOffsetMinutes + 30
      );
    }, 150);
    return () => clearInterval(id);
  }, [isPlaying, timeOffsetMinutes, onChangeOffset]);

  const targetDt = DateTime.now()
    .setZone(userTimezone || "UTC")
    .plus({ minutes: timeOffsetMinutes });

  const formatOffsetLabel = (mins: number) => {
    if (mins === 0) return "Live";
    const sign = mins > 0 ? "+" : "-";
    const abs = Math.abs(mins);
    const h = Math.floor(abs / 60);
    const m = abs % 60;
    return m > 0 ? `${sign}${h}h ${m}m` : `${sign}${h}h`;
  };

  return (
    <div
      aria-label="Interactive 24-hour map time travel"
      className={`absolute bottom-4 left-14 md:left-16 z-[1001] bg-white/90 dark:bg-[#1a1a1a]/90 backdrop-blur-md border border-neutral-200/80 dark:border-white/10 rounded-2xl shadow-lg px-3 py-2 flex items-center gap-2.5 max-w-[calc(100%-120px)] sm:max-w-[360px] ${
        hiddenOnMobile ? "hidden md:flex" : "flex"
      }`}
    >
      <button
        type="button"
        onClick={() => setIsPlaying((p) => !p)}
        aria-label={isPlaying ? "Pause solar time travel" : "Play solar time travel"}
        title={isPlaying ? "Pause" : "Animate day & night"}
        className="w-9 h-9 md:w-8 md:h-8 rounded-full bg-[#E85D4E] text-white flex items-center justify-center shrink-0 hover:bg-[#d94f40] transition-colors cursor-pointer"
      >
        {isPlaying ? (
          <Pause className="w-3.5 h-3.5" />
        ) : (
          <Play className="w-3.5 h-3.5 ml-0.5" />
        )}
      </button>

      <div className="flex flex-col flex-1 min-w-[140px] gap-1">
        <div className="flex items-center justify-between text-[11px] leading-none">
          <span className="font-semibold text-neutral-700 dark:text-neutral-200 flex items-center gap-1">
            <Clock className="w-3 h-3 text-[#E85D4E]" />
            <span className="tabular-nums">{mounted ? targetDt.toFormat("h:mm a") : "--:--"}</span>
          </span>
          <span
            className={`px-1.5 py-0.5 rounded text-[10px] font-bold tabular-nums ${
              timeOffsetMinutes === 0 && !isPlaying
                ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400"
                : "bg-[#E85D4E]/15 text-[#E85D4E]"
            }`}
          >
            {formatOffsetLabel(timeOffsetMinutes)}
          </span>
        </div>
        <input
          type="range"
          min={-720}
          max={720}
          step={15}
          value={timeOffsetMinutes}
          onChange={(e) => {
            setIsPlaying(false);
            onChangeOffset(Number(e.target.value));
          }}
          aria-label="Scrub map time forward or backward 12 hours"
          className="w-full h-1.5 accent-[#E85D4E] cursor-pointer"
        />
      </div>

      {(timeOffsetMinutes !== 0 || isPlaying) && (
        <button
          type="button"
          onClick={() => {
            setIsPlaying(false);
            onChangeOffset(0);
          }}
          aria-label="Reset map to live time"
          title="Reset to Live"
          className="p-1.5 rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-800 text-neutral-500 hover:text-neutral-900 dark:hover:text-white transition-colors shrink-0 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
        </button>
      )}
    </div>
  );
}
