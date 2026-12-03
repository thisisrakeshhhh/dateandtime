export interface GuideSection {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
}

export interface GuideFaq {
  question: string;
  answer: string;
}

export interface GuideRelatedLink {
  label: string;
  href: string;
  description: string;
}

export interface GuideArticle {
  slug: string;
  title: string;
  metaTitle: string;
  description: string;
  category: string;
  readTime: string;
  updatedAt: string;
  intro: string;
  keyTakeaways: string[];
  sections: GuideSection[];
  faqs: GuideFaq[];
  relatedLinks: GuideRelatedLink[];
}

export const EDUCATIONAL_GUIDES: GuideArticle[] = [
  {
    slug: "what-is-utc",
    title: "What Is UTC? Coordinated Universal Time Explained",
    metaTitle: "What Is UTC? Coordinated Universal Time Explained | Dayline",
    description:
      "Learn what Coordinated Universal Time (UTC) is, how atomic clocks and leap seconds keep it accurate, and why every modern time zone is defined as an offset from UTC.",
    category: "Time Standards",
    readTime: "5 min read",
    updatedAt: "2026-12-01",
    intro:
      "Coordinated Universal Time (UTC) is the primary time standard used to regulate clocks, aviation, finance, and internet infrastructure worldwide. Unlike local time zones, UTC never observes Daylight Saving Time and never shifts seasonally.",
    keyTakeaways: [
      "UTC is maintained by a weighted average of over 400 atomic clocks around the world (International Atomic Time, TAI).",
      "Every civil time zone on Earth—from New York (UTC-05:00) to India (UTC+05:30)—is defined as an offset from UTC.",
      "UTC is kept within 0.9 seconds of Earth's rotational time (UT1) using occasional leap seconds.",
    ],
    sections: [
      {
        heading: "How UTC Is Kept Accurate",
        paragraphs: [
          "Before atomic timekeeping, the world relied on astronomical observations of the Sun crossing the Prime Meridian in Greenwich, England. However, Earth's rotation slows and wobbles slightly due to tidal friction, ocean currents, and atmospheric changes.",
          "Today, the International Bureau of Weights and Measures (BIPM) computes UTC from International Atomic Time (TAI), which counts transitions of cesium-133 atoms. Because atomic seconds are perfectly uniform while Earth's rotation fluctuates, leap seconds have historically been added to keep UTC aligned with solar time.",
        ],
      },
      {
        heading: "Why Software and Remote Teams Use UTC Internally",
        paragraphs: [
          "When coordinating across multiple regions, storing timestamps in local time causes ambiguity during Daylight Saving Time fall-back transitions (where 1:30 AM occurs twice). Systems that store UTC internally and convert to IANA zones such as America/New_York or Asia/Kolkata at display time avoid off-by-one-hour scheduling bugs.",
        ],
        bullets: [
          "UTC+00:00 — London (winter), Lisbon (winter), Reykjavik (year-round)",
          "UTC-05:00 / UTC-04:00 — US Eastern Time (EST / EDT)",
          "UTC+05:30 — India Standard Time (IST, no DST)",
          "UTC+09:00 — Japan Standard Time (JST, no DST)",
        ],
      },
    ],
    faqs: [
      {
        question: "Does UTC ever change for Daylight Saving Time?",
        answer:
          "No. UTC remains constant year-round. Regions such as the UK or US East Coast change their offset relative to UTC when they enter or exit Daylight Saving Time.",
      },
      {
        question: "Why is the abbreviation UTC instead of CUT?",
        answer:
          "UTC was chosen as a compromise between the English abbreviation CUT (Coordinated Universal Time) and the French abbreviation TUC (Temps Universel Coordonné).",
      },
    ],
    relatedLinks: [
      {
        label: "UTC to IST Converter",
        href: "/converter/utc-to-ist",
        description: "Convert Coordinated Universal Time to India Standard Time (+05:30).",
      },
      {
        label: "GMT vs UTC Guide",
        href: "/guides/gmt-vs-utc",
        description: "Understand the difference between Greenwich Mean Time and UTC.",
      },
      {
        label: "Time Zone Converter Directory",
        href: "/converter",
        description: "Browse 62 instant abbreviation converters.",
      },
    ],
  },
  {
    slug: "gmt-vs-utc",
    title: "GMT vs UTC: What Is the Difference?",
    metaTitle: "GMT vs UTC: Key Differences & When Each Is Used | Dayline",
    description:
      "Compare Greenwich Mean Time (GMT) and Coordinated Universal Time (UTC). Learn why UTC is an atomic standard while GMT is a time zone used in the UK and West Africa.",
    category: "Time Standards",
    readTime: "4 min read",
    updatedAt: "2026-12-01",
    intro:
      "In everyday scheduling, GMT and UTC often show the exact same clock time, which leads many people to treat them as identical. Technically, however, UTC is an atomic time standard, whereas GMT is a civil time zone anchored to solar observations at Greenwich.",
    keyTakeaways: [
      "UTC is an international atomic time standard with zero seasonal shift.",
      "GMT (Greenwich Mean Time) is a time zone (UTC+00:00) used by the UK in winter and by countries like Iceland and Ghana year-round.",
      "London switches from GMT (UTC+00:00) to British Summer Time (BST, UTC+01:00) in late March.",
    ],
    sections: [
      {
        heading: "Technical Distinction: Atomic Standard vs Time Zone",
        paragraphs: [
          "Coordinated Universal Time (UTC) is the global reference clock against which all other zones are measured. You never 'observe' UTC as a regional law; rather, countries define their legal time as UTC plus or minus an offset.",
          "Greenwich Mean Time (GMT), originally established at the Royal Observatory in Greenwich, London, now serves as the winter civil time zone for the United Kingdom and Ireland, and the year-round time zone for several West African nations.",
        ],
      },
      {
        heading: "The Summer Trap: London Is Not Always on GMT",
        paragraphs: [
          "A common mistake in international meeting invites is assuming 'London time = UTC' all year. From the last Sunday of March to the last Sunday of October, London uses British Summer Time (BST, UTC+01:00). During those seven months, London is 1 hour ahead of both GMT and UTC.",
        ],
        bullets: [
          "Winter (Nov – Mar): London = GMT = UTC+00:00 (5h 30m behind India)",
          "Summer (Apr – Oct): London = BST = UTC+01:00 (4h 30m behind India)",
        ],
      },
    ],
    faqs: [
      {
        question: "Is GMT ever different from UTC by seconds?",
        answer:
          "Historically GMT was based on Earth's rotation (UT1), which can differ from UTC by up to 0.9 seconds. In civil usage, GMT is defined as UTC+00:00.",
      },
      {
        question: "Should I schedule global meetings in GMT or UTC?",
        answer:
          "Use UTC for technical logs, aviation, and year-round anchors, because UTC never shifts for summer time. Always specify BST when scheduling London summer meetings.",
      },
    ],
    relatedLinks: [
      {
        label: "GMT to UTC Converter",
        href: "/converter/gmt-to-utc",
        description: "Verify GMT and UTC side by side.",
      },
      {
        label: "India to UK Time Difference",
        href: "/time-difference/india-to-united-kingdom",
        description: "Live IST vs GMT/BST overlap and calling hours.",
      },
      {
        label: "What Is UTC?",
        href: "/guides/what-is-utc",
        description: "Deep dive into atomic clocks and leap seconds.",
      },
    ],
  },
  {
    slug: "why-some-countries-use-30-minute-offsets",
    title: "Why Do Some Countries Use 30-Minute and 45-Minute Time Zones?",
    metaTitle: "Why Some Countries Use 30 & 45-Minute Time Offsets | Dayline",
    description:
      "Discover why India (UTC+05:30), Nepal (UTC+05:45), Iran, Newfoundland, and South Australia use fractional half-hour and quarter-hour UTC offsets.",
    category: "Geography & Offsets",
    readTime: "6 min read",
    updatedAt: "2026-12-01",
    intro:
      "Most countries divide the globe into 24 whole-hour time zones spaced 15 degrees of longitude apart. Yet over 1.5 billion people live in regions that use 30-minute or 45-minute offsets from UTC to better match solar noon with local geography.",
    keyTakeaways: [
      "Earth rotates 15° per hour, or 7.5° every 30 minutes—making half-hour offsets a natural fit for countries centered between two whole-hour meridians.",
      "India uses UTC+05:30 (82.5°E) as a single unified timezone spanning roughly 2,900 km from Gujarat to Arunachal Pradesh.",
      "Nepal uses UTC+05:45 (86.25°E), putting Kathmandu closer to true solar noon and distinguishing its standard time from India by 15 minutes.",
    ],
    sections: [
      {
        heading: "The Geography Behind Fractional Offsets",
        paragraphs: [
          "Because 360 degrees of longitude divided by 24 hours equals 15 degrees per hour, a meridian halfway between two whole-hour zones sits at 7.5 degrees. Regions centered near a .5° meridian often adopt a 30-minute offset so sunrise and sunset stay balanced around the workday.",
          "India is the largest example: its 82.5°E reference meridian near Mirzapur is exactly 5 hours and 30 minutes ahead of Greenwich, allowing the entire country to share one clock.",
        ],
      },
      {
        heading: "Major 30-Minute and 45-Minute Regions Around the World",
        paragraphs: [
          "Fractional offsets are critical to handle accurately in scheduling software—rounding them to the nearest hour creates 30- or 45-minute errors in meeting invites.",
        ],
        bullets: [
          "India (IST): UTC+05:30 year-round",
          "Sri Lanka (SLST): UTC+05:30 year-round",
          "Nepal (NPT): UTC+05:45 year-round (quarter-hour offset)",
          "Myanmar (MMT): UTC+06:30 year-round",
          "South Australia / Adelaide (ACST/ACDT): UTC+09:30 / UTC+10:30",
          "Newfoundland, Canada (NST/NDT): UTC-03:30 / UTC-02:30",
          "Chatham Islands, New Zealand (CHAST/CHADT): UTC+12:45 / UTC+13:45",
        ],
      },
    ],
    faqs: [
      {
        question: "Why is Nepal 15 minutes ahead of India?",
        answer:
          "Nepal adopted UTC+05:45 in 1986 based on the meridian passing near Mount Gaurishankar (86°15'E), placing Kathmandu closer to local solar noon while keeping a distinct national standard time.",
      },
      {
        question: "Do any 30-minute time zones also observe Daylight Saving Time?",
        answer:
          "Yes. South Australia (Adelaide) shifts from UTC+09:30 to UTC+10:30, and Newfoundland shifts from UTC-03:30 to UTC-02:30.",
      },
    ],
    relatedLinks: [
      {
        label: "EST to IST Converter",
        href: "/converter/est-to-ist",
        description: "Convert US Eastern Time to India's +05:30 offset.",
      },
      {
        label: "India to Nepal Time Difference",
        href: "/time-difference/india-to-nepal",
        description: "See the exact 15-minute offset between IST and NPT.",
      },
      {
        label: "US Shift Timings in IST",
        href: "/us-shift-timings-in-ist",
        description: "Convert US office hours into India's +05:30 schedule.",
      },
    ],
  },
  {
    slug: "what-is-daylight-saving-time",
    title: "What Is Daylight Saving Time (DST) and How Does It Shift Global Meetings?",
    metaTitle: "What Is Daylight Saving Time (DST)? Dates & Meeting Impact | Dayline",
    description:
      "Understand how Daylight Saving Time works, why the US and Europe switch on different dates, and how DST changes meeting times with India, Japan, and Australia.",
    category: "Daylight Saving",
    readTime: "5 min read",
    updatedAt: "2026-12-01",
    intro:
      "Daylight Saving Time (DST) is the practice of advancing clocks by one hour during warmer months so evening daylight lasts longer. Because fewer than half of the world's countries observe DST—and those that do switch on different dates—international meeting gaps shift several times a year.",
    keyTakeaways: [
      "The US and Canada spring forward on the second Sunday of March and fall back on the first Sunday of November.",
      "Most of Europe (including the UK) switches on the last Sunday of March and the last Sunday of October—creating a 2–3 week mismatch window with North America.",
      "Countries near the equator and most of Asia (India, China, Japan, UAE, Singapore) do not observe DST.",
    ],
    sections: [
      {
        heading: "Why Global Meeting Times Shift Twice (or Four Times) a Year",
        paragraphs: [
          "When New York enters EDT (UTC-04:00) in March while India stays on IST (UTC+05:30), the time difference shrinks from 10 hours 30 minutes to 9 hours 30 minutes. A recurring 9:00 AM New York standup moves from 7:30 PM IST to 6:30 PM IST.",
          "Between the US transition in early March and the European transition in late March, New York and London are temporarily 4 hours apart instead of their usual 5 hours.",
        ],
      },
      {
        heading: "Southern Hemisphere Reversal",
        paragraphs: [
          "Regions in the Southern Hemisphere such as Sydney, Melbourne, and Auckland have summer from October to April. As a result, they spring forward when North America and Europe are about to fall back.",
        ],
      },
    ],
    faqs: [
      {
        question: "Does India observe Daylight Saving Time?",
        answer:
          "No. India remains on India Standard Time (IST, UTC+05:30) all year. Any seasonal shift in your meeting time with India comes from the other country's DST change.",
      },
      {
        question: "How can remote teams avoid DST scheduling confusion?",
        answer:
          "Anchor recurring meetings to the host city's IANA time zone (e.g., America/New_York) rather than a fixed UTC offset, and check upcoming DST transition alerts two weeks ahead.",
      },
    ],
    relatedLinks: [
      {
        label: "US Daylight Saving Time Tracker",
        href: "/daylight-saving-time/united-states",
        description: "Check exact US spring-forward and fall-back dates.",
      },
      {
        label: "UK Daylight Saving Time Tracker",
        href: "/daylight-saving-time/united-kingdom",
        description: "View GMT to BST transition dates for London.",
      },
      {
        label: "Shareable Event Planner",
        href: "/event",
        description: "Create a DST-aware meeting link for global guests.",
      },
    ],
  },
  {
    slug: "how-does-the-international-date-line-work",
    title: "How Does the International Date Line Work?",
    metaTitle: "How the International Date Line Works: Crossing Today & Tomorrow | Dayline",
    description:
      "Learn where the International Date Line runs in the Pacific Ocean, why crossing it changes the calendar date by 24 hours, and why it zigzags around island nations.",
    category: "Geography & Offsets",
    readTime: "4 min read",
    updatedAt: "2026-12-01",
    intro:
      "The International Date Line (IDL) is an imaginary boundary running roughly along the 180° meridian in the Pacific Ocean where each new calendar day officially begins. Crossing it marks the instant transition between yesterday and tomorrow.",
    keyTakeaways: [
      "Travelers crossing the IDL from east to west (e.g., Los Angeles to Tokyo or Sydney) skip forward one calendar day.",
      "Travelers crossing from west to east (e.g., Tokyo to San Francisco) repeat a calendar day—sometimes landing 'before' they took off in local time.",
      "The line zigzags around Kiribati (UTC+14:00), Samoa, and the Aleutian Islands so countries are not split across two different dates.",
    ],
    sections: [
      {
        heading: "Why the Date Line Is Needed",
        paragraphs: [
          "As you travel east around the globe, local time advances by 1 hour every 15 degrees of longitude. After circling 360 degrees, you would gain 24 hours unless there were a line where the date resets. Opposite the 0° Prime Meridian in Greenwich lies the 180° meridian, chosen in 1884 as the International Date Line.",
        ],
      },
      {
        heading: "Real Flight Example: Tokyo to San Francisco",
        paragraphs: [
          "A non-stop flight from Tokyo (UTC+09:00) to San Francisco (UTC-08:00) takes roughly 9 to 10 hours. Because San Francisco is 17 hours behind Tokyo, a plane departing Tokyo at 5:00 PM Tuesday lands in San Francisco around 10:00 AM the very same Tuesday morning.",
        ],
      },
    ],
    faqs: [
      {
        question: "Which country celebrates the New Year first?",
        answer:
          "Kiribati's Line Islands (Kiritimati) sit in UTC+14:00—the easternmost time zone on Earth—making them the first inhabited place to enter each new calendar day.",
      },
      {
        question: "Why isn't the International Date Line a straight line?",
        answer:
          "It bends around territories like Kiribati, Samoa, Tonga, and eastern Russia so neighboring islands and trade partners stay on the same business day.",
      },
    ],
    relatedLinks: [
      {
        label: "US to Japan Time Difference",
        href: "/time-difference/united-states-to-japan",
        description: "See the live date-line gap between the US and Tokyo.",
      },
      {
        label: "Jet Lag Calculator",
        href: "/jet-lag-calculator",
        description: "Plan circadian recovery for trans-Pacific flights.",
      },
      {
        label: "World Countries Directory",
        href: "/countries",
        description: "Explore time zones across 198 countries.",
      },
    ],
  },
  {
    slug: "how-world-clocks-calculate-local-time",
    title: "How Does a World Clock Calculate Local Time?",
    metaTitle: "How a World Clock Calculates Local Time: IANA tzdata & Solar Math | Dayline",
    description:
      "See how accurate world clocks convert a single UTC timestamp into local city time using IANA tzdata rules, and how solar terminator maps estimate day and night.",
    category: "Engineering & Methodology",
    readTime: "5 min read",
    updatedAt: "2026-12-01",
    intro:
      "Every accurate world clock begins with a single universal instant—the current UTC timestamp—and applies political time zone rules from the IANA Time Zone Database (tzdata) to compute local wall-clock time.",
    keyTakeaways: [
      "Clocks never store 'city A is 5 hours ahead of city B'; they store UTC and convert each city using its IANA identifier (such as Europe/London or Asia/Kolkata).",
      "IANA tzdata encodes historical, current, and future Daylight Saving Time laws enacted by governments.",
      "Day/night world maps pair UTC time with solar declination and hour-angle equations to draw an astronomical approximation of sunlight.",
    ],
    sections: [
      {
        heading: "Step 1: UTC Timestamp to IANA Wall-Clock Time",
        paragraphs: [
          "Rather than relying on fixed UTC offsets like +05:30 or -05:00, Dayline maps every city and country to its canonical IANA zone ID. At any moment, Luxon evaluates the UTC instant against that zone's active offset rule, automatically accounting for 30-minute offsets, 45-minute offsets, and DST transitions.",
        ],
      },
      {
        heading: "Step 2: Great-Circle Distance & Solar Terminator",
        paragraphs: [
          "To show whether a city is currently in daylight or darkness on the map, astronomical formulas calculate the Sun's subsolar latitude (declination) and longitude from the current UTC date and time. Locations where solar altitude exceeds -0.833° are in daylight.",
          "For distance between two cities, the Haversine formula computes the shortest straight-line great-circle arc across Earth's surface—useful as a baseline, though actual airline routes vary with airspace and wind.",
        ],
      },
    ],
    faqs: [
      {
        question: "Why do governments cause world clocks to update?",
        answer:
          "Countries periodically pass laws abolishing or shifting Daylight Saving Time or changing their standard offset. The IANA tzdata project publishes updates whenever national rules change.",
      },
      {
        question: "Is the day/night map a weather forecast?",
        answer:
          "No. The solar terminator shows an astronomical approximation of where the Sun is above or below the horizon, not cloud cover or local weather visibility.",
      },
    ],
    relatedLinks: [
      {
        label: "About Dayline Methodology",
        href: "/about",
        description: "Read our data sources and calculation standards.",
      },
      {
        label: "World Cities Clock Directory",
        href: "/cities",
        description: "Browse live clocks across 590 world cities.",
      },
      {
        label: "Global Time Corridors",
        href: "/all-corridors",
        description: "Compare time differences and calling windows.",
      },
    ],
  },
  {
    slug: "when-do-clocks-change-2027",
    title: "When Do the Clocks Change in 2027? US, UK, Australia & New Zealand DST Dates",
    metaTitle: "When Do Clocks Change in 2027? US, UK, AU & NZ DST Dates + Mismatch Weeks | Dayline",
    description:
      "Exact 2027 Daylight Saving Time start and end dates for the US, Canada, UK, Australia, and New Zealand—including the March 14–28 and Oct 31–Nov 7 US–UK mismatch weeks.",
    category: "Daylight Saving",
    readTime: "5 min read",
    updatedAt: "2026-12-04",
    intro:
      "Every spring and autumn, international meeting times shift unexpectedly because the US, UK, Australia, and New Zealand change their clocks on different Sundays. Here are the exact 2027 transition dates and the mismatch weeks where gaps temporarily widen or shrink.",
    keyTakeaways: [
      "US & Canada spring forward on Sunday, March 14, 2027, and fall back on Sunday, November 7, 2027.",
      "UK & EU spring forward on Sunday, March 28, 2027, and fall back on Sunday, October 31, 2027.",
      "US–UK mismatch weeks: March 14–28, 2027 and October 31 – November 7, 2027 (London and New York are 4 hours apart instead of 5).",
      "New Zealand ends DST on April 4, 2027 and starts again on September 26, 2027; Australian DST states (NSW, VIC, TAS, ACT, SA) end April 4 and restart October 3, 2027.",
    ],
    sections: [
      {
        heading: "2027 Clock-Change Calendar by Region",
        paragraphs: [
          "Most scheduling errors happen in the 1-to-3 week windows when one country has already switched its clocks and its partner country has not.",
        ],
        bullets: [
          "United States & Canada: Clocks go forward March 14, 2027 (2:00 AM) and back November 7, 2027 (2:00 AM). Arizona (except Navajo Nation) and Saskatchewan do not change.",
          "United Kingdom & European Union: Clocks go forward March 28, 2027 (1:00 AM UTC) and back October 31, 2027 (1:00 AM UTC).",
          "New Zealand: Clocks go back April 4, 2027 (NZDT to NZST) and forward September 26, 2027 (NZST to NZDT).",
          "Australia (NSW, VIC, TAS, ACT, SA): Clocks go back April 4, 2027 and forward October 3, 2027. Queensland (Brisbane), Western Australia (Perth), and Northern Territory (Darwin) do not change.",
        ],
      },
      {
        heading: "The 2027 US–UK Mismatch Weeks (March 14–28 & Oct 31–Nov 7)",
        paragraphs: [
          "For most of the year, New York is 5 hours behind London. However, because the US switches two weeks earlier in spring and one week later in autumn, New York and London are only 4 hours apart from March 14 to March 28, 2027, and again from October 31 to November 7, 2027.",
          "Meanwhile, because London and Auckland sit in opposite hemispheres, the UK to New Zealand gap swings between 13 hours (Oct–Mar), 12 hours (brief transition weeks), and 11 hours (Apr–Sep).",
        ],
      },
    ],
    faqs: [
      {
        question: "Why is the US–UK time difference 4 hours for two weeks in March 2027?",
        answer:
          "The US moves to Daylight Time on March 14, 2027, while the UK stays on GMT until March 28, 2027. During those two weeks, EDT (UTC-4) to GMT (UTC+0) is a 4-hour gap.",
      },
      {
        question: "Do all Australian states change clocks in 2027?",
        answer:
          "No. New South Wales, Victoria, Tasmania, the ACT, and South Australia observe DST, while Queensland, Western Australia, and the Northern Territory stay on standard time all year.",
      },
    ],
    relatedLinks: [
      {
        label: "US to UK Time Difference",
        href: "/time-difference/united-states-to-united-kingdom",
        description: "View the 12-month US–UK difference strip and live overlap.",
      },
      {
        label: "UK to New Zealand Time Difference",
        href: "/time-difference/united-kingdom-to-new-zealand",
        description: "See the 11h / 12h / 13h annual swing across 2027.",
      },
      {
        label: "US Daylight Saving Tracker",
        href: "/daylight-saving-time/united-states",
        description: "Live countdown to the next US clock change.",
      },
    ],
  },
];

export function getAllGuides(): GuideArticle[] {
  return EDUCATIONAL_GUIDES;
}

export function getGuideBySlug(slug: string): GuideArticle | undefined {
  return EDUCATIONAL_GUIDES.find((g) => g.slug === slug);
}
