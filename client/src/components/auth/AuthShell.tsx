import React from "react";
import Link from "next/link";
import { ArrowLeft, Camera, FileText, Scale } from "lucide-react";
import { PortalMasthead } from "@/components/layout/PortalMasthead";

interface AuthShellProps {
  mode: "sign-in" | "sign-up";
  children: React.ReactNode;
}

const NOTICE_ITEMS = [
  {
    icon: FileText,
    title: "File and track grievances",
    description: "photo, voice or text, in English, हिन्दी and मराठी",
  },
  {
    icon: Camera,
    title: "Verify repairs before closure",
    description: "Before/After proof; approve or reopen in one click",
  },
  {
    icon: Scale,
    title: "Escalate under RTI Act 2005",
    description: "auto-drafted Section 6(1) petition on SLA breach",
  },
];

export function AuthShell({ mode, children }: AuthShellProps) {
  const heading =
    mode === "sign-in"
      ? "One account. One civic record."
      : "Register once. Report anywhere in your ward.";
  const summary =
    mode === "sign-in"
      ? "Sign in with your municipal role to file grievances, monitor Citizens' Charter SLAs, verify repairs, or audit ward performance."
      : "Create a verified NagarWatch account to submit geo-tagged civic issues, inspect repair proof, and generate Section 6(1) RTI notices.";

  return (
    <main className="min-h-screen bg-[#FAF8F5] flex flex-col">
      <PortalMasthead />

      <div className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 py-8 md:py-14 grid lg:grid-cols-2 gap-10 lg:gap-16 items-start">
        {/* Desktop left notice column (§5.2) */}
        <aside className="hidden lg:block lg:sticky lg:top-28 space-y-6">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-500 hover:text-[#D95D0F] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D95D0F]/40 rounded-md"
          >
            <ArrowLeft className="size-3.5" />
            Back to Home
          </Link>

          <div className="space-y-3">
            <p className="label-micro border-l-[3px] border-[#D95D0F] pl-2.5">
              CITIZEN ACCESS
            </p>
            <h1 className="text-2xl md:text-[2rem] font-extrabold tracking-tight leading-tight text-slate-900">
              {heading}
            </h1>
            <p className="text-[14px] text-slate-600 max-w-sm leading-relaxed">
              {summary}
            </p>
          </div>

          <div className="divide-y divide-[#ECE7DE] border-y border-[#ECE7DE]">
            {NOTICE_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="flex gap-3 py-3.5 items-start">
                  <div className="h-8 w-8 rounded-md bg-white border border-[#ECE7DE] flex items-center justify-center shrink-0 text-[#D95D0F]">
                    <Icon className="size-[18px]" />
                  </div>
                  <div className="space-y-0.5">
                    <p className="text-[13px] font-semibold text-slate-900">{item.title}</p>
                    <p className="text-[12px] text-slate-500 leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="rounded-lg border border-[#ECE7DE] bg-white p-4 space-y-2">
            <p className="label-micro">EMERGENCY HELPLINES</p>
            <div className="space-y-1.5 text-[12px] text-slate-700 font-mono-num">
              <div className="flex items-center justify-between">
                <span>Municipal Control Room</span>
                <span className="font-semibold text-slate-900">1916</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Water Supply Emergency</span>
                <span className="font-semibold text-slate-900">1913</span>
              </div>
            </div>
          </div>
        </aside>

        {/* Form column */}
        <section className="w-full max-w-[460px] mx-auto lg:mx-0">
          <p className="lg:hidden text-[11px] text-slate-500 mb-3 font-medium">
            NagarWatch · Civic Grievance Account
          </p>
          {children}
        </section>
      </div>

      <footer className="border-t border-[#ECE7DE] px-4 py-4">
        <p className="max-w-6xl mx-auto text-[10px] text-slate-500">
          NagarWatch · Independent Civic Accountability Platform · Municipal Control Room 1916
        </p>
      </footer>
    </main>
  );
}
