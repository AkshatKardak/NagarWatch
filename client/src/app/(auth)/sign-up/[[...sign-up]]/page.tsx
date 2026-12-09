"use client";

import { SignUp } from "@clerk/nextjs";
import { Crown, Info, Shield, Users, HardHat, ArrowRight, Check } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { authAppearance } from "@/lib/clerkAppearance";
import { AuthShell } from "@/components/auth/AuthShell";

const ROLES = [
  {
    id: "citizen" as const,
    label: "Citizen",
    icon: Users,
    description: "Report & track",
    activeColor: "#D95D0F",
  },
  {
    id: "authority" as const,
    label: "Authority",
    icon: Shield,
    description: "Ward triage",
    activeColor: "#10B981",
  },
  {
    id: "contractor" as const,
    label: "Contractor",
    icon: HardHat,
    description: "Field orders",
    activeColor: "#3B82F6",
  },
  {
    id: "admin" as const,
    label: "Admin",
    icon: Crown,
    description: "City governance",
    activeColor: "#F59E0B",
  },
];

type SelectableRoleId = "citizen" | "authority" | "contractor" | "admin";

export default function SignUpPage() {
  const [selectedRole, setSelectedRole] = useState<SelectableRoleId>("citizen");
  const [fullName, setFullName] = useState("");
  const trimmedName = fullName.trim();

  const handleRoleSelect = (roleId: SelectableRoleId) => {
    setSelectedRole(roleId);
    if (typeof window !== "undefined") {
      localStorage.setItem("nagarwatch_selected_role", roleId);
    }
  };

  return (
    <AuthShell mode="sign-up">
      <div className="rounded-lg border border-[#ECE7DE] bg-white shadow-sm overflow-hidden">
        <div className="h-[3px] bg-[#D95D0F]" />

        {/* Docket Card Header */}
        <div className="px-5 py-3.5 border-b border-[#ECE7DE] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <Image
              src="/favicon.png"
              alt="NagarWatch"
              width={26}
              height={26}
              className="object-contain shrink-0"
              priority
            />
            <div className="min-w-0 leading-tight">
              <p className="text-[14px] font-bold text-slate-900 truncate">NagarWatch</p>
              <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-500 truncate">
                Civic Grievance Account
              </p>
            </div>
          </div>
          <span className="text-[9px] font-mono-num uppercase bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-md px-2 py-0.5 shrink-0">
            NEW REGISTRATION
          </span>
        </div>

        {/* Body */}
        <div className="p-5 sm:p-6 space-y-4">
          {/* Step 1: Full Name */}
          <div className="space-y-1.5">
            <label
              htmlFor="fullName"
              className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-slate-600"
            >
              <span className="text-[10px] font-mono-num text-[#D95D0F]">01</span>
              <span>1. Full Name *</span>
            </label>
            <input
              type="text"
              id="fullName"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="e.g. Rahul Sharma"
              autoComplete="name"
              className="w-full rounded-lg border border-[#ECE7DE] bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 min-h-[44px] focus:border-[#D95D0F] focus:ring-2 focus:ring-[#D95D0F]/20 focus:outline-none transition-colors"
            />
          </div>

          {/* Step 2: Role selection */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-slate-600">
                <span className="text-[10px] font-mono-num text-[#D95D0F]">02</span>
                <span>2. Select Your Role *</span>
              </span>
              <span className="text-[10px] text-[#D95D0F] font-medium capitalize">
                Auto-routes to {selectedRole} dashboard
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 items-stretch">
              {ROLES.map((role) => {
                const Icon = role.icon;
                const active = selectedRole === role.id;

                return (
                  <button
                    key={role.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => handleRoleSelect(role.id as SelectableRoleId)}
                    className={`relative flex flex-col items-center justify-center gap-1.5 rounded-lg p-2.5 min-h-[44px] text-center border transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D95D0F]/40 ${
                      active
                        ? "border-[#D95D0F] bg-[#D95D0F]/[0.06]"
                        : "border-[#ECE7DE] bg-[#FAF8F5] hover:border-[#D4D0C8] hover:bg-white"
                    }`}
                  >
                    {active && (
                      <span
                        className="absolute top-1.5 right-1.5 flex h-3.5 w-3.5 items-center justify-center rounded-full text-white"
                        style={{ backgroundColor: role.activeColor }}
                      >
                        <Check className="size-2.5 stroke-[3]" />
                      </span>
                    )}

                    <div
                      className="flex h-[26px] w-[26px] items-center justify-center rounded-md border border-[#ECE7DE] bg-white"
                      style={
                        active
                          ? { backgroundColor: role.activeColor, color: "#FFFFFF", borderColor: role.activeColor }
                          : { color: role.activeColor }
                      }
                    >
                      <Icon className="size-3.5" />
                    </div>

                    <span
                      className={`text-[11px] font-semibold ${
                        active ? "text-slate-900" : "text-slate-800"
                      }`}
                    >
                      {role.label}
                    </span>
                    <span className="text-[9px] leading-tight text-slate-500 line-clamp-2 min-h-[22px]">
                      {role.description}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex items-start gap-2 rounded-lg border border-[#ECE7DE] bg-[#FAF8F5] p-2.5 text-slate-700">
              <Info className="size-3.5 shrink-0 mt-0.5 text-[#D95D0F]" />
              <p className="text-[11px] leading-tight">
                Signing up as <strong className="capitalize font-semibold text-slate-900">{selectedRole}</strong>. You can also switch roles anytime in your profile.
              </p>
            </div>
          </div>

          {/* Single-row hairline divider */}
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-2 shrink-0 text-[11px] font-semibold uppercase tracking-wider text-slate-600">
              <span className="text-[10px] font-mono-num text-[#D95D0F]">03</span>
              <span>3. Account Credentials</span>
            </span>
            <div className="h-px flex-1 bg-[#ECE7DE]" />
          </div>

          {/* Clerk Component Form */}
          <div className="w-full">
            <SignUp
              key={`${selectedRole}__${trimmedName}`}
              unsafeMetadata={{
                requestedRole: selectedRole,
                displayName: trimmedName || undefined,
              }}
              appearance={authAppearance}
              fallbackRedirectUrl="/dashboard"
              signInUrl="/sign-in"
            />
          </div>
        </div>
      </div>

      {/* Footer Link */}
      <p className="mt-5 text-center text-[12px] text-slate-600">
        Already have an account?{" "}
        <Link
          href="/sign-in"
          className="font-semibold text-[#D95D0F] hover:text-[#B94E0C] transition-colors inline-flex items-center gap-1 ml-1"
        >
          Sign in <ArrowRight className="size-3" />
        </Link>
      </p>
    </AuthShell>
  );
}
