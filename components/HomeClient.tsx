"use client";

import React, { useState, useEffect } from "react";
import {
  Place,
  getPlaceByTimezone,
  getAllPlaces,
} from "@/lib/places";
import { calculateDistance } from "@/lib/distance";
import WorldMapContainer from "@/components/Map";
import PlaceDetailsCard from "@/components/PlaceDetailsCard";
import CompareCard from "@/components/CompareCard";
import LocationModal from "@/components/LocationModal";
import { PinnedWatchlist, TimeTravelScrubber } from "@/components/MapEngagementBar";

interface HomeClientProps {
  initialPlaceA: Place | null;
  initialPlaceB: Place | null;
}

export default function HomeClient({
  initialPlaceA,
  initialPlaceB,
}: HomeClientProps) {
  const [placeA, setPlaceA] = useState<Place | null>(initialPlaceA);
  const [placeB, setPlaceB] = useState<Place | null>(initialPlaceB);
  const [userPlace, setUserPlace] = useState<Place | null>(null);
  const [userTimezone, setUserTimezone] = useState<string>("UTC");
  const [isComparing, setIsComparing] = useState<boolean>(!!(initialPlaceA && initialPlaceB));
  const [showSidePanel, setShowSidePanel] = useState<boolean>(true);
  const [isLocating, setIsLocating] = useState<boolean>(false);
  const [timeOffsetMinutes, setTimeOffsetMinutes] = useState<number>(0);
  const [pinnedPlaces, setPinnedPlaces] = useState<Place[]>([]);

  // Load pinned cities from localStorage (with sensible starter defaults)
  useEffect(() => {
    const all = getAllPlaces();
    const defaultSlugs = ["new-york", "london", "tokyo", "dubai"];
    try {
      const saved = localStorage.getItem("timebridge_pinned_slugs");
      if (saved !== null) {
        const slugs = JSON.parse(saved) as string[];
        if (Array.isArray(slugs)) {
          setPinnedPlaces(
            slugs
              .map((s) => all.find((p) => p.slug === s))
              .filter((p): p is Place => Boolean(p))
          );
          return;
        }
      }
    } catch {}
    setPinnedPlaces(
      defaultSlugs
        .map((s) => all.find((p) => p.slug === s))
        .filter((p): p is Place => Boolean(p))
    );
  }, []);

  function savePinnedSlugs(places: Place[]) {
    try {
      localStorage.setItem(
        "timebridge_pinned_slugs",
        JSON.stringify(places.map((p) => p.slug))
      );
    } catch {}
  }

  function handleTogglePin(place: Place) {
    setPinnedPlaces((prev) => {
      const exists = prev.some((p) => p.slug === place.slug);
      const next = exists
        ? prev.filter((p) => p.slug !== place.slug)
        : [place, ...prev].slice(0, 6);
      savePinnedSlugs(next);
      return next;
    });
  }

  function handleRemovePin(slug: string) {
    setPinnedPlaces((prev) => {
      const next = prev.filter((p) => p.slug !== slug);
      savePinnedSlugs(next);
      return next;
    });
  }

  function handleRequestGeolocation() {
    if (typeof navigator !== "undefined" && navigator.geolocation) {
      setIsLocating(true);
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const { latitude, longitude } = pos.coords;
          const all = getAllPlaces();
          let closest: Place | null = null;
          let minKm = Infinity;

          for (const p of all) {
            const d = calculateDistance(latitude, longitude, p.lat, p.lng);
            if (d.km < minKm) {
              minKm = d.km;
              closest = p;
            }
          }

          if (closest) {
            setUserPlace(closest);
            setUserTimezone(closest.timezone);
            try {
              localStorage.setItem("timebridge_user_place", JSON.stringify(closest));
              window.dispatchEvent(new CustomEvent("timebridge-location-updated"));
            } catch {}
          }
          setIsLocating(false);
        },
        () => {
          setIsLocating(false);
        },
        { timeout: 8000 }
      );
    }
  }

  // Load user's saved location or browser timezone ONLY if user granted permission
  useEffect(() => {
    function syncLocation() {
      try {
        const saved = localStorage.getItem("timebridge_user_place");
        if (saved) {
          const parsed = JSON.parse(saved);
          if (parsed && parsed.name) {
            setUserPlace(parsed);
            setUserTimezone(parsed.timezone);
            return;
          }
        }
      } catch {}

      try {
        const hasTimePermission = localStorage.getItem("timebridge_time_permission") === "granted";
        if (hasTimePermission) {
          const detected = Intl.DateTimeFormat().resolvedOptions().timeZone;
          if (detected) {
            setUserTimezone(detected);
            const matched = getPlaceByTimezone(detected);
            if (matched) {
              setUserPlace(matched);
            }
          }
        }
      } catch {
        // Fallback silently to UTC
      }
    }

    syncLocation();
    window.addEventListener("timebridge-location-updated", syncLocation);
    return () => window.removeEventListener("timebridge-location-updated", syncLocation);
  }, [initialPlaceA, initialPlaceB]);

  // Listen for search selections from the top navigation
  useEffect(() => {
    function handleSelectEvent(e: Event) {
      const customEvent = e as CustomEvent<Place>;
      if (customEvent.detail) {
        handleSelectPlace(customEvent.detail);
      }
    }
    window.addEventListener("timebridge-select-place", handleSelectEvent);
    return () => window.removeEventListener("timebridge-select-place", handleSelectEvent);
  }, [placeA, placeB, isComparing]);

  // Handle URL query parameter ?select=slug
  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const selectSlug = params.get("select");
      if (selectSlug) {
        const all = getAllPlaces();
        const found = all.find((p) => p.slug === selectSlug);
        if (found) {
          handleSelectPlace(found);
        }
      }
    }
  }, []);

  // Update URL seamlessly when comparison changes
  useEffect(() => {
    if (placeA && placeB) {
      const targetUrl = `/time-difference/${placeA.slug}-to-${placeB.slug}`;
      if (typeof window !== "undefined" && window.location.pathname !== targetUrl) {
        window.history.pushState(null, "", targetUrl);
      }
    }
  }, [placeA, placeB]);

  function handleSelectPlace(selected: Place) {
    if (isComparing || (placeA && !placeB)) {
      if (!placeA) {
        setPlaceA(selected);
      } else if (selected.slug === placeA.slug) {
        // Clicked the same place again
        setPlaceA(selected);
      } else {
        setPlaceB(selected);
        setIsComparing(true);
      }
    } else {
      setPlaceA(selected);
    }
    setShowSidePanel(true);
  }

  function handleCompareWith(selected: Place) {
    setPlaceA(selected);
    setPlaceB(null);
    setIsComparing(true);
  }

  function handleSwap() {
    if (placeA && placeB) {
      const tempA = placeA;
      setPlaceA(placeB);
      setPlaceB(tempA);
      window.history.pushState(null, "", `/time-difference/${placeB.slug}-to-${tempA.slug}`);
    }
  }

  function handleClear() {
    if (placeB) {
      setPlaceB(null);
      setIsComparing(false);
      if (typeof window !== "undefined") {
        window.history.pushState(null, "", "/");
      }
    } else {
      setPlaceA(userPlace);
      setShowSidePanel(false);
      if (typeof window !== "undefined") {
        window.history.pushState(null, "", "/");
      }
    }
  }

  return (
    <div className="w-full flex flex-col">
      {/* Hero Fullscreen Google-Maps-Style Section (Directly under sticky top nav) */}
      <div className="relative isolate z-0 w-full h-[calc(100vh-56px)] max-md:h-[calc(100vh-108px)] min-h-[520px] bg-neutral-100 dark:bg-[#141414] overflow-hidden">
        {/* Fullscreen Interactive Leaflet Map */}
        <WorldMapContainer
          placeA={placeA}
          placeB={placeB}
          userTimezone={userTimezone}
          userPlace={userPlace}
          timeOffsetMinutes={timeOffsetMinutes}
          onSelectPlace={handleSelectPlace}
          className="w-full h-full"
        />

        {/* Pinned Cities Watchlist */}
        <PinnedWatchlist
          pinnedPlaces={pinnedPlaces}
          activePlaceSlug={placeA?.slug}
          timeOffsetMinutes={timeOffsetMinutes}
          onSelectPlace={handleSelectPlace}
          onRemovePin={handleRemovePin}
        />

        {/* Interactive 24h Solar Time Travel Scrubber */}
        <TimeTravelScrubber
          timeOffsetMinutes={timeOffsetMinutes}
          onChangeOffset={setTimeOffsetMinutes}
          userTimezone={userTimezone}
          hiddenOnMobile={showSidePanel && !!(placeA || placeB)}
        />

        {/* One-Time Location Modal Popup */}
        <LocationModal
          userPlace={userPlace}
          onRequestLocation={handleRequestGeolocation}
          onSetPlace={handleSelectPlace}
          isLocating={isLocating}
        />

        {/* Floating Side Panel on Desktop / Bottom Sheet on Mobile */}
        {showSidePanel && (
          <div className="fixed md:absolute z-[1002] inset-x-0 bottom-0 md:inset-auto md:top-4 md:right-6 max-h-[80vh] md:max-h-[85vh] overflow-y-auto w-full md:w-[400px] md:max-w-[420px] transition-all duration-300 rounded-t-2xl md:rounded-2xl shadow-2xl">
            {placeA && placeB ? (
              <CompareCard
                placeA={placeA}
                placeB={placeB}
                onSwap={handleSwap}
                onClear={handleClear}
              />
            ) : placeA ? (
              <PlaceDetailsCard
                place={placeA}
                userPlace={userPlace}
                userTimezone={userTimezone}
                isPinned={pinnedPlaces.some((p) => p.slug === placeA.slug)}
                onTogglePin={handleTogglePin}
                onCompareWith={handleCompareWith}
                onClose={() => setShowSidePanel(false)}
              />
            ) : null}
          </div>
        )}
      </div>
    </div>
  );
}
