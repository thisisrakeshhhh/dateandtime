import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { siteConfig } from "@/lib/config";
import { buildPageMetadata } from "@/lib/seo";
import { getAllGuides } from "@/lib/guides";
import { BookOpen, ArrowRight, Clock } from "lucide-react";

const canonicalUrl = `${siteConfig.siteUrl}/guides`;

export const metadata: Metadata = buildPageMetadata({
  title: `Time Zone & World Clock Guides | ${siteConfig.name}`,
  description:
    "Original, fact-checked guides explaining UTC, GMT vs UTC, 30- and 45-minute time offsets, Daylight Saving Time, the International Date Line, and world clock mechanics.",
  canonical: canonicalUrl,
});

export default function GuidesHubPage() {
  const guides = getAllGuides();

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: siteConfig.siteUrl },
      { "@type": "ListItem", position: 2, name: "Guides", item: canonicalUrl },
    ],
  };

  return (
    <div className="w-full max-w-5xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd).replace(/</g, "\\u003c") }}
      />

      <header className="space-y-3 max-w-3xl">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#E85D4E]/10 text-[#E85D4E] border border-[#E85D4E]/20">
          <BookOpen className="w-3.5 h-3.5" />
          Educational Guides
        </span>
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-neutral-900 dark:text-white">
          Time Zone, UTC &amp; Global Scheduling Guides
        </h1>
        <p className="text-sm sm:text-base text-neutral-600 dark:text-neutral-400 leading-relaxed">
          Clear, technically accurate explanations of how global time standards, fractional offsets,
          Daylight Saving transitions, and solar world clocks work.
        </p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {guides.map((guide) => (
          <Link
            key={guide.slug}
            href={`/guides/${guide.slug}`}
            className="group p-6 rounded-2xl bg-white dark:bg-[#181818] border border-neutral-200/80 dark:border-neutral-800 hover:border-[#E85D4E]/60 shadow-xs transition-all flex flex-col justify-between gap-4"
          >
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2 text-xs text-neutral-500 dark:text-neutral-400">
                <span className="font-semibold text-[#E85D4E] uppercase tracking-wider text-[11px]">
                  {guide.category}
                </span>
                <span className="flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {guide.readTime}
                </span>
              </div>
              <h2 className="text-lg font-bold text-neutral-900 dark:text-white group-hover:text-[#E85D4E] transition-colors">
                {guide.title}
              </h2>
              <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
                {guide.description}
              </p>
            </div>

            <div className="flex items-center gap-1.5 text-xs font-semibold text-[#E85D4E]">
              <span>Read guide</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
