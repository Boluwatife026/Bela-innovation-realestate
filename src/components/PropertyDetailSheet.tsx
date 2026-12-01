"use client";

import React, { useState } from "react";
import {
  BedDouble,
  Bath,
  Car,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Copy,
  Dumbbell,
  ExternalLink,
  Heart,
  Lock,
  MapPin,
  Maximize2,
  MessageSquare,
  Navigation,
  Share2,
  ShieldCheck,
  Trees,
  Waves,
  Wifi,
  X,
  Zap,
} from "lucide-react";
import { Property } from "@/lib/types";
import {
  formatNaira,
  formatPeriodLabel,
  getDirectionsLinks,
  getPropertyShareUrl,
} from "@/lib/storage";

const BELA_WHATSAPP_NUMBER = "2348012345678"; // ← update to your real number

function getPropertyWhatsAppUrl(property: Property): string {
  const shareUrl = getPropertyShareUrl(property.id);
  const text = encodeURIComponent(
    `Hi Bela Homes! I'm interested in this property:\n\n*${property.title}*\n📍 ${property.neighborhood}, ${property.city}\n💰 ${formatNaira(property.price)}${property.pricePeriod !== "sale" ? `/${property.pricePeriod}` : ""}\n🔗 ${shareUrl}\n\nPlease provide more details.`
  );
  return `https://wa.me/${BELA_WHATSAPP_NUMBER}?text=${text}`;
}

interface PropertyDetailSheetProps {
  property: Property | null;
  isSaved: boolean;
  onClose: () => void;
  onToggleSave: (propertyId: string) => void;
  onCopyShare: (propertyId: string) => void;
  onCopyText: (value: string, message: string) => void;
  onBookInspection: (property: Property) => void;
}

function renderAmenityIcon(label: string) {
  const lower = label.toLowerCase();
  if (lower.includes("power") || lower.includes("solar"))
    return <Zap className="w-5 h-5 text-[#0D7A5F]" />;
  if (lower.includes("wi-fi") || lower.includes("wifi"))
    return <Wifi className="w-5 h-5 text-[#0D7A5F]" />;
  if (lower.includes("lock"))
    return <Lock className="w-5 h-5 text-[#0D7A5F]" />;
  if (lower.includes("pool") || lower.includes("lagoon"))
    return <Waves className="w-5 h-5 text-[#0D7A5F]" />;
  if (lower.includes("gym") || lower.includes("fitness"))
    return <Dumbbell className="w-5 h-5 text-[#0D7A5F]" />;
  if (lower.includes("parking"))
    return <Car className="w-5 h-5 text-[#0D7A5F]" />;
  if (lower.includes("garden"))
    return <Trees className="w-5 h-5 text-[#0D7A5F]" />;
  return <ShieldCheck className="w-5 h-5 text-[#0D7A5F]" />;
}

