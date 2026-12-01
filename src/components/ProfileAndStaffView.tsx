"use client";

import React, { useState } from "react";
import {
  CheckCircle2,
  ClipboardList,
  Download,
  LogOut,
  MapPin,
  Plus,
  RotateCcw,
  Share2,
  Shield,
  Trash2,
  Upload,
  User,
  XCircle,
} from "lucide-react";
import {
  AuditLogEntry,
  AvailabilityStatus,
  ListingType,
  Property,
  PropertyCategory,
  UserRole,
  UserSession,
} from "@/lib/types";
import { formatNaira } from "@/lib/storage";

interface ProfileAndStaffViewProps {
  session: UserSession | null;
  properties: Property[];
  auditLogs: AuditLogEntry[];
  savedCount: number;
  onOpenAuth: (role: UserRole) => void;
  onLogout: () => void;
  onCreateOrUpdateProperty: (
    payload: Omit<Property, "id" | "createdAt" | "createdBy">,
    editId?: string
  ) => void;
  onVerifyDecision: (
    propertyId: string,
    decision: "verified" | "rejected",
    note: string
  ) => void;
  onChangeAvailability: (
    propertyId: string,
    status: AvailabilityStatus
  ) => void;
  onDeleteProperty: (propertyId: string) => void;
  onShareProperty: (propertyId: string) => void;
  onResetDemo: () => void;
}

const DISTRICT_PRESETS = [
  { label: "Lekki Ph 1", city: "Lagos" as const, neighborhood: "Lekki Phase 1", lat: 6.4474, lng: 3.4723 },
  { label: "Victoria Island", city: "Lagos" as const, neighborhood: "Victoria Island", lat: 6.4281, lng: 3.4219 },
  { label: "Ikoyi", city: "Lagos" as const, neighborhood: "Ikoyi", lat: 6.4549, lng: 3.4346 },
  { label: "Maitama", city: "Abuja" as const, neighborhood: "Maitama", lat: 9.0882, lng: 7.4934 },
  { label: "Wuse II", city: "Abuja" as const, neighborhood: "Wuse II", lat: 9.0765, lng: 7.476 },
];

