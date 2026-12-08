import { Place } from "./places";
import { TimeDifferenceResult, BestTimeToCallResult } from "./time";
import { DistanceResult } from "./distance";
import { analyzePairSeasonalDst } from "./dstPair";
import { DateTime } from "luxon";
import type { Metadata } from "next";
import { siteConfig } from "./config";

export interface FaqItem {
  question: string;
  answer: string;
}

export interface BreadcrumbItem {
  name: string;
  url: string;
}

/**
 * Calculates a mathematically consistent 12:00 PM reference translation:
 * "When it is 12:00 PM in New York, it is 5:00 PM in London."
 */
export function getConsistentExampleSentence(placeA: Place, placeB: Place, diff: TimeDifferenceResult): {
  timeAStr: string;
  timeBStr: string;
  sentence: string;
} {
  const shortA = placeA.name;
  const shortB = placeB.name;
  const timeAStr = "12:00 PM";

  if (diff.isSameTime) {
    return {
      timeAStr,
      timeBStr: "12:00 PM",
      sentence: `When it is 12:00 PM in ${shortA}, it is also 12:00 PM in ${shortB}. Both locations share the exact same local clock time.`,
    };
  }

  // Base 12:00 PM on a standard non-DST reference date
  const baseA = DateTime.fromObject({ year: 2026, month: 1, day: 15, hour: 12, minute: 0 }, { zone: placeA.timezone });
  // Offset of B minus offset of A on reference date
  const offsetA = baseA.offset;
  const offsetB = DateTime.fromObject({ year: 2026, month: 1, day: 15, hour: 12, minute: 0 }, { zone: placeB.timezone }).offset;
  const diffMins = offsetB - offsetA;

  const baseB = baseA.plus({ minutes: diffMins });
  const timeBStr = baseB.toFormat("h:mm a");

  const diffAbs = Math.abs(diffMins);
  const h = Math.floor(diffAbs / 60);
  const m = diffAbs % 60;
  const durStr = `${h} hour${h !== 1 ? "s" : ""}${m > 0 ? ` and ${m} minutes` : ""}`;

  let sentence = "";
  if (diffMins > 0) {
    sentence = `When it is 12:00 PM in ${shortA}, it is ${timeBStr} in ${shortB} (${shortB} is ${durStr} ahead).`;
  } else {
    sentence = `When it is 12:00 PM in ${shortA}, it is ${timeBStr} in ${shortB} (${shortB} is ${durStr} behind).`;
  }

  return { timeAStr, timeBStr, sentence };
}

/**
 * Generates dynamic, data-driven SEO articles (at least 300 words) tailored to the pair
 * using short names exclusively ("New York", "London").
 */
function getSeedHash(seed: string): number {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash << 5) - hash + seed.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
}