export function PropertyDetailSheet({
  property,
  isSaved,
  onClose,
  onToggleSave,
  onCopyShare,
  onCopyText,
  onBookInspection,
}: PropertyDetailSheetProps) {
  const [imgIdx, setImgIdx] = useState(0);

  if (!property) return null;

  const images = property.images.length > 0 ? property.images : [];
  const safeIndex = imgIdx >= images.length ? 0 : imgIdx;
  const dirs = getDirectionsLinks(property);
  const shareUrl = getPropertyShareUrl(property.id);
  const whatsappHref = `https://wa.me/?text=${encodeURIComponent(
    `Check out ${property.title} in ${property.neighborhood}, ${property.city} (${formatNaira(
      property.price
    )}) on Bela Homes & Innovations: ${shareUrl}`
  )}`;

  return (
    <div
      className="fixed inset-0 z-50 bg-[#111315]/55 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={property.title}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="animate-sheet-up w-full sm:max-w-3xl rounded-t-3xl sm:rounded-2xl bg-[#FFFFFF] border border-[#E5E7EB] shadow-2xl max-h-[94vh] flex flex-col overflow-hidden"
      >
        {/* Top Floating Controls over Gallery */}
        <div className="relative aspect-[16/10] sm:aspect-[16/8] w-full bg-[#F6F7F9] shrink-0 overflow-hidden">
          {images.length > 0 && (
            <img
              src={images[safeIndex]}
              alt={property.title}
              className="w-full h-full object-cover"
            />
          )}

          <div className="absolute top-3 left-3 right-3 flex items-center justify-between">
            <button
              type="button"
              onClick={onClose}
              aria-label="Close property details"
              className="w-11 h-11 rounded-full bg-[#FFFFFF]/95 border border-[#E5E7EB] flex items-center justify-center text-[#111315] shadow-sm"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onCopyShare(property.id)}
                aria-label="Share property link"
                className="w-11 h-11 rounded-full bg-[#FFFFFF]/95 border border-[#E5E7EB] flex items-center justify-center text-[#111315] shadow-sm"
              >
                <Share2 className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={() => onToggleSave(property.id)}
                aria-label="Save property"
                className="w-11 h-11 rounded-full bg-[#FFFFFF]/95 border border-[#E5E7EB] flex items-center justify-center text-[#111315] shadow-sm"
              >
                <Heart
                  className={`w-5 h-5 ${
                    isSaved ? "fill-[#0D7A5F] text-[#0D7A5F]" : "text-[#111315]"
                  }`}
                />
              </button>
            </div>
          </div>

          {images.length > 1 && (
            <>
              <button
                type="button"
                onClick={() =>
                  setImgIdx((safeIndex - 1 + images.length) % images.length)
                }
                aria-label="Previous photo"
                className="absolute left-3 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-[#FFFFFF]/90 border border-[#E5E7EB] flex items-center justify-center text-[#111315]"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={() => setImgIdx((safeIndex + 1) % images.length)}
                aria-label="Next photo"
                className="absolute right-3 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-[#FFFFFF]/90 border border-[#E5E7EB] flex items-center justify-center text-[#111315]"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
              <span className="absolute bottom-3 right-3 px-3 py-1 rounded-full bg-[#111315]/75 text-[#FFFFFF] text-[14px] font-medium">
                {safeIndex + 1} / {images.length}
              </span>
            </>
          )}
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-6">
          {/* Header Meta */}
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-3 py-1 rounded-full bg-[#F6F7F9] border border-[#E5E7EB] text-[14px] font-semibold text-[#111315]">
                {property.listingType === "rent" ? "For Rent" : "For Sale"}
              </span>
              <span className="px-3 py-1 rounded-full bg-[#F6F7F9] border border-[#E5E7EB] text-[14px] font-semibold text-[#111315]">
                {property.availability}
              </span>
              {property.verificationStatus === "verified" ? (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#0D7A5F]/10 text-[#0D7A5F] text-[14px] font-semibold">
                  <CheckCircle2 className="w-4 h-4" />
                  Bela Verified
                </span>
              ) : (
                <span className="px-3 py-1 rounded-full bg-[#F6F7F9] border border-[#E5E7EB] text-[14px] font-semibold text-[#5E6470]">
                  Pending Verification
                </span>
              )}
              <span className="text-[14px] font-mono text-[#5E6470]">
                {property.id}
              </span>
            </div>

            <h2 className="text-[22px] sm:text-[24px] font-bold tracking-[-0.02em] text-[#111315]">
              {property.title}
            </h2>

            <p className="text-[16px] text-[#5E6470] flex items-center gap-1.5">
              <MapPin className="w-5 h-5 shrink-0 text-[#5E6470]" />
              {property.address}
            </p>
          </div>

          {/* Key Specs Strip */}
          <div className="grid grid-cols-3 gap-3 p-4 rounded-2xl bg-[#F6F7F9] border border-[#E5E7EB]">
            <div className="flex items-center gap-2.5">
              <BedDouble className="w-5 h-5 text-[#111315] shrink-0" />
              <div>
                <div className="text-[16px] font-semibold text-[#111315]">
                  {property.bedrooms}
                </div>
                <div className="text-[14px] text-[#5E6470]">Bedrooms</div>
              </div>
            </div>
            <div className="flex items-center gap-2.5">
              <Bath className="w-5 h-5 text-[#111315] shrink-0" />
              <div>
                <div className="text-[16px] font-semibold text-[#111315]">
                  {property.bathrooms}
                </div>
                <div className="text-[14px] text-[#5E6470]">Bathrooms</div>
              </div>
            </div>
            <div className="flex items-center gap-2.5">
              <Maximize2 className="w-5 h-5 text-[#111315] shrink-0" />
              <div>
                <div className="text-[16px] font-semibold text-[#111315]">
                  {property.areaSqft.toLocaleString("en-NG")}
                </div>
                <div className="text-[14px] text-[#5E6470]">Sq Ft</div>
              </div>
            </div>
          </div>

          {/* Description */}
          <div className="space-y-2">
            <h3 className="text-[18px] font-semibold text-[#111315]">
              About this home
            </h3>
            <p className="text-[16px] text-[#5E6470] leading-[1.5]">
              {property.description}
            </p>
          </div>

          {/* Verified Landlord Card */}
          <div className="p-4 rounded-2xl bg-[#F6F7F9] border border-[#E5E7EB] flex items-start justify-between gap-3">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="text-[16px] font-semibold text-[#111315]">
                  {property.landlordName}
                </span>
                {property.landlordVerified && (
                  <span className="inline-flex items-center gap-1 text-[14px] font-semibold text-[#0D7A5F]">
                    <CheckCircle2 className="w-4 h-4" />
                    Verified Landlord
                  </span>
                )}
              </div>
              <p className="text-[14px] text-[#5E6470]">
                {property.verificationStatus === "verified"
                  ? `${property.verificationNote} (${property.verifiedBy})`
                  : property.verificationNote}
              </p>
            </div>
          </div>

          {/* Visual Amenity Grid */}
          <div className="space-y-3">
            <h3 className="text-[18px] font-semibold text-[#111315]">
              Amenities
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {property.amenities.map((item) => (
                <div
                  key={item}
                  className="p-3 rounded-xl bg-[#FFFFFF] border border-[#E5E7EB] flex items-center gap-2.5 text-[14px] font-medium text-[#111315]"
                >
                  {renderAmenityIcon(item)}
                  <span className="truncate">{item}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Neighborhood Location & Map Directions */}
          <div className="p-4 rounded-2xl bg-[#F6F7F9] border border-[#E5E7EB] space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="text-[18px] font-semibold text-[#111315]">
                  Location &amp; Directions
                </h3>
                <p className="text-[14px] text-[#5E6470] font-mono">
                  GPS: {dirs.coordsText}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onCopyText(dirs.coordsText, "GPS coordinates copied!")}
                className="min-h-[44px] px-3.5 rounded-xl border border-[#E5E7EB] bg-[#FFFFFF] text-[14px] font-semibold text-[#111315] inline-flex items-center gap-1.5 hover:bg-[#F6F7F9]"
              >
                <Copy className="w-4 h-4" />
                Copy GPS
              </button>
            </div>

            <div className="flex flex-wrap gap-2">
              <a
                href={dirs.googleDirections}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[44px] px-4 rounded-xl bg-[#111315] text-[#FFFFFF] text-[14px] font-semibold inline-flex items-center gap-2 hover:bg-[#111315]/90"
              >
                <Navigation className="w-4 h-4" />
                Google Maps Directions
              </a>
              <a
                href={dirs.openStreetMap}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[44px] px-4 rounded-xl border border-[#E5E7EB] bg-[#FFFFFF] text-[#111315] text-[14px] font-semibold inline-flex items-center gap-2 hover:bg-[#F6F7F9]"
              >
                <ExternalLink className="w-4 h-4" />
                OpenStreetMap
              </a>
            </div>
          </div>

          {/* Exact Shareable Property Link */}
          <div className="p-4 rounded-2xl bg-[#FFFFFF] border border-[#E5E7EB] space-y-3">
            <div>
              <h3 className="text-[18px] font-semibold text-[#111315]">
                Share Exact Property Link
              </h3>
              <p className="text-[14px] text-[#5E6470]">
                Anyone who opens this link jumps straight to {property.id}.
              </p>
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                readOnly
                value={shareUrl}
                aria-label="Exact share link"
                className="min-h-[44px] flex-1 px-3.5 rounded-xl border border-[#E5E7EB] bg-[#F6F7F9] text-[14px] text-[#111315] font-mono"
              />
              <button
                type="button"
                onClick={() => onCopyShare(property.id)}
                className="min-h-[44px] px-4 rounded-xl bg-[#111315] text-[#FFFFFF] text-[14px] font-semibold"
              >
                Copy
              </button>
            </div>
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[44px] px-4 rounded-xl border border-[#E5E7EB] bg-[#FFFFFF] text-[#111315] text-[14px] font-semibold inline-flex items-center gap-2 hover:bg-[#F6F7F9]"
            >
              <MessageSquare className="w-4 h-4" />
              Share via WhatsApp
            </a>
          </div>
        </div>

        {/* Sticky Bottom Booking Bar */}
        <div className="p-4 border-t border-[#E5E7EB] bg-[#FFFFFF] flex items-center justify-between gap-4 shrink-0">
          <div>
            <div className="font-mono tabular-nums text-[20px] sm:text-[22px] font-bold text-[#0D7A5F]">
              {formatNaira(property.price)}
            </div>
            <div className="text-[14px] text-[#5E6470]">
              {property.pricePeriod === "sale"
                ? "Asking Price"
                : `Rent ${formatPeriodLabel(property.pricePeriod)}`}
            </div>
          </div>

          <button
            type="button"
            onClick={() => onBookInspection(property)}
            className="min-h-[48px] px-6 rounded-xl bg-[#111315] text-[#FFFFFF] text-[16px] font-semibold hover:bg-[#111315]/90 transition-colors"
          >
            {property.listingType === "rent"
              ? "Book Inspection / Rent Now"
              : "Schedule Viewing"}
          </button>
        </div>
      </div>
    </div>
  );
}
