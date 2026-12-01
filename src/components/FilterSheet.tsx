"use client";

import React from "react";
import { SlidersHorizontal, X } from "lucide-react";
import { FilterState } from "@/lib/types";
import { formatCompactNaira } from "@/lib/storage";

interface FilterSheetProps {
  open: boolean;
  filters: FilterState;
  matchCount: number;
  onChange: (next: FilterState) => void;
  onReset: () => void;
  onClose: () => void;
}

export function FilterSheet({
  open,
  filters,
  matchCount,
  onChange,
  onReset,
  onClose,
}: FilterSheetProps) {
  if (!open) return null;

  const maxCap = filters.listingType === "rent" ? 30_000_000 : 700_000_000;
  const stepSize = filters.listingType === "rent" ? 500_000 : 10_000_000;
  const effectivePrice = Math.min(filters.maxPrice, maxCap);

  return (
    <div
      className="fixed inset-0 z-50 bg-[#111315]/50 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Filter properties"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="animate-sheet-up w-full sm:max-w-lg rounded-t-3xl sm:rounded-2xl bg-[#FFFFFF] border border-[#E5E7EB] shadow-2xl max-h-[90vh] flex flex-col"
      >
        {/* Drag handle (mobile) + Header */}
        <div className="pt-3 pb-4 px-5 border-b border-[#E5E7EB]">
          <div className="mx-auto mb-3 h-1.5 w-12 rounded-full bg-[#E5E7EB] sm:hidden" />
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <SlidersHorizontal className="w-5 h-5 text-[#111315]" />
              <h2 className="text-[22px] font-bold tracking-[-0.02em] text-[#111315]">
                Filters
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close filters"
              className="w-11 h-11 rounded-full border border-[#E5E7EB] flex items-center justify-center text-[#111315] hover:bg-[#F6F7F9]"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="p-5 overflow-y-auto space-y-6">
          {/* Rent / Sale */}
          <div className="space-y-2.5">
            <label className="block text-[16px] font-semibold text-[#111315]">
              Listing Type
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  { id: "all", label: "All" },
                  { id: "rent", label: "For Rent" },
                  { id: "sale", label: "For Sale" },
                ] as const
              ).map((opt) => {
                const active = filters.listingType === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() =>
                      onChange({
                        ...filters,
                        listingType: opt.id,
                        maxPrice: opt.id === "rent" ? 30_000_000 : 700_000_000,
                      })
                    }
                    className={`min-h-[44px] rounded-xl text-[14px] font-semibold border transition-colors ${
                      active
                        ? "bg-[#111315] text-[#FFFFFF] border-[#111315]"
                        : "bg-[#FFFFFF] text-[#111315] border-[#E5E7EB] hover:bg-[#F6F7F9]"
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* City */}
          <div className="space-y-2.5">
            <label className="block text-[16px] font-semibold text-[#111315]">
              City
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(["All", "Lagos", "Abuja"] as const).map((city) => {
                const active = filters.city === city;
                return (
                  <button
                    key={city}
                    type="button"
                    onClick={() => onChange({ ...filters, city })}
                    className={`min-h-[44px] rounded-xl text-[14px] font-semibold border transition-colors ${
                      active
                        ? "bg-[#0D7A5F] text-[#FFFFFF] border-[#0D7A5F]"
                        : "bg-[#FFFFFF] text-[#111315] border-[#E5E7EB] hover:bg-[#F6F7F9]"
                    }`}
                  >
                    {city}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Interactive Price Range Slider */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label
                htmlFor="priceRangeSlider"
                className="text-[16px] font-semibold text-[#111315]"
              >
                Max Budget
              </label>
              <span className="font-mono tabular-nums text-[18px] font-bold text-[#0D7A5F]">
                {effectivePrice >= maxCap
                  ? `${formatCompactNaira(maxCap)}+`
                  : formatCompactNaira(effectivePrice)}
              </span>
            </div>
            <input
              id="priceRangeSlider"
              type="range"
              min={filters.listingType === "rent" ? 500_000 : 20_000_000}
              max={maxCap}
              step={stepSize}
              value={effectivePrice}
              onChange={(e) =>
                onChange({ ...filters, maxPrice: Number(e.target.value) })
              }
              className="w-full h-3 rounded-lg accent-[#111315] cursor-pointer"
            />
            <div className="flex justify-between text-[14px] text-[#5E6470]">
              <span>
                {filters.listingType === "rent" ? "₦500K" : "₦20M"}
              </span>
              <span>{formatCompactNaira(maxCap)}+</span>
            </div>
          </div>

          {/* Bedrooms Pill Selector */}
          <div className="space-y-2.5">
            <label className="block text-[16px] font-semibold text-[#111315]">
              Bedrooms
            </label>
            <div className="grid grid-cols-5 gap-2">
              {[0, 1, 2, 3, 4].map((beds) => {
                const active = filters.minBeds === beds;
                return (
                  <button
                    key={beds}
                    type="button"
                    onClick={() => onChange({ ...filters, minBeds: beds })}
                    className={`min-h-[44px] rounded-xl text-[14px] font-semibold border transition-colors ${
                      active
                        ? "bg-[#111315] text-[#FFFFFF] border-[#111315]"
                        : "bg-[#FFFFFF] text-[#111315] border-[#E5E7EB] hover:bg-[#F6F7F9]"
                    }`}
                  >
                    {beds === 0 ? "Any" : `${beds}+`}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Bathrooms Pill Selector */}
          <div className="space-y-2.5">
            <label className="block text-[16px] font-semibold text-[#111315]">
              Bathrooms
            </label>
            <div className="grid grid-cols-5 gap-2">
              {[0, 1, 2, 3, 4].map((baths) => {
                const active = filters.minBaths === baths;
                return (
                  <button
                    key={baths}
                    type="button"
                    onClick={() => onChange({ ...filters, minBaths: baths })}
                    className={`min-h-[44px] rounded-xl text-[14px] font-semibold border transition-colors ${
                      active
                        ? "bg-[#111315] text-[#FFFFFF] border-[#111315]"
                        : "bg-[#FFFFFF] text-[#111315] border-[#E5E7EB] hover:bg-[#F6F7F9]"
                    }`}
                  >
                    {baths === 0 ? "Any" : `${baths}+`}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Availability */}
          <div className="space-y-2.5">
            <label className="block text-[16px] font-semibold text-[#111315]">
              Availability
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {(["Available", "All", "Rented", "Sold"] as const).map((status) => {
                const active = filters.availability === status;
                return (
                  <button
                    key={status}
                    type="button"
                    onClick={() => onChange({ ...filters, availability: status })}
                    className={`min-h-[44px] rounded-xl text-[14px] font-semibold border transition-colors ${
                      active
                        ? "bg-[#111315] text-[#FFFFFF] border-[#111315]"
                        : "bg-[#FFFFFF] text-[#111315] border-[#E5E7EB] hover:bg-[#F6F7F9]"
                    }`}
                  >
                    {status}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Sticky Footer CTA */}
        <div className="p-4 border-t border-[#E5E7EB] bg-[#FFFFFF] flex items-center gap-3">
          <button
            type="button"
            onClick={onReset}
            className="min-h-[48px] px-5 rounded-xl border border-[#E5E7EB] text-[#111315] text-[16px] font-semibold hover:bg-[#F6F7F9]"
          >
            Reset
          </button>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[48px] flex-1 rounded-xl bg-[#111315] text-[#FFFFFF] text-[16px] font-semibold hover:bg-[#111315]/90"
          >
            Show {matchCount} {matchCount === 1 ? "Home" : "Homes"}
          </button>
        </div>
      </div>
    </div>
  );
}
