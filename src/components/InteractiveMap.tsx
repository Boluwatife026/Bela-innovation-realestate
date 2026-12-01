"use client";

import React, { useMemo, useState } from "react";
import {
  CheckCircle2,
  ExternalLink,
  MapPin,
  Navigation,
  Share2,
} from "lucide-react";
import { Property } from "@/lib/types";
import {
  formatCompactNaira,
  formatNaira,
  formatPeriodLabel,
  getDirectionsLinks,
} from "@/lib/storage";

interface InteractiveMapProps {
  properties: Property[];
  selectedPropertyId: string | null;
  onSelectPin: (property: Property) => void;
  onOpenDetail: (property: Property) => void;
  onShare: (propertyId: string) => void;
  cityFocus: "All" | "Lagos" | "Abuja";
  onChangeCityFocus: (city: "All" | "Lagos" | "Abuja") => void;
}

const CITY_BOUNDS = {
  Lagos: { minLat: 6.405, maxLat: 6.62, minLng: 3.31, maxLng: 3.53 },
  Abuja: { minLat: 9.01, maxLat: 9.12, minLng: 7.43, maxLng: 7.56 },
  All: { minLat: 6.25, maxLat: 9.25, minLng: 3.15, maxLng: 7.75 },
};

export function InteractiveMap({
  properties,
  selectedPropertyId,
  onSelectPin,
  onOpenDetail,
  onShare,
  cityFocus,
  onChangeCityFocus,
}: InteractiveMapProps) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const visibleProperties = useMemo(() => {
    if (cityFocus === "All") return properties;
    return properties.filter((p) => p.city === cityFocus);
  }, [properties, cityFocus]);

  const activeProperty = useMemo(() => {
    const id = selectedPropertyId || hoveredId;
    return properties.find((p) => p.id === id) || visibleProperties[0] || null;
  }, [properties, visibleProperties, selectedPropertyId, hoveredId]);

  const bounds = CITY_BOUNDS[cityFocus];

  const getPinPosition = (lat: number, lng: number) => {
    const x =
      10 +
      ((lng - bounds.minLng) / Math.max(0.01, bounds.maxLng - bounds.minLng)) *
        80;
    const y =
      84 -
      ((lat - bounds.minLat) / Math.max(0.01, bounds.maxLat - bounds.minLat)) *
        66;
    return {
      left: `${Math.max(8, Math.min(92, x))}%`,
      top: `${Math.max(14, Math.min(86, y))}%`,
    };
  };

  return (
    <div className="relative w-full h-full min-h-[460px] rounded-2xl border border-line bg-subtle overflow-hidden flex flex-col justify-between transition-colors">
      {/* Clean Uber-style Architectural Street Grid Background */}
      <svg
        className="absolute inset-0 w-full h-full pointer-events-none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <pattern
            id="bela-street-grid"
            width="48"
            height="48"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M 48 0 L 0 0 0 48"
              fill="none"
              stroke="var(--map-grid)"
              strokeWidth="1"
            />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="var(--map-bg)" />
        <rect width="100%" height="100%" fill="url(#bela-street-grid)" />
        {/* Arterial highway lines */}
        <path
          d="M -40 160 Q 180 120 420 210 T 920 170"
          fill="none"
          stroke="var(--map-road)"
          strokeWidth="10"
        />
        <path
          d="M 140 -20 Q 210 200 180 420 T 260 720"
          fill="none"
          stroke="var(--map-road)"
          strokeWidth="8"
        />
        <path
          d="M 440 -20 Q 490 220 460 520"
          fill="none"
          stroke="var(--map-road)"
          strokeWidth="7"
        />
        {/* Water / Green zone hint */}
        <path
          d="M 0 380 Q 240 340 460 400 T 980 370 L 980 700 L 0 700 Z"
          fill="var(--map-water)"
          opacity="0.7"
        />
      </svg>

      {/* Top City Switcher Bar inside Map */}
      <div className="relative z-10 p-3 flex items-center justify-between gap-2 pointer-events-none">
        <div className="pointer-events-auto inline-flex items-center gap-1 p-1 rounded-full bg-card border border-line shadow-sm">
          {(["All", "Lagos", "Abuja"] as const).map((city) => {
            const active = cityFocus === city;
            return (
              <button
                key={city}
                type="button"
                onClick={() => onChangeCityFocus(city)}
                className={`min-h-[38px] px-3.5 rounded-full text-[14px] font-semibold transition-colors ${
                  active
                    ? "bg-primary text-primary-fg"
                    : "text-muted hover:text-ink"
                }`}
              >
                {city}
              </button>
            );
          })}
        </div>

        <span className="px-3 py-1.5 rounded-full bg-card/95 border border-line text-[14px] font-medium text-muted">
          {visibleProperties.length} pins
        </span>
      </div>

      {/* Interactive Price Pins */}
      <div className="relative flex-1 w-full">
        {visibleProperties.map((prop) => {
          const pos = getPinPosition(prop.lat, prop.lng);
          const isSelected = activeProperty?.id === prop.id;
          return (
            <button
              key={prop.id}
              type="button"
              style={pos}
              onClick={() => onSelectPin(prop)}
              onMouseEnter={() => setHoveredId(prop.id)}
              onMouseLeave={() => setHoveredId(null)}
              className={`absolute -translate-x-1/2 -translate-y-1/2 min-h-[40px] px-3 py-1.5 rounded-full font-mono tabular-nums text-[14px] font-bold border shadow-md transition-all duration-150 ${
                isSelected
                  ? "z-20 bg-accent text-white border-white scale-110"
                  : "z-10 bg-card text-ink border-line hover:scale-105"
              }`}
            >
              {formatCompactNaira(prop.price)}
            </button>
          );
        })}
      </div>

      {/* Floating Bottom Property Preview Card (Uber-style) */}
      {activeProperty && (
        <div className="relative z-20 p-3">
          <div className="rounded-2xl bg-card border border-line p-3.5 shadow-[0_10px_28px_rgba(0,0,0,0.18)]">
            <div className="flex items-start gap-3">
              <img
                src={activeProperty.images[0]}
                alt={activeProperty.title}
                className="w-20 h-20 rounded-xl object-cover shrink-0 bg-subtle"
              />
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono tabular-nums text-[18px] font-bold text-accent">
                    {formatNaira(activeProperty.price)}
                    <span className="text-[14px] font-sans font-medium text-muted">
                      {formatPeriodLabel(activeProperty.pricePeriod)}
                    </span>
                  </span>
                  {activeProperty.verificationStatus === "verified" && (
                    <span className="inline-flex items-center gap-1 text-[14px] font-semibold text-accent">
                      <CheckCircle2 className="w-4 h-4" />
                      Verified
                    </span>
                  )}
                </div>
                <h4 className="text-[16px] font-semibold text-ink truncate mt-0.5">
                  {activeProperty.title}
                </h4>
                <p className="text-[14px] text-muted truncate flex items-center gap-1">
                  <MapPin className="w-4 h-4 shrink-0" />
                  {activeProperty.neighborhood}, {activeProperty.city}
                </p>
              </div>
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => onOpenDetail(activeProperty)}
                className="min-h-[44px] flex-1 px-4 rounded-xl bg-primary text-primary-fg text-[14px] font-semibold hover:bg-primary/90 transition-colors"
              >
                View Details
              </button>
              <a
                href={getDirectionsLinks(activeProperty).googleDirections}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[44px] px-3.5 rounded-xl border border-line bg-card text-ink text-[14px] font-semibold inline-flex items-center gap-1.5 hover:bg-subtle transition-colors"
              >
                <Navigation className="w-4 h-4" />
                Directions
              </a>
              <button
                type="button"
                onClick={() => onShare(activeProperty.id)}
                aria-label="Copy exact share link"
                className="min-h-[44px] min-w-[44px] rounded-xl border border-line bg-card text-ink flex items-center justify-center hover:bg-subtle transition-colors"
              >
                <Share2 className="w-4 h-4" />
              </button>
              <a
                href={getDirectionsLinks(activeProperty).openStreetMap}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="OpenStreetMap"
                className="min-h-[44px] min-w-[44px] rounded-xl border border-line bg-card text-ink flex items-center justify-center hover:bg-subtle transition-colors"
              >
                <ExternalLink className="w-4 h-4" />
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