export function generatePairArticle(
  placeA: Place,
  placeB: Place,
  diff: TimeDifferenceResult,
  bestTime: BestTimeToCallResult,
  dist: DistanceResult
): {
  h1: string;
  metaTitle: string;
  metaDescription: string;
  paragraphs: string[];
  wordCount: number;
} {
  const shortA = placeA.name;
  const shortB = placeB.name;

  const example = getConsistentExampleSentence(placeA, placeB, diff);
  const seasonal = analyzePairSeasonalDst(placeA, placeB);

  const metaTitle = `${shortA} to ${shortB} Time Difference | Best Time to Call`;
  const metaDescription = `Time difference between ${shortA} and ${shortB}. ${example.sentence} View calling hours, flight distance (${dist.formattedKm}), and daylight saving schedule.`;
  const h1 = `${shortA} to ${shortB} Time Difference & World Clock`;

  const v = getSeedHash(`${placeA.slug}-${placeB.slug}`);

  // Paragraph 1: Core Time Difference and Consistent Example Sentence
  let p1 = "";
  if (diff.isSameTime) {
    if (v % 2 === 0) {
      p1 = `${shortA} and ${shortB} currently operate within the exact same time zone, meaning local clocks display identical hours and minutes throughout the day. ${example.sentence} Because neither city has a time lead or deficit over the other, cross-border teams and travelers enjoy frictionless communication without adjusting for time deltas.`;
    } else {
      p1 = `Both ${shortA} and ${shortB} share identical local clock readings at all times. ${example.sentence} Without any time zone difference between the two destinations, synchronous phone calls, client deliverables, and distributed team check-ins occur seamlessly without timezone conversions.`;
    }
  } else if (diff.isToAhead) {
    const h = diff.hoursPart;
    const m = diff.minutesPart;
    const dur = `${h > 0 ? `${h} hour${h > 1 ? "s" : ""}` : ""}${m > 0 ? ` and ${m} minutes` : ""}`.trim();
    if (v % 3 === 0) {
      p1 = `${shortB} is ${dur} ahead of ${shortA}. ${example.sentence} Because ${shortB} lies further east in longitude, daylight, working shifts, and market openings take place earlier in the day compared to ${shortA}. Anyone coordinating bilateral activities should keep this directional offset in mind when scheduling deadlines.`;
    } else if (v % 3 === 1) {
      p1 = `Clocks in ${shortB} are positioned ${dur} ahead of ${shortA}. ${example.sentence} As the sun rises earlier across ${shortB}, standard morning office hours and trading sessions are already well underway while ${shortA} is just beginning its working day. Being mindful of this forward gap prevents late-day communication bottlenecks.`;
    } else {
      p1 = `Local time in ${shortB} runs ${dur} ahead of ${shortA}. ${example.sentence} Since ${shortB} sits eastward, business hours start and end earlier than in ${shortA}.`;
    }
  } else {
    const h = diff.hoursPart;
    const m = diff.minutesPart;
    const dur = `${h > 0 ? `${h} hour${h > 1 ? "s" : ""}` : ""}${m > 0 ? ` and ${m} minutes` : ""}`.trim();
    if (v % 3 === 0) {
      p1 = `${shortA} is ${dur} ahead of ${shortB} (making ${shortB} ${dur} behind ${shortA}). ${example.sentence} When individuals in ${shortA} reach the midpoint of their business day at 12:00 PM, colleagues or family members in ${shortB} are experiencing the earlier morning hour of ${example.timeBStr}.`;
    } else if (v % 3 === 1) {
      p1 = `From the perspective of ${shortA}, ${shortB} sits ${dur} behind. ${example.sentence} While professionals in ${shortA} are actively progressing through mid-day projects, counterparts in ${shortB} are just beginning their morning routines at ${example.timeBStr}. Keeping this trailing difference in mind helps avoid premature early calls.`;
    } else {
      p1 = `There is a ${dur} offset between the two locations, with ${shortB} trailing ${shortA}. ${example.sentence} As midday arrives in ${shortA}, clocks in ${shortB} read ${example.timeBStr}. Aligning shared workflows with this offset ensures both parties connect at mutually agreeable times.`;
    }
  }

  // Paragraph 2: Pair-Specific Daylight Saving Time Interaction Computed From IANA Data
  const p2 = seasonal.summaryText;

  // Paragraph 3: Distance, Great-Circle Geodesic Flight Route & Compass Bearing
  let p3 = "";
  const v3 = (v + 3) % 5;
  if (v3 === 0) {
    p3 = `Separated by a straight-line great-circle distance of approximately ${dist.formattedKm} (${dist.formattedMiles}), traveling between ${shortA} (${placeA.lat.toFixed(2)}°, ${placeA.lng.toFixed(2)}°) and ${shortB} (${placeB.lat.toFixed(2)}°, ${placeB.lng.toFixed(2)}°) requires an estimated non-stop flight duration of roughly ${dist.estimatedFlightHours} hours at commercial cruising speeds. The initial flight bearing leaving ${shortA} directly toward ${shortB} is ${dist.initialBearingDegrees}° (${dist.compassDirection}). Across this distance, crossing multiple longitude lines induces circadian fatigue, so scheduling rest breaks and planning meetings around local sleep cycles helps optimize personal alertness.`;
  } else if (v3 === 1) {
    p3 = `The straight-line geodesic distance between ${shortA} and ${shortB} spans approximately ${dist.formattedKm} (${dist.formattedMiles}), translating to roughly ${dist.estimatedFlightHours} hours of commercial air travel under typical cruising conditions. Navigating directly toward ${shortB} sets an initial compass bearing of ${dist.initialBearingDegrees}° (${dist.compassDirection}) from coordinates (${placeA.lat.toFixed(2)}°, ${placeA.lng.toFixed(2)}°) to (${placeB.lat.toFixed(2)}°, ${placeB.lng.toFixed(2)}°). Long-haul transitions across multiple meridians can disrupt internal body clocks, making strategic daylight exposure and hydration vital for travelers and remote teams alike.`;
  } else if (v3 === 2) {
    p3 = `Measuring across the globe, ${shortA} and ${shortB} are separated by an air distance of approximately ${dist.formattedKm} (${dist.formattedMiles}), which corresponds to an estimated flight time of ${dist.estimatedFlightHours} hours. Heading from ${shortA} towards ${shortB} begins with an initial compass heading of ${dist.initialBearingDegrees}° (${dist.compassDirection}), connecting coordinates ${placeA.lat.toFixed(2)}° lat to ${placeB.lat.toFixed(2)}° lat. When coordinating across this expanse, keeping travel fatigue and diurnal rhythms in mind ensures productive bilateral collaboration.`;
  } else if (v3 === 3) {
    p3 = `Direct great-circle flight navigation between ${shortA} and ${shortB} covers roughly ${dist.formattedKm} (${dist.formattedMiles}), taking approximately ${dist.estimatedFlightHours} flight hours under standard airway routing. Departing from ${shortA} on a compass heading of ${dist.initialBearingDegrees}° (${dist.compassDirection}) aligns aircraft directly with ${shortB}. Cross-meridian journeys spanning this range alter diurnal rhythms, making proactive rest planning helpful for international visitors.`;
  } else {
    p3 = `Geodesic distance calculations place ${shortA} and ${shortB} roughly ${dist.formattedKm} apart (${dist.formattedMiles}), requiring approximately ${dist.estimatedFlightHours} hours of non-stop air transit. An initial compass departure angle of ${dist.initialBearingDegrees}° (${dist.compassDirection}) steers travelers between respective coordinates (${placeA.lat.toFixed(2)}° to ${placeB.lat.toFixed(2)}°). Adapting to local daylight Upon arrival supports healthy circadian synchronization.`;
  }

  // Paragraph 4: Best Time to Call & Practical Meeting Collaboration Scenarios
  let p4 = "";
  const v4 = (v + 7) % 3;
  if (bestTime.hasOverlap) {
    if (v4 === 0) {
      p4 = `For productive telephone calls, virtual interviews, or remote standups, the optimal awake calling window (9:00 AM to 9:00 PM in both cities) spans between ${bestTime.recommendedWindowFrom} in ${shortA}, which matches ${bestTime.recommendedWindowTo} in ${shortB}. For enterprise teams seeking synchronous office hours (9:00 AM to 5:00 PM), there ${bestTime.hasOfficeOverlap ? `is ${bestTime.officeFormattedDuration} of direct business overlap (${bestTime.officeWindowFrom} in ${shortA})` : `is limited direct business overlap, recommending early morning or late afternoon sync slots`}.`;
    } else if (v4 === 1) {
      p4 = `When planning bilateral telephone calls or videoconferences, the recommended mutual waking window spans from ${bestTime.recommendedWindowFrom} local time in ${shortA}, aligning with ${bestTime.recommendedWindowTo} in ${shortB}. For corporate collaboration during formal working hours (09:00 to 17:00), ${bestTime.hasOfficeOverlap ? `professionals have access to an overlap slot of ${bestTime.officeFormattedDuration} starting around ${bestTime.officeWindowFrom} in ${shortA}` : `overlapping office slots are limited, making structured written updates and flexible early-shift calls advantageous`}.`;
    } else {
      p4 = `To schedule real-time meetings without interrupting nighttime rest, the primary shared window occurs between ${bestTime.recommendedWindowFrom} in ${shortA} and ${bestTime.recommendedWindowTo} in ${shortB}. In terms of commercial workday alignment, ${bestTime.hasOfficeOverlap ? `colleagues share a productive window of ${bestTime.officeFormattedDuration} (${bestTime.officeWindowFrom} in ${shortA})` : `cross-border teams typically arrange standup sessions at the boundary of their respective office shifts`}.`;
    }
  } else {
    if (v4 === 0) {
      p4 = `Because of the wide geographical separation between ${shortA} and ${shortB}, standard 9:00 AM to 9:00 PM awake hours do not directly intersect. To conduct real-time calls without disrupting sleep, one side usually connects during their early morning (around 7:30 AM to 8:30 AM) while the other connects during late evening (around 9:30 PM to 10:30 PM). For ongoing business relationships, asynchronous collaboration and shared project dashboards provide the most practical communication solution.`;
    } else if (v4 === 1) {
      p4 = `Given the substantial longitudinal distance separating ${shortA} and ${shortB}, ordinary daytime schedules offer no concurrent waking overlap. Connecting for live voice calls generally requires one participant to dial in during dawn hours while the counterpart logs on late in the evening. Organizations managing persistent partnerships across this route frequently adopt asynchronous task management to sustain steady delivery.`;
    } else {
      p4 = `Due to opposing day-and-night cycles between ${shortA} and ${shortB}, civil waking hours rarely coincide. Scheduling live telephone conversations demands deliberate compromise, such as early-morning check-ins for ${shortA} and late-night sessions for ${shortB}. Utilizing shared sprint boards and detailed project handoffs mitigates timezone friction significantly.`;
    }
  }

  // Paragraph 5: Concise Overlap Summary (fact-driven, no generic async filler)
  let p5 = "";
  if (diff.isSameTime || Math.abs(diff.diffMinutes) <= 120) {
    p5 = `With only a ${Math.abs(diff.diffMinutes)} minute offset between ${shortA} and ${shortB}, standard 9:00 AM to 5:00 PM workdays align almost completely.`;
  } else if (bestTime.hasOfficeOverlap) {
    p5 = `${shortA} and ${shortB} share ${bestTime.officeFormattedDuration} of overlapping 9:00 AM to 5:00 PM business hours (${bestTime.officeWindowFrom} in ${shortA}).`;
  } else {
    p5 = `With a ${Math.abs(diff.diffMinutes) / 60} hour separation between ${shortA} and ${shortB}, standard 9:00 AM to 5:00 PM office hours do not overlap directly.`;
  }

  // Paragraph 6: Precision Timekeeping Standards & IANA Zone Identifiers
  let p6 = "";
  const v6 = (v + 17) % 5;
  const pairSuffix = ` Additionally, comparing ${shortA} with ${shortB} using synchronized UTC offsets eliminates scheduling confusion for distributed team standups, international flight arrivals, and commercial financial settlement cycles.`;
  if (v6 === 0) {
    p6 = `Calculations for the ${shortA} to ${shortB} corridor are derived from the official IANA Time Zone Database (using identifiers ${placeA.timezone} and ${placeB.timezone}). This dynamic timekeeping engine accounts for municipal boundary definitions, national legislative changes, and seasonal daylight shifts, delivering minute-by-minute accuracy across historical, current, and future dates.${pairSuffix}`;
  } else if (v6 === 1) {
    p6 = `All delta metrics and scheduling recommendations between ${shortA} and ${shortB} are powered by the authoritative IANA Olson database (zones ${placeA.timezone} and ${placeB.timezone}). By evaluating statutory changes and local daylight adjustments automatically, Dayline ensures enterprise-grade precision for global operations.${pairSuffix}`;
  } else if (v6 === 2) {
    p6 = `Time computations for ${shortA} and ${shortB} reference the global IANA time repository (${placeA.timezone} and ${placeB.timezone}). This dynamic calculation framework prevents scheduling oversights by accounting for leap intervals, municipal boundaries, and governmental daylight rules in real time.${pairSuffix}`;
  } else if (v6 === 3) {
    p6 = `Operating from the canonical IANA database entries for ${placeA.timezone} and ${placeB.timezone}, Dayline maintains real-time offset accuracy between ${shortA} and ${shortB}. Cross-referencing official civil timekeeping rules ensures that international itineraries, conference invites, and enterprise workflows proceed without temporal ambiguity.${pairSuffix}`;
  } else {
    p6 = `Official IANA timezone data for ${shortA} (${placeA.timezone}) and ${shortB} (${placeB.timezone}) underpins every calculation on this page. By automatically factoring in statutory daylight mandates and municipal boundary alignments, Dayline guarantees reliable scheduling for international travelers and remote teams.${pairSuffix}`;
  }

  const paragraphs = [p1, p2, p3, p4, p5, p6];
  const fullText = paragraphs.join(" ");
  const wordCount = fullText.split(/\s+/).filter(Boolean).length;

  return {
    h1,
    metaTitle,
    metaDescription,
    paragraphs,
    wordCount,
  };
}

