import { DateTime } from 'luxon';
import { Place, formatPlaceWithZone } from '@/lib/places';
import { getSolarTimes } from '@/lib/astronomy';
import { calculateIntervalOverlap } from '@/lib/time';
import { getCountryPublicHolidays } from '@/lib/holidaysData';
import { computeAnnualDaylightRange } from '@/lib/annualSolstice';
import { getDstSummaryForCountry } from '@/lib/dst';

export interface MajorCityDiff {
  name: string;
  country: string;
  slug: string;
  timezone: string;
  currentTimeStr: string;
  diffMinutes: number;
  diffFormatted: string;
  isAhead: boolean;
  overlapOfficeHours: string;
}

export const MAJOR_HUBS = [
  { name: 'London', country: 'United Kingdom', slug: 'london', timezone: 'Europe/London' },
  { name: 'New York', country: 'United States', slug: 'new-york', timezone: 'America/New_York' },
  { name: 'Tokyo', country: 'Japan', slug: 'tokyo', timezone: 'Asia/Tokyo' },
  { name: 'Dubai', country: 'United Arab Emirates', slug: 'dubai', timezone: 'Asia/Dubai' },
  { name: 'Sydney', country: 'Australia', slug: 'sydney', timezone: 'Australia/Sydney' },
  { name: 'Paris', country: 'France', slug: 'paris', timezone: 'Europe/Paris' },
  { name: 'Singapore', country: 'Singapore', slug: 'singapore', timezone: 'Asia/Singapore' },
  { name: 'San Francisco', country: 'United States', slug: 'san-francisco', timezone: 'America/Los_Angeles' },
  { name: 'Berlin', country: 'Germany', slug: 'berlin', timezone: 'Europe/Berlin' },
  { name: 'Toronto', country: 'Canada', slug: 'toronto', timezone: 'America/Toronto' },
  { name: 'Hong Kong', country: 'China', slug: 'hong-kong', timezone: 'Asia/Hong_Kong' },
  { name: 'Amsterdam', country: 'Netherlands', slug: 'amsterdam', timezone: 'Europe/Amsterdam' },
];

export interface CityTimeReport {
  city: Place;
  displayName: string;
  countryWithZone: string;
  localTimeIso: string;
  formattedTime: string;
  formattedDate: string;
  weekday: string;
  utcOffsetStr: string;
  isInDst: boolean;
  dstZoneAbbr: string;
  sunrise: string;
  sunset: string;
  solarNoon: string;
  isDaytime: boolean;
  differencesFromMajor: MajorCityDiff[];
  relatedLinks: Array<{ label: string; href: string }>;
  articleSections: Array<{ heading: string; body: string }>;
  articleText: string;
  wordCount: number;
  isIndexable: boolean;
}

function getSeedHash(seed: string): number {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash << 5) - hash + seed.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
}

