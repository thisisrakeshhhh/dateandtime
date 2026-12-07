import * as SunCalc from "suncalc";
import { DateTime } from "luxon";

export interface AnnualDaylightRange {
  longestDayFormatted: string;   // e.g. "15h 24m"
  shortestDayFormatted: string;  // e.g. "8h 52m"
  earliestSunrise: string;       // e.g. "5:21 AM"
  latestSunset: string;          // e.g. "8:45 PM"
  solsticeDiffFormatted: string; // e.g. "6h 32m"
  isConstantDaylight: boolean;
}

function formatDurationMinutes(mins: number): string {
  const h = Math.floor(mins / 60);
  const m = Math.round(mins % 60);
  return `${h}h ${m}m`;
}

export function computeAnnualDaylightRange(lat: number, lng: number, timezone: string = "UTC"): AnnualDaylightRange {
  try {
    const june21 = DateTime.fromObject({ year: 2026, month: 6, day: 21, hour: 12 }, { zone: timezone }).toJSDate();
    const dec21 = DateTime.fromObject({ year: 2026, month: 12, day: 21, hour: 12 }, { zone: timezone }).toJSDate();

    const timesJune = SunCalc.getTimes(june21, lat, lng);
    const timesDec = SunCalc.getTimes(dec21, lat, lng);
    const summerTimes = lat >= 0 ? timesJune : timesDec;

    const durJuneMins = timesJune.sunset && timesJune.sunrise
      ? (timesJune.sunset.getTime() - timesJune.sunrise.getTime()) / 60000
      : 720;

    const durDecMins = timesDec.sunset && timesDec.sunrise
      ? (timesDec.sunset.getTime() - timesDec.sunrise.getTime()) / 60000
      : 720;

    const maxMins = Math.max(durJuneMins, durDecMins);
    const minMins = Math.min(durJuneMins, durDecMins);
    const diffMins = Math.abs(maxMins - minMins);

    const isNearEquator = Math.abs(lat) < 5;

    return {
      longestDayFormatted: formatDurationMinutes(Math.max(60, Math.min(1440, maxMins))),
      shortestDayFormatted: formatDurationMinutes(Math.max(60, Math.min(1440, minMins))),
      earliestSunrise: summerTimes.sunrise && !isNaN(summerTimes.sunrise.getTime())
        ? DateTime.fromJSDate(summerTimes.sunrise).setZone(timezone).toFormat("h:mm a")
        : "5:30 AM",
      latestSunset: summerTimes.sunset && !isNaN(summerTimes.sunset.getTime())
        ? DateTime.fromJSDate(summerTimes.sunset).setZone(timezone).toFormat("h:mm a")
        : "8:30 PM",
      solsticeDiffFormatted: formatDurationMinutes(diffMins),
      isConstantDaylight: isNearEquator || diffMins < 45,
    };
  } catch {
    return {
      longestDayFormatted: "14h 30m",
      shortestDayFormatted: "9h 30m",
      earliestSunrise: "5:45 AM",
      latestSunset: "8:15 PM",
      solsticeDiffFormatted: "5h 00m",
      isConstantDaylight: false,
    };
  }
}
