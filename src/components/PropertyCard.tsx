"use client";

import React, { useState } from "react";
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Heart,
  MapPin,
  Share2,
} from "lucide-react";
import { Property } from "@/lib/types";
import { formatNaira, formatPeriodLabel, getPropertyShareUrl } from "@/lib/storage";

const BELA_WHATSAPP_NUMBER = "2348012345678"; // ← update to your real number

function getPropertyWhatsAppUrl(property: Property): string {
  const shareUrl = getPropertyShareUrl(property.id);
  const text = encodeURIComponent(
    `Hi Bela Homes! I'm interested in this property:\n\n*${property.title}*\n📍 ${property.neighborhood}, ${property.city}\n💰 ${formatNaira(property.price)}${property.pricePeriod !== "sale" ? `/${property.pricePeriod}` : ""}\n🔗 ${shareUrl}\n\nPlease provide more details.`
  );
  return `https://wa.me/${BELA_WHATSAPP_NUMBER}?text=${text}`;
}

interface PropertyCardProps {
  property: Property;
  isSaved: boolean;
  isHighlighted?: boolean;
  onSelect: (property: Property) => void;
  onToggleSave: (propertyId: string) => void;
  onShare: (propertyId: string) => void;
  onFocusMap?: (property: Property) => void;
}

