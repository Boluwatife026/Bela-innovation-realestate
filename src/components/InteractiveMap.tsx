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
    <div className="relative w-full h-full min-h-[460px] rounded-2xl border border-[#E5E7EB] bg-[#F6F7F9] overflow-hidden flex flex-col justify-between">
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
              stroke="#E5E7EB"
              strokeWidth="1"
            />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="#F6F7F9" />
        <rect width="100%" height="100%" fill="url(#bela-street-grid)" />
        {/* Arterial highway lines */}
        <path
          d="M -40 160 Q 180 120 420 210 T 920 170"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="10"
        />
        <path
          d="M 140 -20 Q 210 200 180 420 T 260 720"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="8"
        />
        <path
          d="M 440 -20 Q 490 220 460 520"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="7"
        />
        {/* Water / Green zone hint */}
        <path
          d="M 0 380 Q 240 340 460 400 T 980 370 L 980 700 L 0 700 Z"
          fill="#EBF1EF"
          opacity="0.7"
        />
      </svg>

      {/* Top City Switcher Bar inside Map */}
      <div className="relative z-10 p-3 flex items-center justify-between gap-2 pointer-events-none">
        <div className="pointer-events-auto inline-flex items-center gap-1 p-1 rounded-full bg-[#FFFFFF] border border-[#E5E7EB] shadow-sm">
          {(["All", "Lagos", "Abuja"] as const).map((city) => {
            const active = cityFocus === city;
            return (
              <button
                key={city}
                type="button"
                onClick={() => onChangeCityFocus(city)}
                className={`min-h-[38px] px-3.5 rounded-full text-[14px] font-semibold transition-colors ${
                  active
                    ? "bg-[#111315] text-[#FFFFFF]"
                    : "text-[#5E6470] hover:text-[#111315]"
                }`}
              >
                {city}
              </button>
            );
          })}
        </div>

        <span className="px-3 py-1.5 rounded-full bg-[#FFFFFF]/95 border border-[#E5E7EB] text-[14px] font-medium text-[#5E6470]">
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
                  ? "z-20 bg-[#0D7A5F] text-[#FFFFFF] border-[#FFFFFF] scale-110"
                  : "z-10 bg-[#FFFFFF] text-[#111315] border-[#E5E7EB] hover:scale-105"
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
          <div className="rounded-2xl bg-[#FFFFFF] border border-[#E5E7EB] p-3.5 shadow-[0_10px_28px_rgba(17,19,21,0.12)]">
            <div className="flex items-start gap-3">
              <img
                src={activeProperty.images[0]}
                alt={activeProperty.title}
                className="w-20 h-20 rounded-xl object-cover shrink-0 bg-[#F6F7F9]"
              />
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono tabular-nums text-[18px] font-bold text-[#0D7A5F]">
                    {formatNaira(activeProperty.price)}
                    <span className="text-[14px] font-sans font-medium text-[#5E6470]">
                      {formatPeriodLabel(activeProperty.pricePeriod)}
                    </span>
                  </span>
                  {activeProperty.verificationStatus === "verified" && (
                    <span className="inline-flex items-center gap-1 text-[14px] font-semibold text-[#0D7A5F]">
                      <CheckCircle2 className="w-4 h-4" />
                      Verified
                    </span>
                  )}
                </div>
                <h4 className="text-[16px] font-semibold text-[#111315] truncate mt-0.5">
                  {activeProperty.title}
                </h4>
                <p className="text-[14px] text-[#5E6470] truncate flex items-center gap-1">
                  <MapPin className="w-4 h-4 shrink-0" />
                  {activeProperty.neighborhood}, {activeProperty.city}
                </p>
              </div>
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => onOpenDetail(activeProperty)}
                className="min-h-[44px] flex-1 px-4 rounded-xl bg-[#111315] text-[#FFFFFF] text-[14px] font-semibold hover:bg-[#111315]/90"
              >
                View Details
              </button>
              <a
                href={getDirectionsLinks(activeProperty).googleDirections}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[44px] px-3.5 rounded-xl border border-[#E5E7EB] bg-[#FFFFFF] text-[#111315] text-[14px] font-semibold inline-flex items-center gap-1.5 hover:bg-[#F6F7F9]"
              >
                <Navigation className="w-4 h-4" />
                Directions
              </a>
              <button
                type="button"
                onClick={() => onShare(activeProperty.id)}
                aria-label="Copy exact share link"
                className="min-h-[44px] min-w-[44px] rounded-xl border border-[#E5E7EB] bg-[#FFFFFF] text-[#111315] flex items-center justify-center hover:bg-[#F6F7F9]"
              >
                <Share2 className="w-4 h-4" />
              </button>
              <a
                href={getDirectionsLinks(activeProperty).openStreetMap}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="OpenStreetMap"
                className="min-h-[44px] min-w-[44px] rounded-xl border border-[#E5E7EB] bg-[#FFFFFF] text-[#111315] flex items-center justify-center hover:bg-[#F6F7F9]"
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
