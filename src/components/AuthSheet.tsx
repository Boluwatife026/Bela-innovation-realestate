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
  ) => { ok: boolean; error?: string };
  onRegisterUser: (
    name: string,
    email: string,
    password: string
  ) => { ok: boolean; error?: string };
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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const result =
      !isStaff && registerMode
        ? onRegisterUser(name, email, password)
        : onLogin(email, password, role);

    if (!result.ok) {
      setError(result.error || "Sign in failed.");
      return;
    }
    setName("");
    setEmail("");
    setPassword("");
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#111315]/55 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Account sign in"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="animate-sheet-up w-full sm:max-w-md rounded-t-3xl sm:rounded-2xl bg-[#FFFFFF] border border-[#E5E7EB] shadow-2xl p-5 sm:p-6 space-y-5"
      >
        <div className="mx-auto h-1.5 w-12 rounded-full bg-[#E5E7EB] sm:hidden" />

        <div className="flex items-center justify-between">
          <h2 className="text-[22px] font-bold tracking-[-0.02em] text-[#111315]">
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
            className="w-11 h-11 rounded-full border border-[#E5E7EB] flex items-center justify-center text-[#111315] hover:bg-[#F6F7F9]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Dual Role Selector Pills */}
        <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-[#F6F7F9] border border-[#E5E7EB]">
          <button
            type="button"
            onClick={() => {
              setRole("user");
              setRegisterMode(false);
              setError("");
            }}
            className={`min-h-[44px] rounded-lg text-[14px] font-semibold inline-flex items-center justify-center gap-2 transition-colors ${
              !isStaff
                ? "bg-[#111315] text-[#FFFFFF]"
                : "text-[#5E6470] hover:text-[#111315]"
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
                ? "bg-[#111315] text-[#FFFFFF]"
                : "text-[#5E6470] hover:text-[#111315]"
            }`}
          >
            <Shield className="w-4 h-4" />
            Staff Login
          </button>
        </div>

        <p className="text-[14px] text-[#5E6470]">
          {isStaff
            ? "Bela Homes & Innovations staff can post properties, verify pending listings, and manage availability."
            : "Sign in to save homes, message verified landlords, and schedule viewings."}
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          {!isStaff && registerMode && (
            <div className="space-y-1.5">
              <label
                htmlFor="authName"
                className="block text-[14px] font-semibold text-[#111315]"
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
                className="min-h-[48px] w-full px-4 rounded-xl border border-[#E5E7EB] bg-[#FFFFFF] text-[16px] text-[#111315] focus:outline-none focus:border-[#111315]"
              />
            </div>
          )}

          <div className="space-y-1.5">
            <label
              htmlFor="authEmail"
              className="block text-[14px] font-semibold text-[#111315]"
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
              className="min-h-[48px] w-full px-4 rounded-xl border border-[#E5E7EB] bg-[#FFFFFF] text-[16px] text-[#111315] focus:outline-none focus:border-[#111315]"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="authPassword"
              className="block text-[14px] font-semibold text-[#111315]"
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
              className="min-h-[48px] w-full px-4 rounded-xl border border-[#E5E7EB] bg-[#FFFFFF] text-[16px] text-[#111315] focus:outline-none focus:border-[#111315]"
            />
          </div>

          {error && (
            <p className="text-[14px] font-semibold text-[#B91C1C]">{error}</p>
          )}

          <button
            type="submit"
            className="min-h-[48px] w-full rounded-xl bg-[#111315] text-[#FFFFFF] text-[16px] font-semibold hover:bg-[#111315]/90 transition-colors"
          >
            {isStaff
              ? "Sign In to Staff Portal"
              : registerMode
              ? "Create Account"
              : "Sign In as User"}
          </button>
        </form>

        <div className="p-3.5 rounded-xl bg-[#F6F7F9] border border-[#E5E7EB] flex items-center justify-between gap-2">
          <span className="text-[14px] text-[#5E6470]">
            {isStaff ? "Demo Staff Account" : "Demo Client Account"}
          </span>
          <button
            type="button"
            onClick={handleDemoFill}
            className="min-h-[40px] px-3.5 rounded-lg border border-[#E5E7EB] bg-[#FFFFFF] text-[14px] font-semibold text-[#111315] hover:bg-[#F6F7F9]"
          >
            Fill Demo
          </button>
        </div>

        {!isStaff && (
          <div className="text-center text-[14px] text-[#5E6470]">
            {registerMode ? "Already registered?" : "New to Bela Homes?"}{" "}
            <button
              type="button"
              onClick={() => {
                setRegisterMode(!registerMode);
                setError("");
              }}
              className="font-semibold text-[#111315] underline"
            >
              {registerMode ? "Sign in instead" : "Create a User Account"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