export function ProfileAndStaffView({
  session,
  properties,
  auditLogs,
  savedCount,
  onOpenAuth,
  onLogout,
  onCreateOrUpdateProperty,
  onVerifyDecision,
  onChangeAvailability,
  onDeleteProperty,
  onShareProperty,
  onResetDemo,
}: ProfileAndStaffViewProps) {
  const isStaff = session?.role === "staff";

  const [staffSection, setStaffSection] = useState<"queue" | "post" | "audit">(
    "queue"
  );
  const [showListForm, setShowListForm] = useState(false);
  const [editingId, setEditingId] = useState<string | undefined>(undefined);

  // Listing Form State (tap-to-select pills + clean fields)
  const [title, setTitle] = useState("");
  const [listingType, setListingType] = useState<ListingType>("rent");
  const [category, setCategory] = useState<PropertyCategory>("Apartments");
  const [price, setPrice] = useState("12000000");
  const [city, setCity] = useState<"Lagos" | "Abuja">("Lagos");
  const [neighborhood, setNeighborhood] = useState("Lekki Phase 1");
  const [address, setAddress] = useState("");
  const [lat, setLat] = useState("6.4474");
  const [lng, setLng] = useState("3.4723");
  const [bedrooms, setBedrooms] = useState(2);
  const [bathrooms, setBathrooms] = useState(2);
  const [areaSqft, setAreaSqft] = useState("1450");
  const [imageUrl, setImageUrl] = useState(
    "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80"
  );
  const [uploadedDataUrl, setUploadedDataUrl] = useState("");
  const [amenitiesText, setAmenitiesText] = useState(
    "24/7 Power, Fibre Wi-Fi, Smart Lock, CCTV Security"
  );
  const [description, setDescription] = useState("");
  const [publishVerified, setPublishVerified] = useState(true);

  const pendingCount = properties.filter(
    (p) => p.verificationStatus === "pending"
  ).length;
  const verifiedCount = properties.filter(
    (p) => p.verificationStatus === "verified"
  ).length;
  const closedCount = properties.filter(
    (p) => p.availability === "Rented" || p.availability === "Sold"
  ).length;

  const startEdit = (prop: Property) => {
    setEditingId(prop.id);
    setTitle(prop.title);
    setListingType(prop.listingType);
    setCategory(prop.category);
    setPrice(String(prop.price));
    setCity(prop.city);
    setNeighborhood(prop.neighborhood);
    setAddress(prop.address);
    setLat(String(prop.lat));
    setLng(String(prop.lng));
    setBedrooms(prop.bedrooms);
    setBathrooms(prop.bathrooms);
    setAreaSqft(String(prop.areaSqft));
    setImageUrl(prop.images[0] || "");
    setUploadedDataUrl("");
    setAmenitiesText(prop.amenities.join(", "));
    setDescription(prop.description);
    setPublishVerified(prop.verificationStatus === "verified");
    setStaffSection("post");
    setShowListForm(true);
  };

  const resetForm = () => {
    setEditingId(undefined);
    setTitle("");
    setAddress("");
    setDescription("");
    setUploadedDataUrl("");
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setUploadedDataUrl(String(reader.result || ""));
    };
    reader.readAsDataURL(file);
  };

  const handleSubmitForm = (e: React.FormEvent) => {
    e.preventDefault();
    const numericPrice = Number(price) || 0;
    if (!title.trim() || !address.trim() || numericPrice <= 0) return;

    const verifyNow = isStaff && publishVerified;

    onCreateOrUpdateProperty(
      {
        title: title.trim(),
        listingType,
        category,
        price: numericPrice,
        pricePeriod: listingType === "sale" ? "sale" : "year",
        city,
        neighborhood: neighborhood.trim() || city,
        address: address.trim(),
        lat: Number(lat) || 6.4474,
        lng: Number(lng) || 3.4723,
        bedrooms,
        bathrooms,
        areaSqft: Number(areaSqft) || 1100,
        availability: "Available",
        verificationStatus: verifyNow ? "verified" : "pending",
        verifiedBy: verifyNow && session ? `${session.name} (${session.title})` : null,
        verifiedAt: verifyNow ? new Date().toISOString() : null,
        verificationNote: verifyNow
          ? "Verified & published by Bela staff."
          : "Submitted to Bela Homes verification queue.",
        images: [uploadedDataUrl || imageUrl].filter(Boolean),
        amenities: amenitiesText
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        description:
          description.trim() ||
          "Newly submitted property listing awaiting inspection.",
        landlordName: session?.name || "Property Owner",
        landlordVerified: verifyNow,
      },
      editingId
    );

    resetForm();
    setShowListForm(false);
    if (isStaff) setStaffSection("queue");
  };

  const handleExportCsv = () => {
    const headers = ["ID", "Timestamp", "Actor", "Role", "Action", "PropertyID", "Details"];
    const lines = [
      headers.join(","),
      ...auditLogs.map((l) =>
        [l.id, l.timestamp, l.actor, l.role, l.action, l.propertyId, l.details]
          .map((v) => `"${String(v || "").replace(/"/g, '""')}"`)
          .join(",")
      ),
    ];
    const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "bela-homes-audit-log.csv";
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="animate-page-in max-w-6xl mx-auto px-4 sm:px-6 py-5 pb-28 sm:pb-12 space-y-6">
      {/* Account & Dual Login Card */}
      <div className="rounded-2xl bg-card border border-line p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 text-[14px] font-semibold text-accent">
            {isStaff ? (
              <>
                <Shield className="w-4 h-4" />
                Staff Portal Active
              </>
            ) : (
              <>
                <User className="w-4 h-4" />
                {session ? "Client Account" : "Dual Portal Access"}
              </>
            )}
          </div>
          <h1 className="text-[22px] sm:text-[24px] font-bold tracking-[-0.02em] text-ink">
            {session ? session.name : "Sign in to Bela Homes"}
          </h1>
          <p className="text-[16px] text-muted">
            {session
              ? `${session.email} • ${session.title}`
              : "Choose User Login to save and rent homes, or Staff Login to verify and post properties."}
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          {!session ? (
            <>
              <button
                type="button"
                onClick={() => onOpenAuth("user")}
                className="min-h-[44px] px-4 rounded-xl border border-line bg-card text-ink text-[14px] font-semibold hover:bg-subtle"
              >
                User Login
              </button>
              <button
                type="button"
                onClick={() => onOpenAuth("staff")}
                className="min-h-[44px] px-4 rounded-xl bg-primary text-primary-fg text-[14px] font-semibold hover:bg-primary/90"
              >
                Staff Login
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => onOpenAuth(isStaff ? "user" : "staff")}
                className="min-h-[44px] px-4 rounded-xl border border-line bg-card text-ink text-[14px] font-semibold hover:bg-subtle"
              >
                Switch to {isStaff ? "User" : "Staff"}
              </button>
              <button
                type="button"
                onClick={onLogout}
                className="min-h-[44px] px-4 rounded-xl bg-primary text-primary-fg text-[14px] font-semibold inline-flex items-center gap-2"
              >
                <LogOut className="w-4 h-4" />
                Sign Out
              </button>
            </>
          )}
        </div>
      </div>

      {/* Client Quick Actions & List a Property */}
      {!isStaff && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="rounded-2xl bg-card border border-line p-5 space-y-2">
              <div className="text-[14px] font-medium text-muted">
                Saved Homes
              </div>
              <div className="font-mono text-[24px] font-bold text-ink">
                {savedCount}
              </div>
              <p className="text-[14px] text-muted">
                Ready to inspect or share via exact link.
              </p>
            </div>

            <div className="rounded-2xl bg-card border border-line p-5 flex flex-col justify-between gap-3">
              <div>
                <h2 className="text-[18px] font-semibold text-ink">
                  List a Property
                </h2>
                <p className="text-[14px] text-muted">
                  Submit your house or apartment for Bela staff verification.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowListForm(!showListForm)}
                className="min-h-[44px] px-4 rounded-xl bg-primary text-primary-fg text-[14px] font-semibold inline-flex items-center justify-center gap-2"
              >
                <Plus className="w-4 h-4" />
                {showListForm ? "Hide Form" : "List a Property"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Staff Portal Console */}
      {isStaff && (
        <div className="space-y-5">
          {/* KPI Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="rounded-2xl bg-card border border-line p-4">
              <div className="text-[14px] text-muted">Total Listings</div>
              <div className="font-mono text-[24px] font-bold text-ink mt-1">
                {properties.length}
              </div>
            </div>
            <div className="rounded-2xl bg-card border border-line p-4">
              <div className="text-[14px] text-muted">Verified Live</div>
              <div className="font-mono text-[24px] font-bold text-accent mt-1">
                {verifiedCount}
              </div>
            </div>
            <div className="rounded-2xl bg-card border border-line p-4">
              <div className="text-[14px] text-muted">Pending Review</div>
              <div className="font-mono text-[24px] font-bold text-ink mt-1">
                {pendingCount}
              </div>
            </div>
            <div className="rounded-2xl bg-card border border-line p-4">
              <div className="text-[14px] text-muted">Rented / Sold</div>
              <div className="font-mono text-[24px] font-bold text-muted mt-1">
                {closedCount}
              </div>
            </div>
          </div>

          {/* Staff Navigation Pills */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setStaffSection("queue")}
                className={`min-h-[44px] px-4 rounded-xl text-[14px] font-semibold border ${
                  staffSection === "queue"
                    ? "bg-primary text-primary-fg border-primary"
                    : "bg-card text-ink border-line"
                }`}
              >
                Verification Queue ({pendingCount})
              </button>
              <button
                type="button"
                onClick={() => {
                  resetForm();
                  setStaffSection("post");
                  setShowListForm(true);
                }}
                className={`min-h-[44px] px-4 rounded-xl text-[14px] font-semibold border inline-flex items-center gap-1.5 ${
                  staffSection === "post"
                    ? "bg-primary text-primary-fg border-primary"
                    : "bg-card text-ink border-line"
                }`}
              >
                <Plus className="w-4 h-4" />
                Post Property
              </button>
              <button
                type="button"
                onClick={() => setStaffSection("audit")}
                className={`min-h-[44px] px-4 rounded-xl text-[14px] font-semibold border inline-flex items-center gap-1.5 ${
                  staffSection === "audit"
                    ? "bg-primary text-primary-fg border-primary"
                    : "bg-card text-ink border-line"
                }`}
              >
                <ClipboardList className="w-4 h-4" />
                Audit Log ({auditLogs.length})
              </button>
            </div>

            <button
              type="button"
              onClick={onResetDemo}
              className="min-h-[44px] px-4 rounded-xl border border-line bg-card text-muted text-[14px] font-semibold inline-flex items-center gap-1.5 hover:text-ink"
            >
              <RotateCcw className="w-4 h-4" />
              Reset Demo
            </button>
          </div>

          {/* Staff Queue */}
          {staffSection === "queue" && (
            <div className="space-y-3">
              {properties.map((prop) => (
                <div
                  key={prop.id}
                  className="rounded-2xl bg-card border border-line p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                >
                  <div className="flex items-start gap-3.5 min-w-0">
                    <img
                      src={prop.images[0]}
                      alt={prop.title}
                      className="w-20 h-20 rounded-xl object-cover shrink-0 bg-subtle"
                    />
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[14px] font-mono text-muted">
                          {prop.id}
                        </span>
                        <span
                          className={`text-[14px] font-semibold ${
                            prop.verificationStatus === "verified"
                              ? "text-accent"
                              : prop.verificationStatus === "rejected"
                              ? "text-danger"
                              : "text-ink"
                          }`}
                        >
                          • {prop.verificationStatus.toUpperCase()}
                        </span>
                      </div>
                      <h3 className="text-[18px] font-semibold text-ink truncate">
                        {prop.title}
                      </h3>
                      <p className="text-[14px] text-muted">
                        {prop.neighborhood}, {prop.city} •{" "}
                        <span className="font-mono font-semibold text-ink">
                          {formatNaira(prop.price)}
                        </span>
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      aria-label={`Availability for ${prop.title}`}
                      value={prop.availability}
                      onChange={(e) =>
                        onChangeAvailability(
                          prop.id,
                          e.target.value as AvailabilityStatus
                        )
                      }
                      className="min-h-[44px] px-3 rounded-xl border border-line bg-subtle text-[14px] font-semibold text-ink"
                    >
                      <option value="Available">Available</option>
                      <option value="Rented">Rented</option>
                      <option value="Sold">Sold</option>
                    </select>

                    {prop.verificationStatus !== "verified" && (
                      <button
                        type="button"
                        onClick={() =>
                          onVerifyDecision(
                            prop.id,
                            "verified",
                            "Title, physical site & landlord verified."
                          )
                        }
                        className="min-h-[44px] px-4 rounded-xl bg-accent text-white text-[14px] font-semibold inline-flex items-center gap-1.5"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        Verify
                      </button>
                    )}

                    {prop.verificationStatus !== "rejected" && (
                      <button
                        type="button"
                        onClick={() =>
                          onVerifyDecision(
                            prop.id,
                            "rejected",
                            "Flagged during staff compliance review."
                          )
                        }
                        className="min-h-[44px] px-3.5 rounded-xl border border-line bg-card text-ink text-[14px] font-semibold inline-flex items-center gap-1.5 hover:bg-subtle"
                      >
                        <XCircle className="w-4 h-4" />
                        Reject
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => startEdit(prop)}
                      className="min-h-[44px] px-3.5 rounded-xl border border-line bg-card text-ink text-[14px] font-semibold hover:bg-subtle"
                    >
                      Edit
                    </button>

                    <button
                      type="button"
                      onClick={() => onShareProperty(prop.id)}
                      aria-label="Copy link"
                      className="min-h-[44px] min-w-[44px] rounded-xl border border-line bg-card text-ink flex items-center justify-center hover:bg-subtle"
                    >
                      <Share2 className="w-4 h-4" />
                    </button>

                    <button
                      type="button"
                      onClick={() => onDeleteProperty(prop.id)}
                      aria-label="Delete listing"
                      className="min-h-[44px] min-w-[44px] rounded-xl border border-line bg-card text-muted flex items-center justify-center hover:text-danger"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Audit Log */}
          {staffSection === "audit" && (
            <div className="rounded-2xl bg-card border border-line p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-[20px] font-semibold text-ink">
                    Staff Activity &amp; Audit Log
                  </h2>
                  <p className="text-[14px] text-muted">
                    Chronological verification, posting, and status history.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleExportCsv}
                  className="min-h-[44px] px-4 rounded-xl border border-line bg-card text-ink text-[14px] font-semibold inline-flex items-center gap-2 hover:bg-subtle"
                >
                  <Download className="w-4 h-4" />
                  Export CSV
                </button>
              </div>

              <div className="space-y-2.5">
                {auditLogs.map((log) => (
                  <div
                    key={log.id}
                    className="p-3.5 rounded-xl bg-subtle border border-line flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                  >
                    <div>
                      <div className="text-[14px] font-semibold text-ink">
                        {log.action} • {log.actor} ({log.propertyId})
                      </div>
                      <div className="text-[14px] text-muted">
                        {log.details}
                      </div>
                    </div>
                    <div className="text-[14px] font-mono text-muted shrink-0">
                      {new Date(log.timestamp).toLocaleDateString("en-NG")}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Property Submission / Edit Form (for Staff Post OR Client "List a Property") */}
      {(showListForm || (isStaff && staffSection === "post")) && (
        <form
          onSubmit={handleSubmitForm}
          className="rounded-2xl bg-card border border-line p-5 sm:p-6 space-y-5"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-[22px] font-bold tracking-[-0.02em] text-ink">
              {editingId ? `Edit ${editingId}` : "Post a Property"}
            </h2>
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="min-h-[44px] px-4 rounded-xl border border-line text-ink text-[14px] font-semibold"
              >
                Cancel Edit
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2 space-y-1.5">
              <label className="block text-[14px] font-semibold text-ink">
                Property Title
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Modern 3-Bed Smart Apartment in Lekki"
                className="min-h-[48px] w-full px-4 rounded-xl border border-line bg-card text-ink placeholder:text-muted text-[16px] focus:outline-none focus:border-ink"
              />
            </div>

            {/* Tap-to-select Rent/Sale Pills */}
            <div className="space-y-1.5">
              <label className="block text-[14px] font-semibold text-ink">
                Listing Type
              </label>
              <div className="grid grid-cols-2 gap-2">
                {(["rent", "sale"] as const).map((lt) => (
                  <button
                    key={lt}
                    type="button"
                    onClick={() => setListingType(lt)}
                    className={`min-h-[44px] rounded-xl text-[14px] font-semibold border ${
                      listingType === lt
                        ? "bg-primary text-primary-fg border-primary"
                        : "bg-card text-ink border-line"
                    }`}
                  >
                    {lt === "rent" ? "For Rent" : "For Sale"}
                  </button>
                ))}
              </div>
            </div>

            {/* Category Pills */}
            <div className="space-y-1.5">
              <label className="block text-[14px] font-semibold text-ink">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as PropertyCategory)}
                className="min-h-[44px] w-full px-3.5 rounded-xl border border-line bg-card text-ink text-[16px] focus:outline-none focus:border-ink"
              >
                <option value="Apartments">Apartments</option>
                <option value="Duplexes">Duplexes</option>
                <option value="Studios">Studios</option>
                <option value="Short-Let">Short-Let</option>
                <option value="Villas">Villas</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="block text-[14px] font-semibold text-ink">
                Price (NGN ₦)
              </label>
              <input
                type="number"
                required
                min={1000}
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="min-h-[48px] w-full px-4 rounded-xl border border-line bg-card text-ink font-mono text-[16px] focus:outline-none focus:border-ink"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-[14px] font-semibold text-ink">
                Area (Sq Ft)
              </label>
              <input
                type="number"
                min={100}
                value={areaSqft}
                onChange={(e) => setAreaSqft(e.target.value)}
                className="min-h-[48px] w-full px-4 rounded-xl border border-line bg-card text-ink font-mono text-[16px] focus:outline-none focus:border-ink"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-[14px] font-semibold text-ink">
                Bedrooms
              </label>
              <div className="grid grid-cols-5 gap-1.5">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setBedrooms(n)}
                    className={`min-h-[44px] rounded-xl text-[14px] font-semibold border ${
                      bedrooms === n
                        ? "bg-primary text-primary-fg border-primary"
                        : "bg-card text-ink border-line"
                    }`}
                  >
                    {n}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-[14px] font-semibold text-ink">
                Bathrooms
              </label>
              <div className="grid grid-cols-5 gap-1.5">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setBathrooms(n)}
                    className={`min-h-[44px] rounded-xl text-[14px] font-semibold border ${
                      bathrooms === n
                        ? "bg-primary text-primary-fg border-primary"
                        : "bg-card text-ink border-line"
                    }`}
                  >
                    {n}
                  </button>
                ))}
              </div>
            </div>

            {/* District GPS Presets */}
            <div className="sm:col-span-2 space-y-2">
              <label className="block text-[14px] font-semibold text-ink">
                Quick District &amp; GPS Coordinates
              </label>
              <div className="flex flex-wrap gap-2">
                {DISTRICT_PRESETS.map((d) => (
                  <button
                    key={d.label}
                    type="button"
                    onClick={() => {
                      setCity(d.city);
                      setNeighborhood(d.neighborhood);
                      setLat(String(d.lat));
                      setLng(String(d.lng));
                    }}
                    className="min-h-[40px] px-3.5 rounded-full border border-line bg-subtle text-[14px] font-medium text-ink inline-flex items-center gap-1.5 hover:border-ink"
                  >
                    <MapPin className="w-4 h-4 text-accent" />
                    {d.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-[14px] font-semibold text-ink">
                Neighborhood
              </label>
              <input
                type="text"
                required
                value={neighborhood}
                onChange={(e) => setNeighborhood(e.target.value)}
                className="min-h-[48px] w-full px-4 rounded-xl border border-line bg-card text-ink text-[16px] focus:outline-none focus:border-ink"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-[14px] font-semibold text-ink">
                Street Address
              </label>
              <input
                type="text"
                required
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Plot 14 Admiralty Way, Lekki Phase 1"
                className="min-h-[48px] w-full px-4 rounded-xl border border-line bg-card text-ink placeholder:text-muted text-[16px] focus:outline-none focus:border-ink"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-[14px] font-semibold text-ink">
                Latitude
              </label>
              <input
                type="text"
                value={lat}
                onChange={(e) => setLat(e.target.value)}
                className="min-h-[48px] w-full px-4 rounded-xl border border-line bg-card text-ink font-mono text-[16px] focus:outline-none focus:border-ink"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-[14px] font-semibold text-ink">
                Longitude
              </label>
              <input
                type="text"
                value={lng}
                onChange={(e) => setLng(e.target.value)}
                className="min-h-[48px] w-full px-4 rounded-xl border border-line bg-card text-ink font-mono text-[16px] focus:outline-none focus:border-ink"
              />
            </div>

            <div className="sm:col-span-2 space-y-2">
              <label className="block text-[14px] font-semibold text-ink">
                Photo URL or Device Upload
              </label>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="url"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  placeholder="https://images.unsplash.com/..."
                  className="min-h-[48px] flex-1 px-4 rounded-xl border border-line bg-card text-ink placeholder:text-muted text-[16px] focus:outline-none focus:border-ink"
                />
                <label className="min-h-[48px] px-4 rounded-xl border border-line bg-subtle text-[14px] font-semibold text-ink inline-flex items-center justify-center gap-2 cursor-pointer">
                  <Upload className="w-4 h-4" />
                  <span>{uploadedDataUrl ? "Photo Attached" : "Upload Photo"}</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            <div className="sm:col-span-2 space-y-1.5">
              <label className="block text-[14px] font-semibold text-ink">
                Amenities (comma-separated)
              </label>
              <input
                type="text"
                value={amenitiesText}
                onChange={(e) => setAmenitiesText(e.target.value)}
                className="min-h-[48px] w-full px-4 rounded-xl border border-line bg-card text-ink text-[16px] focus:outline-none focus:border-ink"
              />
            </div>

            <div className="sm:col-span-2 space-y-1.5">
              <label className="block text-[14px] font-semibold text-ink">
                Description
              </label>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Highlight architectural finishes, title documents, and nearby landmarks..."
                className="w-full p-4 rounded-xl border border-line bg-card text-ink placeholder:text-muted text-[16px] focus:outline-none focus:border-ink"
              />
            </div>

            {isStaff && (
              <div className="sm:col-span-2 flex items-center gap-3 p-3.5 rounded-xl bg-subtle border border-line">
                <input
                  id="staffVerifyCheck"
                  type="checkbox"
                  checked={publishVerified}
                  onChange={(e) => setPublishVerified(e.target.checked)}
                  className="w-5 h-5 accent-accent"
                />
                <label
                  htmlFor="staffVerifyCheck"
                  className="text-[14px] font-semibold text-ink cursor-pointer"
                >
                  Publish &amp; mark Bela Verified immediately
                </label>
              </div>
            )}
          </div>

          <button
            type="submit"
            className="min-h-[48px] w-full rounded-xl bg-primary text-primary-fg text-[16px] font-semibold hover:bg-primary/90"
          >
            {editingId
              ? "Save Property Changes"
              : isStaff
              ? "Publish Property"
              : "Submit for Bela Staff Verification"}
          </button>
        </form>
      )}
    </div>
  );
}
