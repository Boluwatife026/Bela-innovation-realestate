"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Compass,
  Heart,
  List,
  Map as MapIcon,
  MessageSquare,
  Moon,
  Search,
  Shield,
  SlidersHorizontal,
  Sun,
  User,
} from "lucide-react";
import {
  AuditLogEntry,
  AvailabilityStatus,
  ChatThread,
  FilterState,
  Property,
  UserRole,
  UserSession,
} from "@/lib/types";
import {
  DEFAULT_ACCOUNTS,
  SEED_AUDIT_LOGS,
  SEED_PROPERTIES,
  SEED_THREADS,
} from "@/lib/data";
import {
  AppSkin,
  STORAGE_KEYS,
  getPropertyShareUrl,
  loadAccounts,
  loadAuditLogs,
  loadProperties,
  loadSavedIds,
  loadSession,
  loadSkin,
  loadThreads,
  safeSave,
  saveSkin,
} from "@/lib/storage";
import { api } from "@/lib/api";
import { PropertyCard, PropertyCardSkeleton } from "@/components/PropertyCard";
import { InteractiveMap } from "@/components/InteractiveMap";
import { FilterSheet } from "@/components/FilterSheet";
import { PropertyDetailSheet } from "@/components/PropertyDetailSheet";
import { AuthSheet } from "@/components/AuthSheet";
import { MessagesView } from "@/components/MessagesView";
import { ProfileAndStaffView } from "@/components/ProfileAndStaffView";

type AppTab = "explore" | "saved" | "messages" | "profile";

const CATEGORY_PILLS: FilterState["category"][] = [
  "All",
  "For Rent",
  "For Sale",
  "Apartments",
  "Duplexes",
  "Studios",
  "Short-Let",
  "Villas",
  "Verified",
];

const INITIAL_FILTERS: FilterState = {
  search: "",
  category: "All",
  listingType: "all",
  city: "All",
  maxPrice: 700_000_000,
  minBeds: 0,
  minBaths: 0,
  availability: "Available",
};

