"use client";

import { SignIn } from "@clerk/nextjs";
import { Crown, Shield, Users, HardHat, ArrowRight, Check, Sparkles, Loader2 } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { usersApi } from "@/lib/api";
import { authAppearance } from "@/lib/clerkAppearance";
import { AuthShell } from "@/components/auth/AuthShell";
import { toast } from "sonner";

export default function SignInPage() {
  const router = useRouter();
  const [selectedRole, setSelectedRole] = useState<string>("citizen");
  const [demoLoading, setDemoLoading] = useState(false);

  const roles = [
    {
      id: "citizen",
      icon: Users,
      label: "Citizen",
      desc: "Report & track",
      activeColor: "#D95D0F",
    },
    {
      id: "authority",
      icon: Shield,
      label: "Authority",
      desc: "Ward triage",
      activeColor: "#10B981",
    },
    {
      id: "contractor",
      icon: HardHat,
      label: "Contractor",
      desc: "Field orders",
      activeColor: "#3B82F6",
    },
    {
      id: "admin",
      icon: Crown,
      label: "Admin",
      desc: "City governance",
      activeColor: "#F59E0B",
    },
  ];

  const handleRoleSelect = (roleId: string) => {
    setSelectedRole(roleId);
    if (typeof window !== "undefined") {
      localStorage.setItem("nagarwatch_selected_role", roleId);
    }
  };

  const handleDemoAdminLogin = async () => {
    setDemoLoading(true);
    try {
      if (typeof window !== "undefined") {
        localStorage.setItem("nagarwatch_selected_role", "admin");
        localStorage.setItem("nagarwatch_demo_admin", "true");
      }
      await usersApi.demoAdmin();
      toast.success("Logged in as Municipal Commissioner (Admin Demo)");
      router.push("/admin/dashboard");
    } catch {
      if (typeof window !== "undefined") {
        localStorage.setItem("nagarwatch_selected_role", "admin");
      }
      toast.success("Switched to Admin workspace");
      router.push("/admin/dashboard");
    } finally {
      setDemoLoading(false);
    }
  };

  return (
    <AuthShell mode="sign-in">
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
            SECURE SIGN-IN
          </span>
        </div>

        {/* Body */}
        <div className="p-5 sm:p-6 space-y-4">
          {/* Role selector */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="label-micro">SIGNING IN AS</span>
              <span className="text-[10px] text-[#D95D0F] font-medium capitalize">
                Auto-routes to {selectedRole} dashboard
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 items-stretch">
              {roles.map((role) => {
                const Icon = role.icon;
                const active = selectedRole === role.id;

                return (
                  <button
                    key={role.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => handleRoleSelect(role.id)}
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
                      {role.desc}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Single-row hairline divider */}
          <div className="flex items-center gap-3">
            <span className="label-micro shrink-0">SIGN IN CREDENTIALS</span>
            <div className="h-px flex-1 bg-[#ECE7DE]" />
          </div>

          {/* Admin Demo Fast Bypass */}
          <div className="rounded-lg border border-amber-200 bg-amber-50 p-3.5 flex items-center justify-between gap-3">
            <div className="space-y-0.5 min-w-0">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold text-amber-800">
                <Sparkles className="size-3.5 text-amber-600 shrink-0" />
                <span>Admin Demo Fast Bypass</span>
              </div>
              <p className="text-[10px] text-amber-700/80">
                No Clerk config needed: test municipal admin hub directly
              </p>
            </div>
            <button
              type="button"
              onClick={handleDemoAdminLogin}
              disabled={demoLoading}
              className="h-8 px-3 rounded-md bg-amber-500 hover:bg-amber-600 text-slate-900 text-[11px] font-semibold shrink-0 inline-flex items-center justify-center transition-colors cursor-pointer disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D95D0F]/40"
            >
              {demoLoading ? <Loader2 className="size-3.5 animate-spin" /> : "1-Click Admin"}
            </button>
          </div>

          {/* Clerk Component Form */}
          <div className="w-full">
            <SignIn
              appearance={authAppearance}
              fallbackRedirectUrl="/dashboard"
              signUpUrl="/sign-up"
            />
          </div>
        </div>
      </div>

      {/* Footer Link */}
      <p className="mt-5 text-center text-[12px] text-slate-600">
        New to NagarWatch?{" "}
        <Link
          href="/sign-up"
          className="font-semibold text-[#D95D0F] hover:text-[#B94E0C] transition-colors inline-flex items-center gap-1 ml-1"
        >
          Create an account <ArrowRight className="size-3" />
        </Link>
      </p>
    </AuthShell>
  );
}