export function generateCityTimeReport(city: Place, now: DateTime = DateTime.now()): CityTimeReport {
  const localTime = now.setZone(city.timezone);
  const formattedTime = localTime.toFormat('hh:mm a');
  const formattedDate = localTime.toFormat('MMMM d, yyyy');
  const weekday = localTime.toFormat('cccc');
  const utcOffsetMinutes = localTime.offset;
  const offsetHours = Math.floor(Math.abs(utcOffsetMinutes) / 60);
  const offsetMins = Math.abs(utcOffsetMinutes) % 60;
  const sign = utcOffsetMinutes >= 0 ? '+' : '-';
  const utcOffsetStr = `UTC${sign}${offsetHours.toString().padStart(2, '0')}:${offsetMins.toString().padStart(2, '0')}`;

  const isInDst = localTime.isInDST;
  const dstZoneAbbr = localTime.offsetNameShort || localTime.zoneName || 'UTC';

  // Solar times & Annual daylight
  const solar = getSolarTimes(city.lat, city.lng, city.timezone, now.toJSDate());
  const annualDaylight = computeAnnualDaylightRange(city.lat, city.lng, city.timezone);
  const holidays = getCountryPublicHolidays(city.countryIso, city.countryName || city.name);
  const holidaySummary = holidays.slice(0, 3).map((h) => `${h.name} (${h.dateStr})`).join(", ");

  // Comparison with 6 major global cities (excluding the city itself; diff > 0 means hub is ahead of this city)
  const differencesFromMajor: MajorCityDiff[] = MAJOR_HUBS.filter((hub) => hub.slug !== city.slug).map((hub) => {
    const hubTime = now.setZone(hub.timezone);
    const diffMinutes = hubTime.offset - localTime.offset;
    const absDiff = Math.abs(diffMinutes);
    const h = Math.floor(absDiff / 60);
    const m = absDiff % 60;
    const diffFormatted =
      diffMinutes === 0
        ? 'Same time'
        : diffMinutes > 0
        ? `+${h}h ${m > 0 ? `${m}m ` : ''}ahead`
        : `-${h}h ${m > 0 ? `${m}m ` : ''}behind`;

    const overlap = calculateIntervalOverlap(city.timezone, hub.timezone, 9, 17, 9, 17, localTime);
    const overlapOfficeHours = overlap && overlap.overlapMinutes > 0
      ? `${overlap.fromStartFormatted} - ${overlap.fromEndFormatted} local (${(overlap.overlapMinutes / 60).toFixed(1)} hrs)`
      : 'No standard overlap';

    return {
      name: hub.name,
      country: hub.country,
      slug: hub.slug,
      timezone: hub.timezone,
      currentTimeStr: hubTime.toFormat('hh:mm a'),
      diffMinutes,
      diffFormatted,
      isAhead: diffMinutes > 0,
      overlapOfficeHours,
    };
  });

  // Related links
  const relatedLinks: Array<{ label: string; href: string }> = [];
  const candidateHubs = MAJOR_HUBS.filter((h) => h.timezone !== city.timezone);
  for (const hub of candidateHubs) {
    if (relatedLinks.length >= 6) break;
    relatedLinks.push({
      label: `${city.name} to ${hub.name} time difference`,
      href: `/time-difference/${city.slug}-to-${hub.slug}`,
    });
  }

  const countryWithZone = formatPlaceWithZone(city);
  const displayName = city.countryName ? `${city.name}, ${city.countryName}` : city.name;

  const v = getSeedHash(city.slug + '-city-rep');
  const v1 = v % 6;
  const v2 = Math.floor(v / 6) % 6;
  const v3 = Math.floor(v / 36) % 6;
  const v4 = Math.floor(v / 216) % 6;
  const v5 = Math.floor(v / 1296) % 6;

  // Dynamically select hubs for section 3 based on city seed
  const h1 = MAJOR_HUBS[v % 12];
  const h2 = MAJOR_HUBS[(v + 3) % 12];
  const h3 = MAJOR_HUBS[(v + 7) % 12];
  const h4 = MAJOR_HUBS[(v + 10) % 12];

  const diff1 = differencesFromMajor.find((d) => d.slug === h1.slug) || { name: h1.name, diffFormatted: 'Same time' };
  const diff2 = differencesFromMajor.find((d) => d.slug === h2.slug) || { name: h2.name, diffFormatted: 'Same time' };
  const diff3 = differencesFromMajor.find((d) => d.slug === h3.slug) || { name: h3.name, diffFormatted: 'Same time' };
  const diff4 = differencesFromMajor.find((d) => d.slug === h4.slug) || { name: h4.name, diffFormatted: 'Same time' };

  const distEquatorKm = Math.round(Math.abs(city.lat) * 111);
  const dstSummary = getDstSummaryForCountry(city.timezone, city.name, now);
  let dstSentence = `${city.name} does not observe Daylight Saving Time and remains on ${utcOffsetStr} (${dstZoneAbbr}) year-round.`;
  if (dstSummary.observesDst) {
    const springChange = dstSummary.nextChange?.type === 'forward' ? dstSummary.nextChange : dstSummary.lastChange?.type === 'forward' ? dstSummary.lastChange : null;
    const fallChange = dstSummary.nextChange?.type === 'backward' ? dstSummary.nextChange : dstSummary.lastChange?.type === 'backward' ? dstSummary.lastChange : null;
    if (springChange && fallChange) {
      dstSentence = `${city.name} observes Daylight Saving Time: clocks spring forward 1 hour on ${springChange.formattedDate} and fall back 1 hour on ${fallChange.formattedDate}.`;
    } else if (dstSummary.nextChange) {
      dstSentence = `${city.name} observes Daylight Saving Time, with its next clock transition on ${dstSummary.nextChange.formattedDate}.`;
    }
  }

  // Section 1: Wall Clock & Timezone Architecture (time-independent, fact-driven)
  const section1Body = `${displayName} uses the official IANA timezone "${city.timezone}", currently at ${utcOffsetStr} (${dstZoneAbbr}) relative to Coordinated Universal Time (UTC). Located at latitude ${city.lat.toFixed(2)}° and longitude ${city.lng.toFixed(2)}°, ${dstSentence}`;

  // Section 2: Photoperiod, Annual Solstice Extremes & Coordinates
  const section2Body = `At latitude ${city.lat.toFixed(2)}° and longitude ${city.lng.toFixed(2)}° (${distEquatorKm} km from the equator), ${city.name} has sunrise at ${solar.sunrise}, solar noon at ${solar.solarNoon}, and sunset at ${solar.sunset}. Across the year, daylight ranges from ${annualDaylight.shortestDayFormatted} at the winter solstice to ${annualDaylight.longestDayFormatted} at the summer solstice (a ${annualDaylight.solsticeDiffFormatted} swing), with peak summer sunrise near ${annualDaylight.earliestSunrise} and sunset near ${annualDaylight.latestSunset}.`;

  // Section 3: Business Hours and International Calling Overlap
  const section3Body = `Relative to ${city.name}, ${h1.name} is ${diff1.diffFormatted}, ${h2.name} is ${diff2.diffFormatted}, ${h3.name} is ${diff3.diffFormatted}, and ${h4.name} is ${diff4.diffFormatted}. Check the comparison table above for exact 9:00 AM – 5:00 PM local office overlap windows with each hub.`;

  // Section 4: Precision Timekeeping and Holidays
  const section4Body = `All offsets for ${city.name} are computed from the IANA Time Zone Database (${city.timezone}) at ${utcOffsetStr}. Local business and banking availability also depends on public holidays such as ${holidaySummary || 'national statutory holidays'}.`;

  // Section 5: Daylight & Travel Notes
  const section5Body = `Travelers arriving in ${city.name} can align outdoor light exposure with local sunrise (${solar.sunrise}) and sunset (${solar.sunset}) to adjust to the ${utcOffsetStr} schedule.`;

  const articleSections: Array<{ heading: string; body: string }> = [
    {
      heading: `Local Time and Timezone Identity in ${city.name}`,
      body: section1Body,
    },
    {
      heading: `Solar Cycle, Solstice Daylight Range & Coordinates`,
      body: section2Body,
    },
    {
      heading: `Business Hours and International Calling Overlap`,
      body: section3Body,
    },
    {
      heading: `Precision Timekeeping and Public Holidays`,
      body: section4Body,
    },
    {
      heading: `Circadian Health and Cross-Border Collaboration Tips`,
      body: section5Body,
    },
  ];

  const fullText = articleSections.map((s) => `${s.heading}. ${s.body}`).join(' ');
  const words = fullText.split(/\s+/).filter(Boolean);
  const wordCount = words.length;
  const isIndexable = wordCount >= 120;

  return {
    city,
    displayName,
    countryWithZone,
    localTimeIso: localTime.toISO() || '',
    formattedTime,
    formattedDate,
    weekday,
    utcOffsetStr,
    isInDst,
    dstZoneAbbr,
    sunrise: solar.sunrise,
    sunset: solar.sunset,
    solarNoon: solar.solarNoon,
    isDaytime: solar.isDaytime,
    differencesFromMajor: differencesFromMajor.slice(0, 6),
    relatedLinks: relatedLinks.slice(0, 6),
    articleSections,
    articleText: fullText,
    wordCount,
    isIndexable,
  };
}