export default function BelaHomesMarketplacePage() {
  const [mounted, setMounted] = useState(false);
  const [isLoadingFeed, setIsLoadingFeed] = useState(true);

  const [properties, setProperties] = useState<Property[]>(SEED_PROPERTIES);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>(SEED_AUDIT_LOGS);
  const [savedIds, setSavedIds] = useState<string[]>(["BH-102"]);
  const [threads, setThreads] = useState<ChatThread[]>(SEED_THREADS);
  const [session, setSession] = useState<UserSession | null>(null);

  const [activeTab, setActiveTab] = useState<AppTab>("explore");
  const [mobileMode, setMobileMode] = useState<"list" | "map">("list");
  const [cityFocus, setCityFocus] = useState<"All" | "Lagos" | "Abuja">("All");
  const [selectedPinId, setSelectedPinId] = useState<string | null>("BH-101");
  const [detailProperty, setDetailProperty] = useState<Property | null>(null);
  const [activeThreadId, setActiveThreadId] = useState<string | null>(null);

  const [filters, setFilters] = useState<FilterState>(INITIAL_FILTERS);
  const [filterSheetOpen, setFilterSheetOpen] = useState(false);

  const [authSheetOpen, setAuthSheetOpen] = useState(false);
  const [authInitialRole, setAuthInitialRole] = useState<UserRole>("user");
  const [skin, setSkin] = useState<AppSkin>("white");
  const [backendReady, setBackendReady] = useState(false);

  const [toast, setToast] = useState<string | null>(null);

  const handleChangeSkin = (nextSkin: AppSkin) => {
    setSkin(nextSkin);
    saveSkin(nextSkin);
    if (typeof document !== "undefined") {
      document.documentElement.setAttribute("data-skin", nextSkin);
    }
  };

  const notify = (message: string) => {
    setToast(message);
    window.setTimeout(() => {
      setToast((prev) => (prev === message ? null : prev));
    }, 3000);
  };

  const syncFromBackend = async (currentUser: UserSession | null) => {
    const isStaffUser = currentUser?.role === "staff";
    const [propsRes, savedRes, threadsRes, auditRes] = await Promise.all([
      api.getProperties(isStaffUser),
      currentUser ? api.getSaved() : Promise.resolve(null),
      currentUser ? api.getThreads() : Promise.resolve(null),
      isStaffUser ? api.getAuditLogs() : Promise.resolve(null),
    ]);

    if (propsRes.ok && propsRes.data) {
      setProperties(propsRes.data.properties);
    }
    if (savedRes?.ok && savedRes.data) {
      setSavedIds(savedRes.data.savedIds);
    } else if (!currentUser) {
      setSavedIds([]);
    }
    if (threadsRes?.ok && threadsRes.data) {
      setThreads(threadsRes.data.threads);
    } else if (!currentUser) {
      setThreads([]);
    }
    if (auditRes?.ok && auditRes.data) {
      setAuditLogs(auditRes.data.auditLogs);
    }
  };

  useEffect(() => {
    const initialSkin = loadSkin();
    setSkin(initialSkin);
    document.documentElement.setAttribute("data-skin", initialSkin);

    const bootstrap = async () => {
      let loadedProps: Property[] = loadProperties();
      const health = await api.health();

      if (health.ok && health.data?.database === "connected") {
        setBackendReady(true);
        const meRes = await api.me();
        const activeUser = meRes.ok && meRes.data ? meRes.data.user : null;
        setSession(activeUser);

        const propsRes = await api.getProperties(activeUser?.role === "staff");
        if (propsRes.ok && propsRes.data) {
          loadedProps = propsRes.data.properties;
          setProperties(loadedProps);
        }
        await syncFromBackend(activeUser);
      } else {
        setBackendReady(false);
        setProperties(loadedProps);
        setAuditLogs(loadAuditLogs());
        setSavedIds(loadSavedIds());
        setThreads(loadThreads());
        setSession(loadSession());
      }

      setMounted(true);

      // Handle exact property deep link (?property=BH-102)
      try {
        const url = new URL(window.location.href);
        const deepId = url.searchParams.get("property");
        if (deepId) {
          const match = loadedProps.find(
            (p) => p.id.toLowerCase() === deepId.toLowerCase()
          );
          if (match) {
            setSelectedPinId(match.id);
            setDetailProperty(match);
          }
        }
      } catch {
        // Ignore malformed URL
      }

      setIsLoadingFeed(false);
    };

    void bootstrap();
  }, []);

  const switchTab = (tab: AppTab) => {
    if (tab === activeTab) return;
    setActiveTab(tab);
    setIsLoadingFeed(true);
    window.setTimeout(() => setIsLoadingFeed(false), 180);
  };

  const filteredProperties = useMemo(() => {
    const q = filters.search.trim().toLowerCase();
    return properties.filter((p) => {
      // Public explore only displays verified properties
      if (p.verificationStatus !== "verified") return false;

      if (filters.category === "For Rent" && p.listingType !== "rent") return false;
      if (filters.category === "For Sale" && p.listingType !== "sale") return false;
      if (
        ["Apartments", "Duplexes", "Studios", "Short-Let", "Villas"].includes(
          filters.category
        ) &&
        p.category !== filters.category
      ) {
        return false;
      }

      if (filters.listingType !== "all" && p.listingType !== filters.listingType) {
        return false;
      }
      if (filters.city !== "All" && p.city !== filters.city) return false;
      if (
        filters.availability !== "All" &&
        p.availability !== filters.availability
      ) {
        return false;
      }
      if (p.price > filters.maxPrice) return false;
      if (filters.minBeds > 0 && p.bedrooms < filters.minBeds) return false;
      if (filters.minBaths > 0 && p.bathrooms < filters.minBaths) return false;

      if (q) {
        const hay = `${p.id} ${p.title} ${p.neighborhood} ${p.city} ${p.address} ${p.category}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [properties, filters]);

  const savedProperties = useMemo(
    () => properties.filter((p) => savedIds.includes(p.id)),
    [properties, savedIds]
  );

  // ---------- Actions ----------
  const copyText = async (text: string, msg: string) => {
    try {
      await navigator.clipboard.writeText(text);
      notify(msg);
    } catch {
      notify(msg);
    }
  };

  const handleShareProperty = (propertyId: string) => {
    const url = getPropertyShareUrl(propertyId);
    copyText(url, `Copied exact share link for ${propertyId}!`);
  };

  const handleToggleSave = async (propertyId: string) => {
    if (backendReady) {
      if (!session) {
        setAuthInitialRole("user");
        setAuthSheetOpen(true);
        notify("Sign in to save homes to your shortlist");
        return;
      }
      const res = await api.toggleSaved(propertyId);
      if (res.ok && res.data) {
        setSavedIds(res.data.savedIds);
        notify(res.data.saved ? "Saved to your shortlist" : "Removed from Saved");
      } else {
        notify(res.error || "Unable to update saved list");
      }
      return;
    }

    setSavedIds((prev) => {
      const exists = prev.includes(propertyId);
      const next = exists
        ? prev.filter((id) => id !== propertyId)
        : [...prev, propertyId];
      safeSave(STORAGE_KEYS.saved, next);
      notify(exists ? "Removed from Saved" : "Saved to your shortlist");
      return next;
    });
  };

  const appendAudit = (
    actor: string,
    role: "Staff" | "User",
    action: string,
    propertyId: string,
    details: string
  ) => {
    const entry: AuditLogEntry = {
      id: `AUD-${Date.now()}`,
      timestamp: new Date().toISOString(),
      actor,
      role,
      action,
      propertyId,
      details,
    };
    setAuditLogs((prev) => {
      const next = [entry, ...prev];
      safeSave(STORAGE_KEYS.audit, next);
      return next;
    });
  };

  const handleLogin = async (email: string, password: string, role: UserRole) => {
    if (backendReady) {
      const res = await api.login(email, password, role);
      if (!res.ok || !res.data) {
        return { ok: false, error: res.error || "Invalid email or password." };
      }
      const nextSession = res.data.user;
      setSession(nextSession);
      await syncFromBackend(nextSession);
      if (nextSession.role === "staff") {
        setActiveTab("profile");
      }
      notify(`Signed in as ${nextSession.name}`);
      return { ok: true };
    }

    const cleanEmail = email.trim().toLowerCase();
    const accounts = loadAccounts();
    const match = accounts.find(
      (a) =>
        a.email.toLowerCase() === cleanEmail &&
        a.password === password &&
        a.role === role
    );
    if (!match) {
      return {
        ok: false,
        error:
          role === "staff"
            ? "Invalid staff credentials. Tap Fill Demo to test staff@belahomes.ng."
            : "Invalid client credentials. Tap Fill Demo to test client@belahomes.ng.",
      };
    }
    const nextSession: UserSession = {
      id: match.id,
      name: match.name,
      email: match.email,
      role: match.role,
      title: match.title,
      signedInAt: new Date().toISOString(),
    };
    setSession(nextSession);
    safeSave(STORAGE_KEYS.session, nextSession);
    if (nextSession.role === "staff") {
      appendAudit(
        nextSession.name,
        "Staff",
        "STAFF_LOGIN",
        "-",
        `${nextSession.name} signed into the Staff Portal.`
      );
      setActiveTab("profile");
    }
    notify(`Signed in as ${nextSession.name}`);
    return { ok: true };
  };

  const handleRegisterUser = async (name: string, email: string, password: string) => {
    if (backendReady) {
      const res = await api.register(name, email, password);
      if (!res.ok || !res.data) {
        return { ok: false, error: res.error || "Registration failed." };
      }
      const nextSession = res.data.user;
      setSession(nextSession);
      await syncFromBackend(nextSession);
      notify(`Welcome, ${nextSession.name}!`);
      return { ok: true };
    }

    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanName || !cleanEmail || password.length < 4) {
      return { ok: false, error: "Enter name, email, and a 4+ character password." };
    }
    const accounts = loadAccounts();
    if (accounts.some((a) => a.email.toLowerCase() === cleanEmail)) {
      return { ok: false, error: "An account with this email already exists." };
    }
    const newAcc = {
      id: `USR-${Date.now()}`,
      name: cleanName,
      email: cleanEmail,
      password,
      role: "user" as const,
      title: "Registered Client",
    };
    safeSave(STORAGE_KEYS.accounts, [...accounts, newAcc]);
    const nextSession: UserSession = {
      id: newAcc.id,
      name: newAcc.name,
      email: newAcc.email,
      role: "user",
      title: newAcc.title,
      signedInAt: new Date().toISOString(),
    };
    setSession(nextSession);
    safeSave(STORAGE_KEYS.session, nextSession);
    notify(`Welcome, ${newAcc.name}!`);
    return { ok: true };
  };

  const handleLogout = async () => {
    if (backendReady) {
      await api.logout();
      setSession(null);
      await syncFromBackend(null);
      notify("Signed out");
      return;
    }

    if (session?.role === "staff") {
      appendAudit(
        session.name,
        "Staff",
        "STAFF_LOGOUT",
        "-",
        `${session.name} signed out.`
      );
    }
    setSession(null);
    if (typeof window !== "undefined") {
      window.localStorage.removeItem(STORAGE_KEYS.session);
    }
    notify("Signed out");
  };

  const handleCreateOrUpdateProperty = async (
    payload: Omit<Property, "id" | "createdAt" | "createdBy">,
    editId?: string
  ) => {
    if (backendReady) {
      if (!session) {
        setAuthInitialRole("user");
        setAuthSheetOpen(true);
        notify("Please sign in to submit a property");
        return;
      }
      if (editId) {
        const res = await api.updateProperty(editId, payload);
        if (!res.ok) {
          notify(res.error || "Unable to update property");
          return;
        }
        await syncFromBackend(session);
        notify(`Updated ${editId}`);
        return;
      }
      const res = await api.createProperty({
        ...payload,
        publishVerified: payload.verificationStatus === "verified",
      });
      if (!res.ok || !res.data) {
        notify(res.error || "Unable to submit property");
        return;
      }
      await syncFromBackend(session);
      notify(
        res.data.property.verificationStatus === "verified"
          ? `Published & verified ${res.data.property.id}!`
          : `Submitted ${res.data.property.id} for Bela Staff verification.`
      );
      return;
    }

    const actorName = session?.name || "Client Submission";
    const actorRole = session?.role === "staff" ? "Staff" : "User";

    if (editId) {
      setProperties((prev) => {
        const next = prev.map((p) => (p.id === editId ? { ...p, ...payload } : p));
        safeSave(STORAGE_KEYS.properties, next);
        return next;
      });
      appendAudit(
        actorName,
        actorRole,
        "PROPERTY_EDITED",
        editId,
        `Updated ${payload.title} in ${payload.neighborhood}, ${payload.city}.`
      );
      notify(`Updated ${editId}`);
      return;
    }

    const nextNum =
      101 +
      properties.reduce((max, p) => {
        const n = Number(p.id.replace(/\D/g, "")) || 0;
        return Math.max(max, n - 100);
      }, 0);
    const newId = `BH-${nextNum}`;
    const newProp: Property = {
      id: newId,
      ...payload,
      createdAt: new Date().toISOString(),
      createdBy: actorName,
    };

    setProperties((prev) => {
      const next = [newProp, ...prev];
      safeSave(STORAGE_KEYS.properties, next);
      return next;
    });
    appendAudit(
      actorName,
      actorRole,
      payload.verificationStatus === "verified"
        ? "PROPERTY_POSTED_VERIFIED"
        : "PROPERTY_SUBMITTED",
      newId,
      `Posted ${payload.title} (${payload.neighborhood}, ${payload.city}).`
    );
    notify(
      payload.verificationStatus === "verified"
        ? `Published & verified ${newId}!`
        : `Submitted ${newId} for Bela Staff verification.`
    );
  };

  const handleVerifyDecision = async (
    propertyId: string,
    decision: "verified" | "rejected",
    note: string
  ) => {
    if (backendReady) {
      const res = await api.updateProperty(propertyId, {
        verificationStatus: decision,
        verificationNote: note,
      });
      if (!res.ok) {
        notify(res.error || "Action requires Staff privileges");
        return;
      }
      await syncFromBackend(session);
      notify(
        decision === "verified"
          ? `${propertyId} verified and live!`
          : `${propertyId} marked rejected.`
      );
      return;
    }

    const verifier = session
      ? `${session.name} (${session.title})`
      : "Bela Staff";
    setProperties((prev) => {
      const next = prev.map((p) =>
        p.id === propertyId
          ? {
              ...p,
              verificationStatus: decision,
              landlordVerified: decision === "verified",
              verifiedBy: decision === "verified" ? verifier : null,
              verifiedAt: decision === "verified" ? new Date().toISOString() : null,
              verificationNote: note,
            }
          : p
      );
      safeSave(STORAGE_KEYS.properties, next);
      return next;
    });
    appendAudit(
      session?.name || "Staff",
      "Staff",
      decision === "verified" ? "PROPERTY_VERIFIED" : "PROPERTY_REJECTED",
      propertyId,
      `${decision === "verified" ? "Verified & published" : "Rejected"} ${propertyId}: ${note}`
    );
    notify(
      decision === "verified"
        ? `${propertyId} verified and live!`
        : `${propertyId} marked rejected.`
    );
  };

  const handleChangeAvailability = async (
    propertyId: string,
    status: AvailabilityStatus
  ) => {
    if (backendReady) {
      const res = await api.updateProperty(propertyId, { availability: status });
      if (!res.ok) {
        notify(res.error || "Unable to update availability");
        return;
      }
      await syncFromBackend(session);
      notify(`${propertyId} marked ${status}`);
      return;
    }

    setProperties((prev) => {
      const next = prev.map((p) =>
        p.id === propertyId ? { ...p, availability: status } : p
      );
      safeSave(STORAGE_KEYS.properties, next);
      return next;
    });
    appendAudit(
      session?.name || "Staff",
      "Staff",
      "AVAILABILITY_CHANGED",
      propertyId,
      `Updated availability for ${propertyId} to ${status}.`
    );
    notify(`${propertyId} marked ${status}`);
  };

  const handleDeleteProperty = async (propertyId: string) => {
    if (backendReady) {
      const res = await api.deleteProperty(propertyId);
      if (!res.ok) {
        notify(res.error || "Unable to delete property");
        return;
      }
      await syncFromBackend(session);
      notify(`Deleted ${propertyId}`);
      return;
    }

    setProperties((prev) => {
      const next = prev.filter((p) => p.id !== propertyId);
      safeSave(STORAGE_KEYS.properties, next);
      return next;
    });
    appendAudit(
      session?.name || "Staff",
      "Staff",
      "PROPERTY_DELETED",
      propertyId,
      `Removed listing ${propertyId}.`
    );
    notify(`Deleted ${propertyId}`);
  };

  const handleResetDemo = () => {
    setProperties(SEED_PROPERTIES);
    setAuditLogs(SEED_AUDIT_LOGS);
    setThreads(SEED_THREADS);
    setSavedIds(["BH-102"]);
    safeSave(STORAGE_KEYS.properties, SEED_PROPERTIES);
    safeSave(STORAGE_KEYS.audit, SEED_AUDIT_LOGS);
    safeSave(STORAGE_KEYS.threads, SEED_THREADS);
    safeSave(STORAGE_KEYS.saved, ["BH-102"]);
    safeSave(STORAGE_KEYS.accounts, DEFAULT_ACCOUNTS);
    notify("Restored original Bela Homes demo listings");
  };

  const handleSendMessage = async (threadId: string, text: string) => {
    if (backendReady) {
      const res = await api.sendMessage(threadId, text);
      if (!res.ok || !res.data) {
        notify(res.error || "Unable to send message");
        return;
      }
      const newMsg = res.data.message;
      setThreads((prev) =>
        prev.map((t) =>
          t.id === threadId ? { ...t, messages: [...t.messages, newMsg] } : t
        )
      );
      return;
    }

    const nowLabel = new Date().toLocaleTimeString("en-NG", {
      hour: "numeric",
      minute: "2-digit",
    });
    setThreads((prev) => {
      const next = prev.map((t) =>
        t.id === threadId
          ? {
              ...t,
              messages: [
                ...t.messages,
                {
                  id: `MSG-${Date.now()}`,
                  sender: "user" as const,
                  text,
                  timestamp: nowLabel,
                },
              ],
            }
          : t
      );
      safeSave(STORAGE_KEYS.threads, next);
      return next;
    });
  };

  const handleBookInspection = async (property: Property) => {
    if (backendReady) {
      if (!session) {
        setDetailProperty(null);
        setAuthInitialRole("user");
        setAuthSheetOpen(true);
        notify("Please sign in to book an inspection");
        return;
      }
      const res = await api.openThread(property.id);
      if (!res.ok || !res.data) {
        notify(res.error || "Unable to open inspection chat");
        return;
      }
      await syncFromBackend(session);
      setDetailProperty(null);
      setActiveThreadId(res.data.thread.id);
      setActiveTab("messages");
      notify(`Inspection request opened in Messages for ${property.id}`);
      return;
    }

    let existing = threads.find((t) => t.propertyId === property.id);
    if (!existing) {
      existing = {
        id: `THR-${Date.now()}`,
        propertyId: property.id,
        propertyTitle: property.title,
        neighborhood: `${property.neighborhood}, ${property.city}`,
        contactName: "Bela Homes Customer Support",
        contactRole: "Customer Service Team",
        verified: true,
        messages: [
          {
            id: `MSG-${Date.now()}`,
            sender: "user",
            text: `Hi, I would like to book an inspection for ${property.title} (${property.id}).`,
            timestamp: "Just now",
          },
          {
            id: `MSG-${Date.now() + 1}`,
            sender: "agent",
            text: `Received! A Bela Homes advisor will confirm your viewing window for ${property.address} shortly.`,
            timestamp: "Just now",
          },
        ],
      };
      setThreads((prev) => {
        const next = [existing!, ...prev];
        safeSave(STORAGE_KEYS.threads, next);
        return next;
      });
    } else {
      handleSendMessage(
        existing.id,
        `I'd like to confirm a viewing slot for ${property.title} (${property.id}).`
      );
    }
    setDetailProperty(null);
    setActiveThreadId(existing.id);
    setActiveTab("messages");
    notify(`Inspection request opened in Messages for ${property.id}`);
  };

  return (
    <div className="min-h-screen flex flex-col bg-page text-ink transition-colors duration-200">
      {/* Sticky Top Header */}
      <header className="sticky top-0 z-40 bg-card border-b border-line transition-colors duration-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-2 sm:gap-3">
          <button
            type="button"
            onClick={() => switchTab("explore")}
            className="flex items-center gap-2.5 min-h-[44px] text-left shrink-0"
          >
            <span className="w-10 h-10 rounded-xl bg-primary text-primary-fg flex items-center justify-center font-bold text-[16px] tracking-tight transition-colors">
              BH
            </span>
            <div>
              <div className="text-[16px] font-bold leading-tight text-ink">
                Bela Homes
              </div>
              <div className="text-[14px] text-accent font-medium leading-tight">
                &amp; Innovations
              </div>
            </div>
          </button>

          {/* Desktop Navigation */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-1"
          >
            {(
              [
                { id: "explore", label: "Explore", icon: Compass },
                {
                  id: "saved",
                  label: `Saved (${savedIds.length})`,
                  icon: Heart,
                },
                { id: "messages", label: "Messages", icon: MessageSquare },
                {
                  id: "profile",
                  label:
                    session?.role === "staff" ? "Staff Portal" : "Profile",
                  icon: session?.role === "staff" ? Shield : User,
                },
              ] as const
            ).map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => switchTab(item.id)}
                  className={`min-h-[44px] px-4 rounded-xl text-[15px] font-semibold inline-flex items-center gap-2 transition-colors ${
                    active
                      ? "bg-primary text-primary-fg"
                      : "text-muted hover:bg-subtle hover:text-ink"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Skin Switcher + Dual Login / Session Controls */}
          <div className="flex items-center gap-2">
            {/* White / Black Skin Switcher */}
            <div
              role="group"
              aria-label="Website skin"
              className="inline-flex items-center p-1 rounded-full bg-subtle border border-line"
            >
              <button
                type="button"
                onClick={() => handleChangeSkin("white")}
                aria-pressed={skin === "white"}
                title="White skin"
                className={`min-h-[36px] px-2.5 sm:px-3 rounded-full text-[13px] font-semibold inline-flex items-center gap-1.5 transition-colors ${
                  skin === "white"
                    ? "bg-primary text-primary-fg shadow-sm"
                    : "text-muted hover:text-ink"
                }`}
              >
                <Sun className="w-4 h-4 shrink-0" />
                <span className="hidden xl:inline">White</span>
              </button>
              <button
                type="button"
                onClick={() => handleChangeSkin("black")}
                aria-pressed={skin === "black"}
                title="Black skin"
                className={`min-h-[36px] px-2.5 sm:px-3 rounded-full text-[13px] font-semibold inline-flex items-center gap-1.5 transition-colors ${
                  skin === "black"
                    ? "bg-primary text-primary-fg shadow-sm"
                    : "text-muted hover:text-ink"
                }`}
              >
                <Moon className="w-4 h-4 shrink-0" />
                <span className="hidden xl:inline">Black</span>
              </button>
            </div>

            {!session ? (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setAuthInitialRole("user");
                    setAuthSheetOpen(true);
                  }}
                  className="min-h-[44px] px-3 sm:px-3.5 rounded-xl border border-line bg-card text-[14px] font-semibold text-ink hover:bg-subtle transition-colors"
                >
                  User Login
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAuthInitialRole("staff");
                    setAuthSheetOpen(true);
                  }}
                  className="min-h-[44px] px-3 sm:px-3.5 rounded-xl bg-primary text-[14px] font-semibold text-primary-fg hover:bg-primary/90 transition-colors"
                >
                  Staff Login
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => switchTab("profile")}
                className="min-h-[44px] px-3.5 rounded-full border border-line bg-subtle text-[14px] font-semibold text-ink inline-flex items-center gap-2 transition-colors"
              >
                <span
                  className={`w-2.5 h-2.5 rounded-full ${
                    session.role === "staff" ? "bg-accent" : "bg-primary"
                  }`}
                />
                <span className="max-w-[130px] truncate">{session.name}</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1">
        {activeTab === "explore" && (
          <div className="animate-page-in max-w-7xl mx-auto px-4 sm:px-6 pt-4 pb-28 md:pb-10 space-y-4">
            {/* Uber-Style Floating Search Bar + Category Pills */}
            <div className="space-y-3">
              <div className="flex items-center gap-2.5">
                <div className="flex-1 flex items-center bg-card border border-line rounded-2xl shadow-[0_4px_16px_rgba(0,0,0,0.08)] px-3.5 min-h-[54px] gap-3">
                  <Search className="w-5 h-5 text-ink shrink-0" />
                  <input
                    type="search"
                    value={filters.search}
                    onChange={(e) =>
                      setFilters((prev) => ({ ...prev, search: e.target.value }))
                    }
                    placeholder="Where do you want to live?"
                    aria-label="Where do you want to live?"
                    className="w-full bg-transparent text-[16px] text-ink placeholder:text-muted focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setFilterSheetOpen(true)}
                    aria-label="Open filters"
                    className="min-h-[44px] min-w-[44px] px-3 rounded-xl bg-subtle border border-line text-ink text-[14px] font-semibold inline-flex items-center justify-center gap-1.5 shrink-0 hover:bg-line/60 transition-colors"
                  >
                    <SlidersHorizontal className="w-4 h-4" />
                    <span className="hidden sm:inline">Filters</span>
                  </button>
                </div>

                {/* Mobile List / Map Quick Toggle */}
                <button
                  type="button"
                  onClick={() =>
                    setMobileMode((prev) => (prev === "list" ? "map" : "list"))
                  }
                  className="lg:hidden min-h-[54px] px-4 rounded-2xl bg-primary text-primary-fg text-[14px] font-semibold inline-flex items-center gap-2 shrink-0 shadow-md"
                >
                  {mobileMode === "list" ? (
                    <>
                      <MapIcon className="w-4 h-4" />
                      Map
                    </>
                  ) : (
                    <>
                      <List className="w-4 h-4" />
                      List
                    </>
                  )}
                </button>
              </div>

              {/* Horizontal Scrollable Category Pills */}
              <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
                {CATEGORY_PILLS.map((pill) => {
                  const active = filters.category === pill;
                  return (
                    <button
                      key={pill}
                      type="button"
                      onClick={() =>
                        setFilters((prev) => ({
                          ...prev,
                          category: pill,
                          listingType:
                            pill === "For Rent"
                              ? "rent"
                              : pill === "For Sale"
                              ? "sale"
                              : "all",
                        }))
                      }
                      className={`min-h-[44px] shrink-0 px-4 rounded-full text-[14px] font-semibold border transition-colors ${
                        active
                          ? "bg-accent text-white border-accent"
                          : "bg-card text-ink border-line hover:bg-subtle"
                      }`}
                    >
                      {pill}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Section Header */}
            <div className="flex items-center justify-between gap-2 pt-1">
              <h1 className="text-[22px] sm:text-[24px] font-bold tracking-[-0.02em] text-ink">
                Verified Homes
              </h1>
              <span className="text-[14px] font-medium text-muted">
                {filteredProperties.length}{" "}
                {filteredProperties.length === 1 ? "property" : "properties"}
              </span>
            </div>

            {/* Desktop Split-Screen (List + Map) / Mobile Toggle */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              {/* Feed Column */}
              <div
                className={`lg:col-span-7 ${
                  mobileMode === "map" ? "hidden lg:block" : "block"
                }`}
              >
                {!mounted || isLoadingFeed ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <PropertyCardSkeleton />
                    <PropertyCardSkeleton />
                    <PropertyCardSkeleton />
                    <PropertyCardSkeleton />
                  </div>
                ) : filteredProperties.length === 0 ? (
                  <div className="rounded-2xl bg-card border border-line p-8 text-center space-y-3">
                    <h2 className="text-[20px] font-semibold text-ink">
                      No matching homes found
                    </h2>
                    <p className="text-[16px] text-muted">
                      Adjust your budget slider or category pills to see more verified listings.
                    </p>
                    <button
                      type="button"
                      onClick={() => setFilters(INITIAL_FILTERS)}
                      className="min-h-[44px] px-5 rounded-xl bg-primary text-primary-fg text-[14px] font-semibold"
                    >
                      Reset Filters
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {filteredProperties.map((prop) => (
                      <PropertyCard
                        key={prop.id}
                        property={prop}
                        isSaved={savedIds.includes(prop.id)}
                        isHighlighted={selectedPinId === prop.id}
                        onSelect={(p) => setDetailProperty(p)}
                        onToggleSave={handleToggleSave}
                        onShare={handleShareProperty}
                        onFocusMap={(p) => {
                          setSelectedPinId(p.id);
                          setCityFocus(p.city);
                          setMobileMode("map");
                        }}
                      />
                    ))}
                  </div>
                )}
              </div>

              {/* Interactive Map Column */}
              <div
                className={`lg:col-span-5 lg:sticky lg:top-20 h-[560px] lg:h-[calc(100vh-120px)] ${
                  mobileMode === "map" ? "block" : "hidden lg:block"
                }`}
              >
                <InteractiveMap
                  properties={filteredProperties}
                  selectedPropertyId={selectedPinId}
                  onSelectPin={(p) => setSelectedPinId(p.id)}
                  onOpenDetail={(p) => setDetailProperty(p)}
                  onShare={handleShareProperty}
                  cityFocus={cityFocus}
                  onChangeCityFocus={(c) => setCityFocus(c)}
                />
              </div>
            </div>
          </div>
        )}

        {activeTab === "saved" && (
          <div className="animate-page-in max-w-6xl mx-auto px-4 sm:px-6 py-5 pb-28 md:pb-10 space-y-5">
            <div>
              <h1 className="text-[22px] sm:text-[24px] font-bold tracking-[-0.02em] text-ink">
                Saved Homes
              </h1>
              <p className="text-[16px] text-muted">
                Shortlisted apartments and houses ready to inspect or share.
              </p>
            </div>

            {isLoadingFeed ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <PropertyCardSkeleton />
                <PropertyCardSkeleton />
              </div>
            ) : savedProperties.length === 0 ? (
              <div className="rounded-2xl bg-card border border-line p-8 text-center space-y-3">
                <h2 className="text-[20px] font-semibold text-ink">
                  No saved homes yet
                </h2>
                <p className="text-[16px] text-muted">
                  Tap the heart icon on any listing in Explore to save it here.
                </p>
                <button
                  type="button"
                  onClick={() => switchTab("explore")}
                  className="min-h-[44px] px-5 rounded-xl bg-primary text-primary-fg text-[14px] font-semibold"
                >
                  Explore Homes
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {savedProperties.map((prop) => (
                  <PropertyCard
                    key={prop.id}
                    property={prop}
                    isSaved
                    onSelect={(p) => setDetailProperty(p)}
                    onToggleSave={handleToggleSave}
                    onShare={handleShareProperty}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === "messages" && (
          <MessagesView
            threads={threads}
            activeThreadId={activeThreadId}
            onSelectThread={setActiveThreadId}
            onSendMessage={handleSendMessage}
          />
        )}

        {activeTab === "profile" && (
          <ProfileAndStaffView
            session={session}
            properties={properties}
            auditLogs={auditLogs}
            savedCount={savedIds.length}
            onOpenAuth={(role) => {
              setAuthInitialRole(role);
              setAuthSheetOpen(true);
            }}
            onLogout={handleLogout}
            onCreateOrUpdateProperty={handleCreateOrUpdateProperty}
            onVerifyDecision={handleVerifyDecision}
            onChangeAvailability={handleChangeAvailability}
            onDeleteProperty={handleDeleteProperty}
            onShareProperty={handleShareProperty}
            onResetDemo={handleResetDemo}
          />
        )}
      </main>

      {/* Fixed Mobile Bottom Navigation Bar */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-card border-t border-line px-2 py-1.5 grid grid-cols-4 gap-1 transition-colors"
      >
        {(
          [
            { id: "explore", label: "Explore", icon: Compass },
            { id: "saved", label: "Saved", icon: Heart },
            { id: "messages", label: "Messages", icon: MessageSquare },
            {
              id: "profile",
              label: session?.role === "staff" ? "Staff" : "Profile",
              icon: session?.role === "staff" ? Shield : User,
            },
          ] as const
        ).map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => switchTab(item.id)}
              className={`min-h-[48px] rounded-xl flex flex-col items-center justify-center gap-0.5 text-[14px] font-semibold transition-colors ${
                active ? "text-accent" : "text-muted"
              }`}
            >
              <Icon className="w-5 h-5" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Slide-Up Filter Bottom Sheet */}
      <FilterSheet
        open={filterSheetOpen}
        filters={filters}
        matchCount={filteredProperties.length}
        onChange={setFilters}
        onReset={() => setFilters(INITIAL_FILTERS)}
        onClose={() => setFilterSheetOpen(false)}
      />

      {/* Slide-Up Property Detail Drawer */}
      <PropertyDetailSheet
        property={detailProperty}
        isSaved={detailProperty ? savedIds.includes(detailProperty.id) : false}
        onClose={() => setDetailProperty(null)}
        onToggleSave={handleToggleSave}
        onCopyShare={handleShareProperty}
        onCopyText={copyText}
        onBookInspection={handleBookInspection}
      />

      {/* Dual Auth Drawer */}
      <AuthSheet
        open={authSheetOpen}
        initialRole={authInitialRole}
        onClose={() => setAuthSheetOpen(false)}
        onLogin={handleLogin}
        onRegisterUser={handleRegisterUser}
      />

      {/* Toast Pill */}
      {toast && (
        <div
          role="status"
          className="fixed bottom-20 md:bottom-6 left-1/2 -translate-x-1/2 z-50 px-5 py-3 rounded-full bg-primary text-primary-fg text-[14px] font-semibold shadow-xl"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