/**
 * Generates tailored FAQs for the pair with short names and complete answers
 */
export function generatePairFaqs(
  placeA: Place,
  placeB: Place,
  diff: TimeDifferenceResult,
  bestTime: BestTimeToCallResult,
  dist: DistanceResult
): FaqItem[] {
  const shortA = placeA.name;
  const shortB = placeB.name;
  const example = getConsistentExampleSentence(placeA, placeB, diff);
  const seasonal = analyzePairSeasonalDst(placeA, placeB);

  return [
    {
      question: `What is the time difference between ${shortA} and ${shortB}?`,
      answer: example.sentence,
    },
    {
      question: `What is the best time to call someone in ${shortB} from ${shortA}?`,
      answer: bestTime.hasOverlap
        ? `The best time to call ${shortB} from ${shortA} is between ${bestTime.recommendedWindowFrom} in ${shortA}, which corresponds to ${bestTime.recommendedWindowTo} in ${shortB}. Both parties will be awake and within convenient daytime hours.`
        : `Because of the wide time separation, there is no direct 9 AM – 9 PM overlap. The best compromise is calling early morning in ${shortA} (around 8:00 AM) or late evening (around 9:00 PM) when ${shortB} is in normal awake hours.`,
    },
    {
      question: `Does the time difference between ${shortA} and ${shortB} change throughout the year?`,
      answer: seasonal.isConstantYearRound
        ? `No, the time difference between ${shortA} and ${shortB} remains constant at ${seasonal.minDiffFormatted} every single day of the year because neither location observes seasonal clock shifts.`
        : `Yes, the time difference changes seasonally between ${seasonal.minDiffFormatted} and ${seasonal.maxDiffFormatted} due to Daylight Saving Time adjustments in ${seasonal.whichChangesFirst || 'one or both locations'}.`,
    },
    {
      question: `How far is ${shortA} from ${shortB} and how long is the flight?`,
      answer: `The great-circle air distance between ${shortA} and ${shortB} is approximately ${dist.formattedKm} (${dist.formattedMiles}). An estimated non-stop flight takes roughly ${dist.estimatedFlightHours} hours.`,
    },
  ];
}

