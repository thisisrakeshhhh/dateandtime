"use client";

import React, { useEffect, useState } from "react";
import { DateTime } from "luxon";
import {
  AnnualTimeDifferenceProfile,
  getAnnualTimeDifferenceProfile,
} from "@/lib/time";
import { CalendarRange } from "lucide-react";

interface YearDifferenceStripProps {
  fromName: string;
  toName: string;
  fromZone?: string;
  toZone?: string;
  profile: AnnualTimeDifferenceProfile;
}

export default function YearDifferenceStrip({
  fromName,
  toName,
  fromZone,
  toZone,
  profile: initialProfile,
}: YearDifferenceStripProps) {
  const [profile, setProfile] = useState<AnnualTimeDifferenceProfile>(initialProfile);

  useEffect(() => {
    if (fromZone && toZone) {
      setProfile(getAnnualTimeDifferenceProfile(fromZone, toZone, DateTime.now()));
    }
  }, [fromZone, toZone]);
  const uniqueOffsets = Array.from(
    new Set(profile.months.map((m) => m.diffMinutes))
  ).sort((a, b) => a - b);

  function getTierColor(diffMinutes: number): string {
    if (uniqueOffsets.length <= 1) {
      return "bg-emerald-500/15 border-emerald-500/30 text-emerald-700 dark:text-emerald-300";
    }
    const idx = uniqueOffsets.indexOf(diffMinutes);
    if (idx === 0) {
      return "bg-sky-500/15 border-sky-500/30 text-sky-700 dark:text-sky-300";
    }
    if (idx === uniqueOffsets.length - 1) {
      return "bg-[#E85D4E]/15 border-[#E85D4E]/35 text-[#c93527] dark:text-rose-300";
    }
    return "bg-amber-500/15 border-amber-500/30 text-amber-800 dark:text-amber-300";
  }

  return (
    <section
      aria-label="Time difference through the year"
      className="bg-white dark:bg-[#181818] rounded-2xl border border-neutral-200/80 dark:border-neutral-800 p-5 sm:p-6 shadow-sm space-y-4"
    >
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <h2 className="text-base sm:text-lg font-semibold text-[#222222] dark:text-white flex items-center gap-2">
            <CalendarRange className="w-4 h-4 text-[#E85D4E]" />
            <span>
              {fromName} to {toName} Difference ({profile.rangeLabel})
            </span>
          </h2>
          <p className="text-xs text-[#6B6B6B] dark:text-[#A0A0A0] mt-0.5">
            {profile.isConstantYearRound
              ? `Constant year-round gap (${profile.minDiffLabel}) — neither location shifts clocks for Daylight Saving Time.`
              : `Swings between ${profile.minDiffLabel} and ${profile.maxDiffLabel} over the next 12 months due to Daylight Saving Time transitions.`}
          </p>
        </div>
        {!profile.isConstantYearRound && (
          <span className="inline-flex items-center self-start px-2.5 py-1 rounded-full text-[11px] font-semibold bg-[#E85D4E]/10 text-[#E85D4E] shrink-0">
            {profile.swings.length} annual clock {profile.swings.length === 1 ? "shift" : "shifts"}
          </span>
        )}
      </div>

      {/* 12-Month Color-Coded Grid */}
      <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-12 gap-2">
        {profile.months.map((m) => (
          <div
            key={m.monthIndex}
            className={`relative rounded-xl border p-2 text-center transition-all ${getTierColor(
              m.diffMinutes
            )} ${m.isCurrentMonth ? "ring-2 ring-[#E85D4E] ring-offset-1 dark:ring-offset-[#181818]" : ""}`}
          >
            <div className="text-[10px] font-bold uppercase tracking-wider opacity-80">
              {m.monthShort}
            </div>
            <div className="text-xs font-bold tabular-nums mt-0.5">{m.diffLabel}</div>
            {m.isCurrentMonth && (
              <span className="inline-block mt-1 px-1.5 py-0.2 rounded bg-[#E85D4E] text-white text-[9px] font-bold uppercase">
                Now
              </span>
            )}
          </div>
        ))}
      </div>

      {/* Exact Mismatch / Transition Dates */}
      {profile.swings.length > 0 && (
        <div className="pt-2 border-t border-neutral-100 dark:border-neutral-800 flex flex-wrap gap-2 text-xs">
          {profile.swings.map((s, idx) => (
            <span
              key={idx}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-neutral-50 dark:bg-neutral-900 border border-neutral-200/70 dark:border-neutral-800 text-neutral-700 dark:text-neutral-300"
            >
              <strong className="text-neutral-900 dark:text-white">{s.dateLabel}:</strong>
              <span className="tabular-nums">
                {s.fromLabel} → {s.toLabel}
              </span>
            </span>
          ))}
        </div>
      )}
    </section>
  );
}
