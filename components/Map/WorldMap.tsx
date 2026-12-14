"use client";

import React, { useEffect, useRef, useCallback, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { Place, formatPlaceWithZone } from "@/lib/places";
import { computeSolarTerminator } from "@/lib/solar";
import { isCoordinateDaytime, getPlaceTimeInfo } from "@/lib/time";
import { getVisibleMapPlaces, MapLabelItem } from "@/lib/mapLabels";
import { megaCities } from "@/lib/megaCities";
import countriesData from "@/data/countries.json";
import { DateTime } from "luxon";

const COUNTRY_NAME_ALIASES: Record<string, string> = {
  "United States of America": "United States",
  "Russian Federation": "Russia",
  "Dem. Rep. Congo": "Democratic Republic of the Congo",
  "Congo": "Republic of the Congo",
  "Dominican Rep.": "Dominican Republic",
  "Central African Rep.": "Central African Republic",
  "S. Sudan": "South Sudan",
  "Bosnia and Herz.": "Bosnia and Herzegovina",
  Czechia: "Czech Republic",
  eSwatini: "Eswatini",
  "Eq. Guinea": "Equatorial Guinea",
  "Solomon Is.": "Solomon Islands",
  "Falkland Is.": "Falkland Islands",
  "W. Sahara": "Western Sahara",
  "Côte d'Ivoire": "Ivory Coast",
  "Macedonia": "North Macedonia",
};

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function shiftGeoJsonCoords(coords: unknown, lngOffset: number): unknown {
  if (!Array.isArray(coords)) return coords;
  if (typeof coords[0] === "number" && typeof coords[1] === "number") {
    return [coords[0] + lngOffset, coords[1]];
  }
  return coords.map((item) => shiftGeoJsonCoords(item, lngOffset));
}

interface WorldMapProps {
  placeA: Place | null;
  placeB: Place | null;
  userTimezone: string;
  userPlace?: Place | null;
  timeOffsetMinutes?: number;
  onSelectPlace?: (place: Place) => void;
  className?: string;
}

// Generate intermediate points along great-circle arc for smooth curved flight path
function getGreatCircleArc(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number,
  pointsCount = 60
): [number, number][] {
  const d2r = Math.PI / 180;
  const r2d = 180 / Math.PI;

  const φ1 = lat1 * d2r;
  const λ1 = lon1 * d2r;
  const φ2 = lat2 * d2r;
  const λ2 = lon2 * d2r;

  const dλ = λ2 - λ1;
  const cosσ =
    Math.sin(φ1) * Math.sin(φ2) + Math.cos(φ1) * Math.cos(φ2) * Math.cos(dλ);
  const σ = Math.acos(Math.max(-1, Math.min(1, cosσ)));

  if (σ < 0.001) {
    return [[lat1, lon1], [lat2, lon2]];
  }

  const arcPoints: [number, number][] = [];
  const sinσ = Math.sin(σ);

  for (let i = 0; i <= pointsCount; i++) {
    const f = i / pointsCount;
    const A = Math.sin((1 - f) * σ) / sinσ;
    const B = Math.sin(f * σ) / sinσ;

    const x = A * Math.cos(φ1) * Math.cos(λ1) + B * Math.cos(φ2) * Math.cos(λ2);
    const y = A * Math.cos(φ1) * Math.sin(λ1) + B * Math.cos(φ2) * Math.sin(λ2);
    const z = A * Math.sin(φ1) + B * Math.sin(φ2);

    const φ = Math.atan2(z, Math.sqrt(x * x + y * y));
    const λ = Math.atan2(y, x);

    arcPoints.push([φ * r2d, λ * r2d]);
  }

  return arcPoints;
}

export default function WorldMap({
  placeA,
  placeB,
  userTimezone,
  userPlace,
  timeOffsetMinutes = 0,
  onSelectPlace,
  className = "h-full w-full",
}: WorldMapProps) {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const [mapReady, setMapReady] = useState<L.Map | null>(null);
  const timeOffsetRef = useRef<number>(timeOffsetMinutes);
  timeOffsetRef.current = timeOffsetMinutes;

  // Layer groups
  const tileLayerRef = useRef<L.TileLayer | null>(null);
  const gridGroupRef = useRef<L.LayerGroup | null>(null);
  const terminatorGroupRef = useRef<L.LayerGroup | null>(null);
  const solarMarkersGroupRef = useRef<L.LayerGroup | null>(null);
  const nightLightsGroupRef = useRef<L.LayerGroup | null>(null);
  const labelsGroupRef = useRef<L.LayerGroup | null>(null);
  const markersGroupRef = useRef<L.LayerGroup | null>(null);
  const flightPathLayerRef = useRef<L.Polyline | null>(null);
  const updateDayNightRef = useRef<() => void>(() => {});

  // Prominent mega-cities for night light visualization
  const prominentCities = megaCities;

  // Update visible label pills with Screen-Space Bounding Box Collision Prevention
  const updateLabels = useCallback(() => {
    const map = mapInstanceRef.current;
    const group = labelsGroupRef.current;
    if (!map || !group) return;

    group.clearLayers();

    const zoom = map.getZoom();
    const bounds = map.getBounds();
    const b = {
      north: bounds.getNorth(),
      south: bounds.getSouth(),
      east: bounds.getEast(),
      west: bounds.getWest(),
    };

    const userCoords = userPlace ? { lat: userPlace.lat, lng: userPlace.lng } : undefined;
    const refDt = DateTime.now().plus({ minutes: timeOffsetRef.current });
    const labelItems: MapLabelItem[] = getVisibleMapPlaces(zoom, userTimezone || "UTC", b, userCoords, refDt);

    // Screen-space bounding boxes to prevent ANY label overlap
    const occupiedBoxes: Array<{
      minX: number;
      maxX: number;
      minY: number;
      maxY: number;
    }> = [];

    const mapSize = map.getSize();

    // Check if placeA or placeB are on screen and reserve their bounding boxes
    if (placeA) {
      const ptA = map.latLngToContainerPoint([placeA.lat, placeA.lng]);
      occupiedBoxes.push({
        minX: ptA.x - 80,
        maxX: ptA.x + 80,
        minY: ptA.y - 25,
        maxY: ptA.y + 25,
      });
    }

    if (placeB) {
      const ptB = map.latLngToContainerPoint([placeB.lat, placeB.lng]);
      occupiedBoxes.push({
        minX: ptB.x - 80,
        maxX: ptB.x + 80,
        minY: ptB.y - 25,
        maxY: ptB.y + 25,
      });
    }

    for (const item of labelItems) {
      // Don't show generic label if place is already selected as A or B
      const isSelected =
        (placeA && placeA.slug === item.place.slug) ||
        (placeB && placeB.slug === item.place.slug);

      if (isSelected) continue;

      // Project geo coordinates to screen container pixels
      const pt = map.latLngToContainerPoint([item.place.lat, item.place.lng]);

      // Filter out points outside visible viewport bounds with safe padding
      if (pt.x < 40 || pt.x > mapSize.x - 40 || pt.y < 35 || pt.y > mapSize.y - 35) {
        continue;
      }

      // Calculate label box dimensions with generous calm spacing
      const pillLabel = formatPlaceWithZone(item.place);
      const pillHalfWidth = Math.max(50, pillLabel.length * 4.2 + 35);
      const pillHalfHeight = 16;
      const marginX = zoom <= 3 ? 24 : 14; // Greater breathing room at world scale
      const marginY = zoom <= 3 ? 18 : 10;

      const box = {
        minX: pt.x - pillHalfWidth - marginX,
        maxX: pt.x + pillHalfWidth + marginX,
        minY: pt.y - pillHalfHeight - marginY,
        maxY: pt.y + pillHalfHeight + marginY,
      };

      // Check collision against all placed bounding boxes
      const collides = occupiedBoxes.some(
        (b) =>
          box.minX < b.maxX &&
          box.maxX > b.minX &&
          box.minY < b.maxY &&
          box.maxY > b.minY
      );

      if (collides) {
        continue; // Collision detected -> skip cleanly
      }

      occupiedBoxes.push(box);

      const pillHtml = `
        <div class="map-label-pill">
          <span>${pillLabel}</span>
          <span class="pill-time">${item.timeStr}</span>
          <span class="pill-diff">${item.diffStr}</span>
          ${item.isDiffDay ? `<span class="pill-day">${item.dayStr}</span>` : ""}
        </div>
      `;

      const labelIcon = L.divIcon({
        className: "custom-label-icon",
        html: pillHtml,
        iconSize: [0, 0],
        iconAnchor: [0, 0],
      });

      const marker = L.marker([item.place.lat, item.place.lng], {
        icon: labelIcon,
        zIndexOffset: 100,
      });

      marker.on("click", (e) => {
        L.DomEvent.stopPropagation(e);
        if (onSelectPlace) {
          onSelectPlace(item.place);
        }
      });

      group.addLayer(marker);
    }
  }, [userTimezone, userPlace, placeA, placeB, onSelectPlace]);

  const updateLabelsRef = useRef<() => void>(() => {});
  updateLabelsRef.current = updateLabels;
  const onSelectPlaceRef = useRef(onSelectPlace);
  onSelectPlaceRef.current = onSelectPlace;

  // 1. Initialize Leaflet Map (runs once on mount)
  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    delete (L.Icon.Default.prototype as unknown as { _getIconUrl?: unknown })._getIconUrl;
    L.Icon.Default.mergeOptions({
      iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
      iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
      shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
    });

    const map = L.map(mapContainerRef.current, {
      center: [22, 10],
      zoom: 2,
      minZoom: 2,
      maxZoom: 10,
      zoomControl: false,
      worldCopyJump: true,
      attributionControl: true,
    });

    const getBasemapTileUrl = (isDark: boolean) =>
      isDark
        ? "https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}"
        : "https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}";

    const initialIsDark = document.documentElement.classList.contains("dark");

    // Clean, low-clutter theme-aware Esri Canvas No-Labels tiles
    const tileLayer = L.tileLayer(getBasemapTileUrl(initialIsDark), {
      attribution: "Tiles &copy; Esri &mdash; Esri, DeLorme, NAVTEQ",
      maxZoom: 16,
    }).addTo(map);
    tileLayerRef.current = tileLayer;

    // Zoom controls in bottom right
    L.control.zoom({ position: "bottomright" }).addTo(map);

    // Dynamic layer groups (ordered bottom-to-top)
    const gridGroup = L.layerGroup().addTo(map);
    const terminatorGroup = L.layerGroup().addTo(map);
    const solarMarkersGroup = L.layerGroup().addTo(map);
    const nightGroup = L.layerGroup().addTo(map);
    const labelsGroup = L.layerGroup().addTo(map);
    const markersGroup = L.layerGroup().addTo(map);

    const drawSolarMeridians = (isDark: boolean) => {
      gridGroup.clearLayers();
      for (let lng = -540; lng <= 540; lng += 15) {
        const isPrime = lng % 180 === 0;
        L.polyline(
          [
            [-85, lng],
            [85, lng],
          ],
          {
            color: isDark ? "#94a3b8" : "#64748b",
            weight: isPrime ? 0.9 : 0.6,
            opacity: isPrime ? 0.16 : 0.08,
            dashArray: isPrime ? undefined : "3 5",
            interactive: false,
          }
        ).addTo(gridGroup);
      }
    };
    drawSolarMeridians(initialIsDark);

    // Watch <html class="dark"> to swap base tiles, meridian colors & twilight opacity on theme toggle
    let lastDark = initialIsDark;
    const themeObserver = new MutationObserver(() => {
      const nextDark = document.documentElement.classList.contains("dark");
      if (nextDark !== lastDark) {
        lastDark = nextDark;
        tileLayer.setUrl(getBasemapTileUrl(nextDark));
        drawSolarMeridians(nextDark);
        updateDayNightRef.current();
      }
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });

    gridGroupRef.current = gridGroup;
    terminatorGroupRef.current = terminatorGroup;
    solarMarkersGroupRef.current = solarMarkersGroup;
    nightLightsGroupRef.current = nightGroup;
    labelsGroupRef.current = labelsGroup;
    markersGroupRef.current = markersGroup;
    mapInstanceRef.current = map;

    // Listen to zoom and move events for label updates
    map.on("zoomend moveend", () => {
      updateLabelsRef.current();
    });

    // Initial label load
    updateLabelsRef.current();

    setMapReady(map);

    // 1b. Interactive Country Hover Layer (lazy-loaded client-side)
    let isUnmounted = false;
    const countryHoverPane = map.createPane("countryHoverPane");
    countryHoverPane.style.zIndex = "420";

    const countryLookup = new Map(
      countriesData.map((c) => [c.name.toLowerCase(), c])
    );

    let countryLayer: L.GeoJSON | null = null;
    Promise.all([
      import("world-atlas/countries-110m.json"),
      import("topojson-client"),
    ])
      .then(([worldAtlasMod, topojson]) => {
        if (isUnmounted || mapInstanceRef.current !== map) return;

        const topology = (worldAtlasMod.default ?? worldAtlasMod) as unknown as Parameters<
          typeof topojson.feature
        >[0] & { objects: { countries: Parameters<typeof topojson.feature>[1] } };
        const geojson = topojson.feature(
          topology,
          topology.objects.countries
        ) as unknown as GeoJSON.FeatureCollection;

        const wrappedFeatures: GeoJSON.Feature[] = [];
        for (const feat of geojson.features) {
          if (!feat.geometry) continue;
          for (const lngOffset of [-360, 0, 360]) {
            wrappedFeatures.push({
              ...feat,
              geometry: {
                ...feat.geometry,
                coordinates: shiftGeoJsonCoords(
                  (feat.geometry as GeoJSON.Polygon | GeoJSON.MultiPolygon).coordinates,
                  lngOffset
                ),
              } as GeoJSON.Geometry,
            });
          }
        }

        countryLayer = L.geoJSON(
          { type: "FeatureCollection", features: wrappedFeatures } as GeoJSON.FeatureCollection,
          {
            pane: "countryHoverPane",
            style: () => ({
              fillColor: "transparent",
              fillOpacity: 0,
              color: "transparent",
              weight: 0,
            }),
            onEachFeature: (feature, layer) => {
              const rawName = String(
                (feature.properties as { name?: string } | undefined)?.name ?? ""
              );
              if (!rawName) return;

              const aliasedName = COUNTRY_NAME_ALIASES[rawName] ?? rawName;
              const matchedCountry =
                countryLookup.get(aliasedName.toLowerCase()) ??
                countryLookup.get(rawName.toLowerCase());
              const displayName = matchedCountry?.name ?? aliasedName;

              layer.bindTooltip("", {
                sticky: true,
                direction: "top",
                offset: [0, -10],
                className: "country-hover-tooltip",
              });

              layer.on("mouseover", () => {
                const isDark = document.documentElement.classList.contains("dark");
                (layer as L.Path).setStyle({
                  weight: 1.5,
                  color: isDark ? "#fbbf24" : "#E85D4E",
                  fillColor: isDark ? "#fbbf24" : "#E85D4E",
                  fillOpacity: isDark ? 0.14 : 0.11,
                });

                let tooltipHtml = `<span style="font-weight:600;">${escapeHtml(displayName)}</span>`;
                if (matchedCountry) {
                  const targetDt = DateTime.now().plus({
                    minutes: timeOffsetRef.current,
                  });
                  const info = getPlaceTimeInfo(
                    matchedCountry.mainZone,
                    matchedCountry.lat,
                    matchedCountry.lng,
                    targetDt
                  );
                  tooltipHtml = `
                    <div style="display:flex;align-items:center;gap:6px;white-space:nowrap;">
                      <span style="font-weight:600;">${escapeHtml(displayName)}</span>
                      <span style="opacity:0.45;">·</span>
                      <span style="font-weight:700;font-variant-numeric:tabular-nums;">${escapeHtml(info.formattedTime)}</span>
                      <span style="font-size:10px;opacity:0.7;">${escapeHtml(info.timeZoneAbbr)}</span>
                    </div>
                  `;
                }
                layer.setTooltipContent(tooltipHtml);
              });

              layer.on("mouseout", () => {
                countryLayer?.resetStyle(layer as L.Path);
              });

              if (matchedCountry) {
                layer.on("click", (e) => {
                  L.DomEvent.stopPropagation(e);
                  if (onSelectPlaceRef.current) {
                    onSelectPlaceRef.current({
                      id: `country-${matchedCountry.slug}`,
                      name: matchedCountry.name,
                      slug: matchedCountry.slug,
                      type: "country",
                      countryName: matchedCountry.name,
                      countrySlug: matchedCountry.slug,
                      countryIso: matchedCountry.iso,
                      lat: matchedCountry.lat,
                      lng: matchedCountry.lng,
                      timezone: matchedCountry.mainZone,
                    });
                  }
                });
              }
            },
          }
        ).addTo(map);
      })
      .catch(() => {
        // Non-fatal: map still works without country hover borders
      });

    return () => {
      isUnmounted = true;
      countryLayer?.remove();
      countryLayer = null;
      themeObserver.disconnect();
      setMapReady(null);
      tileLayerRef.current = null;
      gridGroupRef.current = null;
      terminatorGroupRef.current = null;
      solarMarkersGroupRef.current = null;
      nightLightsGroupRef.current = null;
      labelsGroupRef.current = null;
      markersGroupRef.current = null;
      flightPathLayerRef.current = null;
      map.remove();
      mapInstanceRef.current = null;
    };
  }, []);

  // 2. Terminator & Night Lights updates every minute and on time-travel scrub
  useEffect(() => {
    const map = mapReady;
    if (!map) return;

    function updateDayNight() {
      if (
        !map ||
        mapInstanceRef.current !== map ||
        !map.getContainer() ||
        !map.getPane("overlayPane")
      ) {
        return;
      }
      const offsetMs = timeOffsetMinutes * 60000;
      const targetDate = new Date(Date.now() + offsetMs);
      const targetDt = DateTime.fromJSDate(targetDate);
      const termData = computeSolarTerminator(targetDate);
      const isDark = document.documentElement.classList.contains("dark");

      // 4-band stepped twilight gradient (0°, -6°, -12°, -18°) across wrapped worlds [-540, 540]
      if (terminatorGroupRef.current) {
        terminatorGroupRef.current.clearLayers();
        const bandOpacity = isDark ? 0.16 : 0.085;
        const bandColor = isDark ? "#020617" : "#0f172a";

        termData.twilightBandsLatLngs.forEach((base, bandIdx) => {
          const copyMinus1: [number, number][] = base.map(([lat, lng]) => [lat, lng - 360]);
          const copy0: [number, number][] = base;
          const copyPlus1: [number, number][] = base.map(([lat, lng]) => [lat, lng + 360]);
          const multiRings = [[copy0], [copyMinus1], [copyPlus1]];

          L.polygon(multiRings, {
            fill: true,
            fillColor: bandColor,
            fillOpacity: bandOpacity,
            stroke: bandIdx === 0,
            color: isDark ? "rgba(251, 191, 36, 0.35)" : "rgba(234, 88, 12, 0.35)",
            weight: bandIdx === 0 ? 1.2 : 0,
            interactive: false,
            className: "leaflet-terminator-shadow pointer-events-none",
          }).addTo(terminatorGroupRef.current!);
        });
      }

      // Live Subsolar Sun & Antisolar Moon markers across wrapped worlds
      if (solarMarkersGroupRef.current) {
        solarMarkersGroupRef.current.clearLayers();

        const sunIcon = L.divIcon({
          className: "solar-body-icon pointer-events-none",
          html: `
            <div style="width:28px;height:28px;display:flex;align-items:center;justify-content:center;border-radius:9999px;background:radial-gradient(circle,rgba(251,191,36,0.42) 0%,rgba(245,158,11,0.12) 60%,transparent 75%);">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="#fbbf24" stroke="#f59e0b" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="filter:drop-shadow(0 0 6px rgba(251,191,36,0.85));">
                <circle cx="12" cy="12" r="4"/>
                <path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/>
              </svg>
            </div>
          `,
          iconSize: [28, 28],
          iconAnchor: [14, 14],
        });

        const moonIcon = L.divIcon({
          className: "solar-body-icon pointer-events-none",
          html: `
            <div style="width:24px;height:24px;display:flex;align-items:center;justify-content:center;border-radius:9999px;background:radial-gradient(circle,rgba(148,163,184,0.28) 0%,transparent 72%);">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="#e2e8f0" stroke="#94a3b8" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="filter:drop-shadow(0 0 5px rgba(148,163,184,0.7));">
                <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>
              </svg>
            </div>
          `,
          iconSize: [24, 24],
          iconAnchor: [12, 12],
        });

        [-360, 0, 360].forEach((lngOffset) => {
          L.marker([termData.subsolarPoint.lat, termData.subsolarPoint.lng + lngOffset], {
            icon: sunIcon,
            interactive: false,
            zIndexOffset: 40,
          }).addTo(solarMarkersGroupRef.current!);

          L.marker([termData.antisolarPoint.lat, termData.antisolarPoint.lng + lngOffset], {
            icon: moonIcon,
            interactive: false,
            zIndexOffset: 40,
          }).addTo(solarMarkersGroupRef.current!);
        });
      }

      if (nightLightsGroupRef.current) {
        nightLightsGroupRef.current.clearLayers();

        prominentCities.forEach((city) => {
          const isDay = isCoordinateDaytime(city.lat, city.lng, targetDt);
          [-360, 0, 360].forEach((offset) => {
            const lightMarker = L.circleMarker([city.lat, city.lng + offset], {
              radius: city.population > 3000000 ? 3.5 : 2.5,
              fillColor: isDay ? "#94a3b8" : "#fde047",
              fillOpacity: isDay ? 0.28 : 0.9,
              color: isDay ? "#64748b" : "#fbbf24",
              weight: 1,
              opacity: isDay ? 0.3 : 0.75,
              className: isDay ? "cursor-pointer" : "night-city-dot cursor-pointer",
            });

            lightMarker.on("click", (e) => {
              L.DomEvent.stopPropagation(e);
              if (onSelectPlace) {
                const placeObj: Place = {
                  id: `city-${city.slug}`,
                  name: city.name,
                  slug: city.slug,
                  type: "city",
                  countryName: city.country,
                  countrySlug: city.countrySlug,
                  countryIso: city.countryIso,
                  lat: city.lat,
                  lng: city.lng,
                  timezone: city.timezone,
                  population: city.population,
                };
                onSelectPlace(placeObj);
              }
            });

            nightLightsGroupRef.current?.addLayer(lightMarker);
          });
        });
      }
    }

    updateDayNightRef.current = updateDayNight;

    let cancelled = false;
    map.whenReady(() => {
      if (!cancelled) {
        updateDayNight();
        updateLabels();
      }
    });

    const interval = setInterval(() => {
      updateDayNight();
      updateLabels();
    }, 60000);

    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, [mapReady, prominentCities, onSelectPlace, updateLabels, timeOffsetMinutes]);

  const lastCameraKeyRef = useRef<string>("");

  // 3. Render Markers for Place A & Place B, curved Great-Circle line, and fly-to
  useEffect(() => {
    const map = mapReady;
    if (!map || !markersGroupRef.current) return;
    const markersGroup = markersGroupRef.current;

    markersGroup.clearLayers();

    if (flightPathLayerRef.current) {
      map.removeLayer(flightPathLayerRef.current);
      flightPathLayerRef.current = null;
    }

    // Update labels whenever placeA or placeB changes
    updateLabels();

    const boundsLatLngs: L.LatLngExpression[] = [];
    const targetDt = DateTime.now().plus({ minutes: timeOffsetMinutes });

    // Place A Marker
    if (placeA) {
      const timeInfoA = getPlaceTimeInfo(placeA.timezone, placeA.lat, placeA.lng, targetDt);
      const iconA = L.divIcon({
        className: "custom-selected-marker",
        html: `
          <div class="relative flex flex-col items-center cursor-pointer" style="transform: translate(-50%, -100%);">
            <div class="px-2.5 py-1 rounded-full bg-neutral-900 text-white text-[11px] font-semibold shadow-md whitespace-nowrap mb-1">
              ${placeA.name} · ${timeInfoA.formattedTime}
            </div>
            <div class="w-7 h-7 rounded-full bg-[#E85D4E] text-white flex items-center justify-center font-bold text-xs shadow-lg border-2 border-white">
              A
            </div>
          </div>
        `,
        iconSize: [0, 0],
        iconAnchor: [0, 0],
      });

      const markerA = L.marker([placeA.lat, placeA.lng], { icon: iconA, zIndexOffset: 1000 });
      markersGroup.addLayer(markerA);
      boundsLatLngs.push([placeA.lat, placeA.lng]);
    }

    // Place B Marker
    if (placeB) {
      const timeInfoB = getPlaceTimeInfo(placeB.timezone, placeB.lat, placeB.lng, targetDt);
      const iconB = L.divIcon({
        className: "custom-selected-marker",
        html: `
          <div class="relative flex flex-col items-center cursor-pointer" style="transform: translate(-50%, -100%);">
            <div class="px-2.5 py-1 rounded-full bg-neutral-900 text-white text-[11px] font-semibold shadow-md whitespace-nowrap mb-1">
              ${placeB.name} · ${timeInfoB.formattedTime}
            </div>
            <div class="w-7 h-7 rounded-full bg-[#E85D4E] text-white flex items-center justify-center font-bold text-xs shadow-lg border-2 border-white">
              B
            </div>
          </div>
        `,
        iconSize: [0, 0],
        iconAnchor: [0, 0],
      });

      const markerB = L.marker([placeB.lat, placeB.lng], { icon: iconB, zIndexOffset: 1000 });
      markersGroup.addLayer(markerB);
      boundsLatLngs.push([placeB.lat, placeB.lng]);
    }

    // Great-Circle Curved Route Line if both places exist
    const cameraKey = `${placeA?.slug || ""}|${placeB?.slug || ""}`;
    const shouldMoveCamera = lastCameraKeyRef.current !== cameraKey;
    if (shouldMoveCamera) {
      lastCameraKeyRef.current = cameraKey;
    }

    if (placeA && placeB) {
      const arcPoints = getGreatCircleArc(
        placeA.lat,
        placeA.lng,
        placeB.lat,
        placeB.lng,
        80
      );

      const path = L.polyline(arcPoints, {
        color: "#E85D4E",
        weight: 3,
        opacity: 0.9,
        lineCap: "round",
      }).addTo(map);

      flightPathLayerRef.current = path;

      if (shouldMoveCamera) {
        try {
          map.fitBounds(L.latLngBounds(boundsLatLngs), {
            padding: [60, 60],
            maxZoom: 6,
            animate: true,
          });
        } catch {
          try {
            map.setView([placeA.lat, placeA.lng], 4);
          } catch {
            // Ignore if map pane position not ready
          }
        }
      }
    } else if (placeA && !placeB && shouldMoveCamera) {
      // Single place: fly to it smoothly with safety check
      try {
        if (typeof map.flyTo === "function") {
          map.flyTo([placeA.lat, placeA.lng], 4, { animate: true, duration: 1.2 });
        } else {
          map.setView([placeA.lat, placeA.lng], 4);
        }
      } catch {
        try {
          map.setView([placeA.lat, placeA.lng], 4);
        } catch {
          // Ignore if map pane position not ready
        }
      }
    }
  }, [mapReady, placeA, placeB, updateLabels, timeOffsetMinutes]);

  return (
    <div className={`relative overflow-hidden ${className}`}>
      <div ref={mapContainerRef} className="w-full h-full min-h-[450px]" />
    </div>
  );
}