export function PropertyCard({
  property,
  isSaved,
  isHighlighted = false,
  onSelect,
  onToggleSave,
  onShare,
  onFocusMap,
}: PropertyCardProps) {
  const [imgIndex, setImgIndex] = useState(0);
  const images = property.images.length > 0 ? property.images : [];
  const totalImages = images.length;

  const handlePrev = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (totalImages <= 1) return;
    setImgIndex((prev) => (prev - 1 + totalImages) % totalImages);
  };

  const handleNext = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (totalImages <= 1) return;
    setImgIndex((prev) => (prev + 1) % totalImages);
  };

  return (
    <article
      onClick={() => onSelect(property)}
      className={`group cursor-pointer rounded-2xl bg-card border transition-all duration-200 overflow-hidden ${
        isHighlighted
          ? "border-accent shadow-[0_8px_24px_rgba(13,122,95,0.16)]"
          : "border-line shadow-[0_2px_10px_rgba(0,0,0,0.06)] hover:shadow-[0_10px_28px_rgba(0,0,0,0.12)]"
      }`}
    >
      {/* 16:10 Image Carousel */}
      <div className="relative aspect-[16/10] w-full bg-subtle overflow-hidden">
        {totalImages > 0 ? (
          <img
            src={images[imgIndex]}
            alt={property.title}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
            loading="lazy"
          />
        ) : (
          <div className="h-full w-full flex items-center justify-center text-[14px] text-muted">
            No photo available
          </div>
        )}

        {/* Top Badges (strictly >= 14px text) */}
        <div className="absolute top-3 left-3 right-16 flex flex-wrap items-center gap-2 pointer-events-none">
          <span className="inline-flex items-center px-3 py-1 rounded-full bg-card/95 text-ink text-[14px] font-semibold shadow-sm">
            {property.listingType === "rent" ? "For Rent" : "For Sale"}
          </span>

          {property.verificationStatus === "verified" && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-card/95 text-accent text-[14px] font-semibold shadow-sm">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              Verified
            </span>
          )}

          {property.availability !== "Available" && (
            <span className="inline-flex items-center px-3 py-1 rounded-full bg-primary text-primary-fg text-[14px] font-semibold">
              {property.availability}
            </span>
          )}
        </div>

        {/* One-tap Save Button (min 44x44px touch target) */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleSave(property.id);
          }}
          aria-label={isSaved ? "Remove from saved" : "Save property"}
          className="absolute top-2.5 right-2.5 w-11 h-11 rounded-full bg-card/95 border border-line flex items-center justify-center text-ink shadow-sm transition-transform active:scale-90 hover:bg-card"
        >
          <Heart
            className={`w-5 h-5 transition-colors ${
              isSaved ? "fill-accent text-accent" : "text-ink"
            }`}
          />
        </button>

        {/* Carousel Arrows */}
        {totalImages > 1 && (
          <>
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous photo"
              className="absolute left-2.5 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-card/90 border border-line flex items-center justify-center text-ink opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={handleNext}
              aria-label="Next photo"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-card/90 border border-line flex items-center justify-center text-ink opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity"
            >
              <ChevronRight className="w-5 h-5" />
            </button>

            {/* Carousel Dots */}
            <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/60">
              {images.map((_, idx) => (
                <span
                  key={idx}
                  className={`h-1.5 rounded-full transition-all ${
                    idx === imgIndex ? "w-4 bg-white" : "w-1.5 bg-white/55"
                  }`}
                />
              ))}
            </div>
          </>
        )}
      </div>

      {/* Card Content */}
      <div className="p-4 sm:p-5 space-y-2.5">
        <div className="flex items-baseline justify-between gap-3">
          <div className="font-mono tabular-nums text-[20px] sm:text-[22px] font-bold text-ink tracking-tight">
            <span className="text-accent">{formatNaira(property.price)}</span>
            {property.pricePeriod !== "sale" && (
              <span className="text-[14px] font-sans font-medium text-muted ml-1">
                {formatPeriodLabel(property.pricePeriod)}
              </span>
            )}
          </div>
          <span className="text-[14px] font-medium text-muted shrink-0">
            {property.category}
          </span>
        </div>

        <h3 className="text-[18px] sm:text-[20px] font-semibold text-ink leading-snug line-clamp-1">
          {property.title}
        </h3>

        <div className="flex items-center gap-1.5 text-[14px] text-muted">
          <MapPin className="w-4 h-4 shrink-0 text-muted" />
          <span className="truncate">
            {property.neighborhood}, {property.city}
          </span>
        </div>

        <p className="text-[14px] font-medium text-muted">
          {property.bedrooms} {property.bedrooms === 1 ? "Bed" : "Beds"} •{" "}
          {property.bathrooms} {property.bathrooms === 1 ? "Bath" : "Baths"} •{" "}
          {property.areaSqft.toLocaleString("en-NG")} sqft
        </p>

        {/* Clean Action Row (44px+ touch targets) */}
        <div className="pt-2 border-t border-line flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onSelect(property);
            }}
            className="min-h-[44px] px-4 rounded-xl bg-primary text-primary-fg text-[14px] font-semibold hover:bg-primary/90 transition-colors"
          >
            View Home
          </button>

          <div className="flex items-center gap-2">
            {/* WhatsApp Button */}
            <a
              href={getPropertyWhatsAppUrl(property)}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              aria-label="Enquire on WhatsApp"
              title="Enquire on WhatsApp"
              className="min-h-[44px] min-w-[44px] px-3 rounded-xl border border-line bg-card text-accent text-[14px] font-semibold flex items-center justify-center gap-1.5 hover:bg-accent/10 hover:border-accent/40 transition-colors"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="currentColor"
                className="w-4 h-4 shrink-0"
              >
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z" />
                <path d="M12 0C5.373 0 0 5.373 0 12c0 2.127.558 4.126 1.533 5.86L.057 23.526a.75.75 0 00.918.918l5.666-1.476A11.95 11.95 0 0012 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 21.75a9.717 9.717 0 01-4.953-1.354l-.355-.21-3.695.962.983-3.595-.23-.37A9.712 9.712 0 012.25 12C2.25 6.615 6.615 2.25 12 2.25S21.75 6.615 21.75 12 17.385 21.75 12 21.75z" />
              </svg>
              <span className="hidden sm:inline">WhatsApp</span>
            </a>

            {onFocusMap && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onFocusMap(property);
                }}
                aria-label="Show on map"
                className="min-h-[44px] min-w-[44px] px-3 rounded-xl border border-line bg-card text-ink text-[14px] font-semibold flex items-center justify-center gap-1.5 hover:bg-subtle transition-colors"
              >
                <MapPin className="w-4 h-4" />
                <span className="hidden sm:inline">Map</span>
              </button>
            )}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onShare(property.id);
              }}
              aria-label="Share exact property link"
              className="min-h-[44px] min-w-[44px] px-3 rounded-xl border border-line bg-card text-ink text-[14px] font-semibold flex items-center justify-center gap-1.5 hover:bg-subtle transition-colors"
            >
              <Share2 className="w-4 h-4" />
              <span className="hidden sm:inline">Share</span>
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}

export function PropertyCardSkeleton() {
  return (
    <div className="rounded-2xl bg-card border border-line overflow-hidden animate-pulse">
      <div className="aspect-[16/10] w-full bg-line" />
      <div className="p-4 sm:p-5 space-y-3">
        <div className="h-6 w-36 rounded-lg bg-line" />
        <div className="h-5 w-3/4 rounded-lg bg-line" />
        <div className="h-4 w-1/2 rounded-lg bg-subtle" />
        <div className="h-4 w-2/3 rounded-lg bg-subtle" />
        <div className="pt-2 border-t border-line flex justify-between">
          <div className="h-11 w-28 rounded-xl bg-line" />
          <div className="h-11 w-20 rounded-xl bg-subtle" />
        </div>
      </div>
    </div>
  );
}
