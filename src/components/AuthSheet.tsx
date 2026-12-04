"use client";

import React, { useState } from "react";
import { Shield, User, X } from "lucide-react";
import { UserRole } from "@/lib/types";

interface AuthSheetProps {
  open: boolean;
  initialRole: UserRole;
  onClose: () => void;
  onLogin: (
    email: string,
    password: string,
    role: UserRole
  ) => Promise<{ ok: boolean; error?: string }> | { ok: boolean; error?: string };
  onRegisterUser: (
    name: string,
    email: string,
    password: string
  ) => Promise<{ ok: boolean; error?: string }> | { ok: boolean; error?: string };
}

export function AuthSheet({
  open,
  initialRole,
  onClose,
  onLogin,
  onRegisterUser,
}: AuthSheetProps) {
  const [role, setRole] = useState<UserRole>(initialRole);
  const [registerMode, setRegisterMode] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  React.useEffect(() => {
    if (open) {
      setRole(initialRole);
      setRegisterMode(false);
      setError("");
    }
  }, [open, initialRole]);

  if (!open) return null;

  const isStaff = role === "staff";

  const handleDemoFill = () => {
    setRegisterMode(false);
    setError("");
    if (isStaff) {
      setEmail("staff@belahomes.ng");
      setPassword("staff2026");
    } else {
      setEmail("client@belahomes.ng");
      setPassword("bela2026");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setError("");
    setSubmitting(true);
    try {
      const result =
        !isStaff && registerMode
          ? await onRegisterUser(name, email, password)
          : await onLogin(email, password, role);

      if (!result.ok) {
        setError(result.error || "Sign in failed.");
        return;
      }
      setName("");
      setEmail("");
      setPassword("");
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Account sign in"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="animate-sheet-up w-full sm:max-w-md rounded-t-3xl sm:rounded-2xl bg-card border border-line shadow-2xl p-5 sm:p-6 space-y-5"
      >
        <div className="mx-auto h-1.5 w-12 rounded-full bg-line sm:hidden" />

        <div className="flex items-center justify-between">
          <h2 className="text-[22px] font-bold tracking-[-0.02em] text-ink">
            {isStaff
              ? "Staff Portal Login"
              : registerMode
              ? "Create Client Account"
              : "User / Client Login"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close login"
            className="w-11 h-11 rounded-full border border-line flex items-center justify-center text-ink hover:bg-subtle"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Dual Role Selector Pills */}
        <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-subtle border border-line">
          <button
            type="button"
            onClick={() => {
              setRole("user");
              setRegisterMode(false);
              setError("");
            }}
            className={`min-h-[44px] rounded-lg text-[14px] font-semibold inline-flex items-center justify-center gap-2 transition-colors ${
              !isStaff
                ? "bg-primary text-primary-fg"
                : "text-muted hover:text-ink"
            }`}
          >
            <User className="w-4 h-4" />
            User Login
          </button>
          <button
            type="button"
            onClick={() => {
              setRole("staff");
              setRegisterMode(false);
              setError("");
            }}
            className={`min-h-[44px] rounded-lg text-[14px] font-semibold inline-flex items-center justify-center gap-2 transition-colors ${
              isStaff
                ? "bg-primary text-primary-fg"
                : "text-muted hover:text-ink"
            }`}
          >
            <Shield className="w-4 h-4" />
            Staff Login
          </button>
        </div>

        <p className="text-[14px] text-muted">
          {isStaff
            ? "Bela Homes & Innovations staff can post properties, verify pending listings, and manage availability."
            : "Sign in to save homes, message verified landlords, and schedule viewings."}
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          {!isStaff && registerMode && (
            <div className="space-y-1.5">
              <label
                htmlFor="authName"
                className="block text-[14px] font-semibold text-ink"
              >
                Full Name
              </label>
              <input
                id="authName"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Amara Okafor"
                className="min-h-[48px] w-full px-4 rounded-xl border border-line bg-card text-[16px] text-ink placeholder:text-muted focus:outline-none focus:border-ink"
              />
            </div>
          )}

          <div className="space-y-1.5">
            <label
              htmlFor="authEmail"
              className="block text-[14px] font-semibold text-ink"
            >
              Email Address
            </label>
            <input
              id="authEmail"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={isStaff ? "staff@belahomes.ng" : "client@belahomes.ng"}
              className="min-h-[48px] w-full px-4 rounded-xl border border-line bg-card text-[16px] text-ink placeholder:text-muted focus:outline-none focus:border-ink"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="authPassword"
              className="block text-[14px] font-semibold text-ink"
            >
              Password
            </label>
            <input
              id="authPassword"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="min-h-[48px] w-full px-4 rounded-xl border border-line bg-card text-[16px] text-ink placeholder:text-muted focus:outline-none focus:border-ink"
            />
          </div>

          {error && (
            <p className="text-[14px] font-semibold text-danger">{error}</p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="min-h-[48px] w-full rounded-xl bg-primary text-primary-fg text-[16px] font-semibold hover:bg-primary/90 disabled:opacity-60 transition-colors"
          >
            {submitting
              ? "Please wait..."
              : isStaff
              ? "Sign In to Staff Portal"
              : registerMode
              ? "Create Account"
              : "Sign In as User"}
          </button>
        </form>

        <div className="p-3.5 rounded-xl bg-subtle border border-line flex items-center justify-between gap-2">
          <span className="text-[14px] text-muted">
            {isStaff ? "Demo Staff Account" : "Demo Client Account"}
          </span>
          <button
            type="button"
            onClick={handleDemoFill}
            className="min-h-[40px] px-3.5 rounded-lg border border-line bg-card text-[14px] font-semibold text-ink hover:bg-subtle"
          >
            Fill Demo
          </button>
        </div>

        {!isStaff && (
          <div className="text-center text-[14px] text-muted">
            {registerMode ? "Already registered?" : "New to Bela Homes?"}{" "}
            <button
              type="button"
              onClick={() => {
                setRegisterMode(!registerMode);
                setError("");
              }}
              className="font-semibold text-ink underline"
            >
              {registerMode ? "Sign in instead" : "Create a User Account"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
