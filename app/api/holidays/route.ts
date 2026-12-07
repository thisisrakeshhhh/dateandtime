import { NextRequest, NextResponse } from "next/server";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";

interface NagerHoliday {
  date: string;
  localName: string;
  name: string;
  countryCode: string;
  global: boolean;
}

const COUNTRY_CODE_REGEX = /^[A-Z]{2}$/;
const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

export async function GET(request: NextRequest) {
  const clientIp = getClientIp(request);
  const rateCheck = checkRateLimit(`holidays:${clientIp}`, 60, 60000);
  if (!rateCheck.allowed) {
    return NextResponse.json(
      { success: false, error: "Too many requests. Please try again later." },
      { status: 429 }
    );
  }

  const { searchParams } = new URL(request.url);
  const countryCode = searchParams.get("countryCode")?.trim().toUpperCase();
  const dateParam = searchParams.get("date")?.trim(); // e.g. "2026-11-21"

  if (!countryCode || !COUNTRY_CODE_REGEX.test(countryCode)) {
    return NextResponse.json({ success: false, error: "Invalid or missing countryCode" }, { status: 400 });
  }

  if (dateParam && !DATE_REGEX.test(dateParam)) {
    return NextResponse.json({ success: false, error: "Invalid date format (expected YYYY-MM-DD)" }, { status: 400 });
  }

  const todayStr = dateParam || new Date().toISOString().slice(0, 10);
  const year = todayStr.slice(0, 4);

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 3500);

    const res = await fetch(`https://date.nager.at/api/v3/PublicHolidays/${year}/${countryCode}`, {
      signal: controller.signal,
      next: { revalidate: 86400 }, // Cache 24 hours
      headers: {
        "User-Agent": "Dayline-App/1.0",
      },
    });

    clearTimeout(timeout);

    if (!res.ok) {
      return NextResponse.json({
        success: true,
        isHoliday: false,
        holidayName: null,
      });
    }

    const text = await res.text();
    if (!text || text.trim().length === 0) {
      return NextResponse.json({
        success: true,
        isHoliday: false,
        holidayName: null,
      });
    }

    const holidays: NagerHoliday[] = JSON.parse(text);
    const todayHoliday = holidays.find((h) => h.date === todayStr);

    return NextResponse.json(
      {
        success: true,
        isHoliday: !!todayHoliday,
        holidayName: todayHoliday ? todayHoliday.name : null,
      },
      {
        headers: {
          "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=3600",
        },
      }
    );
  } catch {
    // If upstream API is down or times out, fail gracefully
    return NextResponse.json(
      {
        success: true,
        isHoliday: false,
        holidayName: null,
      },
      { status: 200 }
    );
  }
}
