"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { LanguageSwitcher } from "@/components/layout/LanguageSwitcher";

const NAV_LINKS = [
  { href: "/complaints", label: "Grievances" },
  { href: "/map", label: "Live Map" },
  { href: "/analytics", label: "Ward Health" },
  { href: "/contractors", label: "Contractors" },
  { href: "/citizen/rti", label: "RTI" },
];

export function PortalMasthead() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 w-full bg-[#FAF8F5] border-b border-[#ECE7DE]">
      {/* Tier 1 — Utility strip */}
      <div className="bg-[#0A101D] text-slate-300 text-[10px]">
        <div className="max-w-7xl mx-auto px-4 md:px-6 h-9 flex items-center justify-between gap-3">
          <div className="hidden sm:flex items-center gap-2.5 min-w-0">
            <span className="text-[11px] font-medium text-white truncate">
              नगर निगम नागरिक शिकायत पोर्टल
            </span>
            <span className="h-3.5 w-px bg-white/15 shrink-0" aria-hidden="true" />
            <span className="truncate text-slate-300">
              Civic Grievance &amp; Accountability Platform
            </span>
          </div>

          <div className="flex items-center justify-between sm:justify-end w-full sm:w-auto gap-3 font-mono-num">
            <span className="hidden sm:inline text-slate-300">
              Control Room 1916 · Last updated{" "}
              <time dateTime="2026-12-09">2026-12-09</time>
            </span>
            <div className="ml-auto sm:ml-0">
              <LanguageSwitcher className="!h-7 !w-[110px] !bg-transparent !border-white/20 !text-slate-200 !text-[10px] !backdrop-blur-none" />
            </div>
          </div>
        </div>
      </div>

      {/* Tier 2 — Main bar */}
      <div className="max-w-7xl mx-auto px-4 md:px-6 h-16 md:h-[72px] flex items-center justify-between gap-4">
        <Link
          href="/"
          className="flex items-center gap-3 shrink-0 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D95D0F]/40 py-1"
        >
          <Image
            src="/Navbar.png"
            alt="NagarWatch"
            width={130}
            height={32}
            className="h-7 md:h-8 w-auto object-contain"
            priority
          />
          <span className="hidden sm:block h-7 w-px bg-[#ECE7DE]" aria-hidden="true" />
          <span className="hidden sm:flex flex-col leading-tight">
            <span className="text-[15px] font-bold text-slate-900 tracking-tight">
              NagarWatch
            </span>
            <span className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">
              Independent Civic Accountability Platform
            </span>
          </span>
        </Link>

        {/* Centre links */}
        <nav aria-label="Primary" className="hidden lg:flex items-center gap-6 h-full">
          {NAV_LINKS.map((link) => {
            const isActive = pathname === link.href || pathname?.startsWith(`${link.href}/`);
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={isActive ? "page" : undefined}
                className={`relative h-full inline-flex items-center text-[13px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D95D0F]/40 border-b-2 ${
                  isActive
                    ? "text-slate-900 border-[#D95D0F]"
                    : "text-slate-700 border-transparent hover:text-slate-900 hover:border-[#D95D0F]"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Right actions */}
        <div className="flex items-center gap-3 shrink-0">
          <Link
            href="/sign-in"
            className="hidden sm:inline-flex items-center justify-center min-h-[44px] px-2 text-[13px] font-medium text-slate-700 hover:text-[#D95D0F] rounded-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D95D0F]/40"
          >
            Sign in
          </Link>
          <Link
            href="/citizen/submit"
            className="inline-flex items-center justify-center min-h-[44px] px-4 rounded-lg bg-[#D95D0F] hover:bg-[#B94E0C] text-white text-[13px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D95D0F]/40"
          >
            File a Grievance
          </Link>

          <button
            type="button"
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="lg:hidden inline-flex items-center justify-center h-11 w-11 rounded-lg border border-[#ECE7DE] bg-white text-slate-800 hover:border-[#D4D0C8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D95D0F]/40"
          >
            {mobileOpen ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>

      {/* Mobile ruled drawer */}
      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className="lg:hidden border-t border-[#ECE7DE] bg-white"
        >
          <div className="divide-y divide-[#ECE7DE] px-4">
            {NAV_LINKS.map((link) => {
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={isActive ? "page" : undefined}
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center justify-between min-h-[44px] py-2.5 text-[13px] font-medium text-slate-800 hover:text-[#D95D0F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D95D0F]/40"
                >
                  <span>{link.label}</span>
                  {isActive && (
                    <span className="text-[10px] font-mono-num uppercase text-[#D95D0F]">
                      Active
                    </span>
                  )}
                </Link>
              );
            })}
            <Link
              href="/sign-in"
              onClick={() => setMobileOpen(false)}
              className="flex items-center min-h-[44px] py-2.5 text-[13px] font-semibold text-[#D95D0F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D95D0F]/40"
            >
              Sign in
            </Link>
            <div className="py-3 text-[11px] font-mono-num text-slate-600">
              Control Room 1916 · Water 1913 · Power 1912 · Emergency 108
            </div>
          </div>
        </nav>
      )}
    </header>
  );
}