export function generateFaqSchema(faqs: FaqItem[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: f.answer,
      },
    })),
  };
}

export function generateBreadcrumbSchema(items: BreadcrumbItem[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

export interface PageMetadataOptions {
  title: string;
  description: string;
  canonical: string;
  robots?: Metadata['robots'];
}

/**
 * Builds consistent SEO, canonical, and Open Graph metadata for pages.
 * Ensures og:url matches canonical, og:title matches page title, and
 * prevents brand duplication (e.g. avoids "| Dayline | Dayline").
 */
export function buildPageMetadata({
  title,
  description,
  canonical,
  robots,
}: PageMetadataOptions): Metadata {
  const brand = siteConfig.name;
  const alreadyHasBrand = title.toLowerCase().includes(brand.toLowerCase());
  const cleanBaseTitle = title.replace(new RegExp(`\\s*\\|\\s*${brand}$`, 'i'), '').trim();
  const fullTitle = alreadyHasBrand ? title : `${cleanBaseTitle} | ${brand}`;

  return {
    title: {
      absolute: fullTitle,
    },
    description,
    alternates: {
      canonical,
    },
    openGraph: {
      title: fullTitle,
      description,
      url: canonical,
      siteName: brand,
      locale: 'en_US',
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title: fullTitle,
      description,
    },
    ...(robots ? { robots } : {}),
  };
}
