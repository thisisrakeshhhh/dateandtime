import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { getCityBySlug, formatPlaceWithZone } from '@/lib/places';
import { generateCityTimeReport } from '@/lib/cityTime';
import { siteConfig } from '@/lib/config';
import { buildPageMetadata } from '@/lib/seo';
import { getActiveWave } from '@/app/sitemap';
import top300Cities from '@/data/top300Cities.json';
import CityTimeClient from '@/components/CityTimeClient';
import { ChevronRight, Home } from 'lucide-react';

export const revalidate = false;

interface PageProps {
  params: Promise<{ city: string }>;
}

export async function generateStaticParams() {
  return top300Cities.map((slug) => ({
    city: slug,
  }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { city: citySlug } = await params;
  const place = getCityBySlug(citySlug);
  if (!place) {
    return { title: 'City Time Not Found | Dayline' };
  }

  const report = generateCityTimeReport(place);
  const locationLabel = formatPlaceWithZone(place);
  const canonical = `${siteConfig.siteUrl}/what-time-is-it-in/${place.slug}`;
  const compareCities = ['London', 'New York', 'Tokyo', 'Sydney']
    .filter((name) => name.toLowerCase() !== place.name.toLowerCase())
    .slice(0, 3);
  const title = `What Time is it in ${locationLabel}? Live Clock & Time Difference`;
  const description = `Current local time in ${locationLabel}. Exact sunrise, sunset, UTC offset (${report.utcOffsetStr}), daylight saving status, and time differences to ${compareCities[0]}, ${compareCities[1]} and ${compareCities[2]}.`;

  return buildPageMetadata({
    title,
    description,
    canonical,
    robots: {
      index: report.isIndexable && getActiveWave() >= 2,
      follow: true,
    },
  });
}

export default async function WhatTimeIsInCityPage({ params }: PageProps) {
  const { city: citySlug } = await params;
  const place = getCityBySlug(citySlug);
  if (!place) {
    notFound();
  }

  const report = generateCityTimeReport(place);

  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Home',
        item: siteConfig.siteUrl,
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: 'Cities',
        item: `${siteConfig.siteUrl}/cities`,
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: place.name,
        item: `${siteConfig.siteUrl}/what-time-is-it-in/${place.slug}`,
      },
    ],
  };

  return (
    <div className="min-h-screen bg-background py-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd).replace(/</g, "\\u003c") }}
      />

      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        {/* Breadcrumb Navigation */}
        <nav aria-label="Breadcrumb" className="mb-6 flex items-center gap-1.5 text-xs text-muted">
          <Link href="/" className="hover:text-foreground flex items-center gap-1 transition-colors">
            <Home className="w-3.5 h-3.5" />
            <span>Home</span>
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-muted/60" />
          <Link href="/cities" className="hover:text-foreground transition-colors">
            Cities
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-muted/60" />
          <span className="text-foreground font-medium">{place.name}</span>
        </nav>

        {/* Client Live Time Component */}
        <CityTimeClient report={report} />
      </div>
    </div>
  );
}
