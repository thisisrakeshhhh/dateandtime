import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { siteConfig } from "@/lib/config";
import { buildPageMetadata } from "@/lib/seo";
import { getAllGuides, getGuideBySlug } from "@/lib/guides";
import FaqBlock from "@/components/FaqBlock";
import { ArrowLeft, ArrowRight, BookOpen, CheckCircle2, Clock } from "lucide-react";

export async function generateStaticParams() {
  return getAllGuides().map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const guide = getGuideBySlug(slug);
  if (!guide) {
    return buildPageMetadata({
      title: `Guide Not Found | ${siteConfig.name}`,
      description: "The requested educational guide could not be found.",
      canonical: `${siteConfig.siteUrl}/guides`,
    });
  }

  return buildPageMetadata({
    title: guide.metaTitle,
    description: guide.description,
    canonical: `${siteConfig.siteUrl}/guides/${guide.slug}`,
  });
}

export default async function GuideArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const guide = getGuideBySlug(slug);
  if (!guide) {
    notFound();
  }

  const canonicalUrl = `${siteConfig.siteUrl}/guides/${guide.slug}`;

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: siteConfig.siteUrl },
      { "@type": "ListItem", position: 2, name: "Guides", item: `${siteConfig.siteUrl}/guides` },
      { "@type": "ListItem", position: 3, name: guide.title, item: canonicalUrl },
    ],
  };

  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: guide.title,
    description: guide.description,
    dateModified: guide.updatedAt,
    author: {
      "@type": "Organization",
      name: siteConfig.name,
      url: siteConfig.siteUrl,
    },
    publisher: {
      "@type": "Organization",
      name: siteConfig.name,
      url: siteConfig.siteUrl,
    },
    mainEntityOfPage: canonicalUrl,
  };

  return (
    <article className="w-full max-w-4xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd).replace(/</g, "\\u003c") }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd).replace(/</g, "\\u003c") }}
      />

      <div className="space-y-4">
        <Link
          href="/guides"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-neutral-500 hover:text-[#E85D4E] transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          All Guides
        </Link>

        <div className="flex flex-wrap items-center gap-3 text-xs text-neutral-500 dark:text-neutral-400">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full font-semibold bg-[#E85D4E]/10 text-[#E85D4E]">
            <BookOpen className="w-3 h-3" />
            {guide.category}
          </span>
          <span className="flex items-center gap-1">
            <Clock className="w-3.5 h-3.5" />
            {guide.readTime}
          </span>
          <span>Updated {guide.updatedAt}</span>
        </div>

        <h1 className="text-2xl sm:text-4xl font-bold tracking-tight text-neutral-900 dark:text-white leading-tight">
          {guide.title}
        </h1>
        <p className="text-base text-neutral-600 dark:text-neutral-300 leading-relaxed">
          {guide.intro}
        </p>
      </div>

      {/* Key Takeaways */}
      <section className="p-5 sm:p-6 rounded-2xl bg-neutral-50 dark:bg-[#1a1a1a] border border-neutral-200/80 dark:border-neutral-800 space-y-3">
        <h2 className="text-sm font-bold uppercase tracking-wider text-neutral-800 dark:text-neutral-200">
          Key Takeaways
        </h2>
        <ul className="space-y-2">
          {guide.keyTakeaways.map((point, idx) => (
            <li
              key={idx}
              className="flex items-start gap-2.5 text-sm text-neutral-700 dark:text-neutral-300"
            >
              <CheckCircle2 className="w-4 h-4 text-[#E85D4E] shrink-0 mt-0.5" />
              <span>{point}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* Main Content Sections */}
      <div className="space-y-8">
        {guide.sections.map((section, idx) => (
          <section key={idx} className="space-y-3">
            <h2 className="text-xl sm:text-2xl font-bold text-neutral-900 dark:text-white">
              {section.heading}
            </h2>
            {section.paragraphs.map((p, pIdx) => (
              <p
                key={pIdx}
                className="text-sm sm:text-base text-neutral-700 dark:text-neutral-300 leading-relaxed"
              >
                {p}
              </p>
            ))}
            {section.bullets && (
              <ul className="list-disc pl-5 space-y-1.5 text-sm sm:text-base text-neutral-700 dark:text-neutral-300">
                {section.bullets.map((b, bIdx) => (
                  <li key={bIdx}>{b}</li>
                ))}
              </ul>
            )}
          </section>
        ))}
      </div>

      {/* Related Interactive Tools */}
      <section className="space-y-4 pt-4 border-t border-neutral-200/80 dark:border-neutral-800">
        <h2 className="text-lg font-bold text-neutral-900 dark:text-white">
          Try Related Dayline Tools
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {guide.relatedLinks.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="group p-4 rounded-xl bg-white dark:bg-[#181818] border border-neutral-200/80 dark:border-neutral-800 hover:border-[#E85D4E] transition-all flex flex-col justify-between gap-2"
            >
              <div>
                <div className="text-sm font-semibold text-neutral-900 dark:text-white group-hover:text-[#E85D4E] transition-colors flex items-center justify-between gap-1">
                  <span>{item.label}</span>
                  <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                </div>
                <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1">
                  {item.description}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* FAQs with FAQPage JSON-LD */}
      <FaqBlock faqs={guide.faqs} />
    </article>
  );
}
