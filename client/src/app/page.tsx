"use client";

import { motion } from "framer-motion";
import {
  Activity,
  ArrowRight,
  Camera,
  CheckCircle2,
  Construction,
  Droplets,
  Flame,
  Globe2,
  HardHat,
  Lightbulb,
  MapPin,
  Scale,
  ShieldAlert,
  Trash2,
  Waves,
} from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";
import { PortalMasthead } from "@/components/layout/PortalMasthead";
import { SectionHeader } from "@/components/landing/SectionHeader";
import { StatusBoard } from "@/components/landing/StatusBoard";

/* ─── Real-Time Live Civic Pulses ────────────────────────────────── */
const LIVE_PULSES = [
  { text: "Pothole bitumen repair completed in Ward 7 (Indiranagar)", time: "Just now", type: "resolved", color: "#2E6A42" },
  { text: "Garbage overflow reported near Central Market (Ward 3)", time: "2 min ago", type: "reported", color: "#DC2626" },
  { text: "Citizen approved Before/After photo proof in Ward 12", time: "5 min ago", type: "verified", color: "#2E6A42" },
  { text: "CPWD Class I Contractor assigned to MG Road drainage work", time: "8 min ago", type: "contractor", color: "#2563EB" },
  { text: "RTI Act 2005 petition auto-drafted for water supply delay", time: "12 min ago", type: "escalated", color: "#D95D0F" },
];

/* ─── Civic Issue Categories ─────────────────────────────────────── */
const CIVIC_CATEGORIES = [
  { name: "Potholes & Roads", icon: Construction, sla: "72h SLA", demoBenchmark: "Demo SLA: 72h" },
  { name: "Garbage & Waste", icon: Trash2, sla: "24h SLA", demoBenchmark: "Demo SLA: 24h" },
  { name: "Water Supply & Leaks", icon: Droplets, sla: "24h SLA", demoBenchmark: "Demo SLA: 24h" },
  { name: "Streetlights & Power", icon: Lightbulb, sla: "48h SLA", demoBenchmark: "Demo SLA: 48h" },
  { name: "Drainage & Flooding", icon: Waves, sla: "36h SLA", demoBenchmark: "Demo SLA: 36h" },
  { name: "Public Safety & Sanitation", icon: ShieldAlert, sla: "48h SLA", demoBenchmark: "Demo SLA: 48h" },
];

const CAPABILITIES = [
  {
    index: "01",
    icon: Flame,
    title: "National India Map & Heatmap",
    description:
      "Interactive Leaflet map bounded to the Republic of India with real-time geospatial markers, density cluster heatmaps, and 50m duplicate prevention.",
  },
  {
    index: "02",
    icon: Activity,
    title: "Explainable Ward Health Scores",
    description:
      "Deterministic 0–100 municipal health score calculating SLA timeliness, resolution rates, low reopening ratios, and backlog density with diagnostic insights.",
  },
  {
    index: "03",
    icon: Camera,
    title: "Citizen Photo Verification",
    description:
      "Authorities upload mandatory resolution proof. Citizens inspect Before vs After photo proofs to approve resolution or reopen substandard repairs.",
  },
  {
    index: "04",
    icon: HardHat,
    title: "CPWD Contractor Engine",
    description:
      "Evaluated against a static CPWD open dataset with debarred blacklists and reliability scoring. Contractor assignment is simulated pending real municipal API integration.",
  },
  {
    index: "05",
    icon: Globe2,
    title: "Multilingual & Voice Input",
    description:
      "Native support for English, हिन्दी, and मराठी with in-browser voice recording, speech-to-text transcript generation, and automated translations.",
  },
  {
    index: "06",
    icon: Scale,
    title: "Automated RTI 2005 Filings",
    description:
      "When a civic grievance exceeds statutory 30-day deadlines, NagarWatch drafts complete Section 6(1) Right to Information petitions with official PDF download.",
  },
];

const HELPLINES = [
  { label: "Municipal Control Room", code: "1916" },
  { label: "Water Supply Emergency", code: "1913" },
  { label: "Electricity Board", code: "1912" },
  { label: "Disaster Management", code: "108" },
];

export default function LandingPage() {
  const [pulseIndex, setPulseIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setPulseIndex((prev) => (prev + 1) % LIVE_PULSES.length);
    }, 4000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#0A101D] selection:bg-[#D95D0F] selection:text-white font-sans">
      <PortalMasthead />

      {/* ── 1. HERO DOCKET ── */}
      <section aria-labelledby="hero-heading" className="border-b border-[#ECE7DE] py-10 md:py-16">
        <div className="max-w-7xl mx-auto px-4 md:px-6">
          <div className="grid lg:grid-cols-12 gap-10 lg:gap-8 items-start">
            {/* Left Docket Column */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: "easeOut" }}
              className="lg:col-span-7 space-y-6 text-left"
            >
              {/* Docket Meta Strip */}
              <dl className="border border-[#ECE7DE] bg-white rounded-lg grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-[#ECE7DE]">
                <div className="px-4 py-2">
                  <dt className="text-[9px] font-semibold uppercase tracking-widest text-slate-500">
                    REF. NO.
                  </dt>
                  <dd className="text-[11px] font-mono-num text-slate-800 mt-0.5">
                    NW/GRV/2026
                  </dd>
                </div>
                <div className="px-4 py-2">
                  <dt className="text-[9px] font-semibold uppercase tracking-widest text-slate-500">
                    ISSUED BY
                  </dt>
                  <dd className="text-[11px] font-mono-num text-slate-800 mt-0.5">
                    NagarWatch
                  </dd>
                </div>
                <div className="px-4 py-2">
                  <dt className="text-[9px] font-semibold uppercase tracking-widest text-slate-500">
                    JURISDICTION
                  </dt>
                  <dd className="text-[11px] font-mono-num text-slate-800 mt-0.5">
                    15 wards · All India
                  </dd>
                </div>
              </dl>

              {/* Status Line */}
              <div className="flex items-center gap-2 text-xs min-w-0">
                <span className="h-1.5 w-1.5 rounded-full bg-[#D95D0F] animate-pulse shrink-0" />
                <span className="text-[10px] font-mono-num uppercase text-[#2E6A42] font-semibold shrink-0">
                  SYSTEM OPERATIONAL
                </span>
                <span className="text-slate-400 shrink-0" aria-hidden="true">
                  ·
                </span>
                <p className="truncate text-[12px] text-slate-700 font-medium flex-1">
                  {LIVE_PULSES[pulseIndex].text}
                </p>
                <span className="text-[11px] font-mono-num text-slate-500 shrink-0">
                  {LIVE_PULSES[pulseIndex].time}
                </span>
              </div>

              {/* H1 */}
              <h1
                id="hero-heading"
                className="text-4xl sm:text-5xl md:text-[3.4rem] font-extrabold tracking-tight leading-[1.08] text-slate-900"
              >
                Report Civic Issues.
                <span className="block border-l-[3px] border-[#D95D0F] pl-4 my-1.5 text-[#D95D0F]">
                  Demand Action.
                </span>
                Track Results.
              </h1>

              {/* Subheadline */}
              <p className="text-[15px] sm:text-base text-slate-600 max-w-xl leading-relaxed font-normal">
                NagarWatch bridges Indian citizens directly with municipal authorities and official{" "}
                <strong className="text-slate-900 font-semibold">CPWD-enlisted contractors</strong>.
                Backed by <strong className="text-slate-900 font-semibold">intelligent civic triage</strong>,{" "}
                <strong className="text-slate-900 font-semibold">Before/After citizen verification</strong>,{" "}
                <strong className="text-slate-900 font-semibold">Sovereign India heatmaps</strong>, and{" "}
                <strong className="text-slate-900 font-semibold">RTI Act 2005 legal drafting</strong>.
              </p>

              {/* CTAs */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
                <Link
                  href="/citizen/submit"
                  className="inline-flex items-center justify-center gap-2 h-12 px-6 rounded-lg bg-[#D95D0F] hover:bg-[#B94E0C] text-white text-[13px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D95D0F]/40"
                >
                  <MapPin className="size-4" />
                  <span>File a Grievance</span>
                  <ArrowRight className="size-4" />
                </Link>
                <Link
                  href="/map"
                  className="inline-flex items-center justify-center gap-2 h-12 px-6 rounded-lg bg-white border border-[#D4D0C8] hover:border-[#0A101D] text-[#0A101D] text-[13px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D95D0F]/40"
                >
                  <Flame className="size-4 text-[#D95D0F]" />
                  <span>View Live Civic Map</span>
                </Link>
              </div>

              {/* Citizen Charter Strip */}
              <div className="border-y border-[#ECE7DE] grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-[#ECE7DE]">
                <div className="py-3 sm:pr-4">
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-900">
                    <CheckCircle2 className="size-3.5 text-[#2E6A42] shrink-0" />
                    <span>100% Free &amp; Public</span>
                  </div>
                  <p className="text-[10px] text-slate-500 mt-0.5 pl-5">No fees, no paywall</p>
                </div>
                <div className="py-3 sm:px-4">
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-900">
                    <CheckCircle2 className="size-3.5 text-[#2E6A42] shrink-0" />
                    <span>Strict SLA Timers</span>
                  </div>
                  <p className="text-[10px] text-slate-500 mt-0.5 pl-5">24–72h by service</p>
                </div>
                <div className="py-3 sm:pl-4">
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-900">
                    <CheckCircle2 className="size-3.5 text-[#2E6A42] shrink-0" />
                    <span>CPWD Contractor Audit</span>
                  </div>
                  <p className="text-[10px] text-slate-500 mt-0.5 pl-5">
                    Debarment &amp; licence checks
                  </p>
                </div>
              </div>

              {/* Footnote */}
              <p className="text-[10px] text-slate-500 italic">
                Figures shown on this page are sample demo benchmarks unless marked live.
              </p>
            </motion.div>

            {/* Right Docket Column */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.08, ease: "easeOut" }}
              className="lg:col-span-5"
            >
              <StatusBoard />
            </motion.div>
          </div>
        </div>
      </section>

      {/* ── 2. SECTION 02 — STATISTICS BAND ── */}
      <section aria-labelledby="stats-heading" className="bg-[#0A101D] text-white border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 md:px-6">
          <div className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <h2 id="stats-heading" className="text-[10px] font-mono-num uppercase tracking-[0.2em] text-slate-300">
              SECTION 02 — CIVIC PERFORMANCE
            </h2>
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-mono-num uppercase bg-[#0A101D]/20 text-amber-300 border border-[#F59E0B]/30 w-fit">
              Sample Figures / Demo Benchmarks (Simulated, not live metrics)
            </span>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 divide-y md:divide-y-0 md:divide-x divide-white/10 border-t border-white/10">
            <div className="px-4 sm:px-6 py-8 space-y-1.5">
              <div className="text-4xl md:text-5xl font-bold font-mono-num text-white tracking-tight">
                50,000<span className="text-[#D95D0F]">+</span>
              </div>
              <div className="text-[11px] font-semibold uppercase tracking-widest text-white/80">
                Complaints Resolved
              </div>
              <p className="text-[10px] font-mono-num text-[#F59E0B]/80">[Sample Demo Figure]</p>
            </div>

            <div className="px-4 sm:px-6 py-8 space-y-1.5">
              <div className="text-4xl md:text-5xl font-bold font-mono-num text-white tracking-tight">
                85.4<span className="text-emerald-400">%</span>
              </div>
              <div className="text-[11px] font-semibold uppercase tracking-widest text-white/80">
                SLA Compliance Rate
              </div>
              <p className="text-[10px] font-mono-num text-[#F59E0B]/80">[Target Demo Benchmark]</p>
            </div>

            <div className="px-4 sm:px-6 py-8 space-y-1.5">
              <div className="text-4xl md:text-5xl font-bold font-mono-num text-white tracking-tight">
                24 <span className="text-[#2563EB] text-2xl md:text-3xl font-bold">Hours</span>
              </div>
              <div className="text-[11px] font-semibold uppercase tracking-widest text-white/80">
                Avg Response Speed
              </div>
              <p className="text-[10px] font-mono-num text-[#F59E0B]/80">[Simulated Target]</p>
            </div>

            <div className="px-4 sm:px-6 py-8 space-y-1.5">
              <div className="text-4xl md:text-5xl font-bold font-mono-num text-white tracking-tight">
                15 <span className="text-[#F59E0B] text-2xl md:text-3xl font-bold">Wards</span>
              </div>
              <div className="text-[11px] font-semibold uppercase tracking-widest text-white/80">
                Under Active Watch
              </div>
              <p className="text-[10px] font-mono-num text-[#F59E0B]/80">[Demo Coverage]</p>
            </div>
          </div>
        </div>
      </section>

      {/* ── 3. SECTION 03 — PLATFORM CAPABILITIES ── */}
      <section id="features" aria-labelledby="capabilities-heading" className="py-16 md:py-24 bg-[#FAF8F5] border-b border-[#ECE7DE]">
        <div className="max-w-7xl mx-auto px-4 md:px-6 space-y-10">
          <SectionHeader
            index="03"
            label="PLATFORM CAPABILITIES"
            title="Speed, Scientific Precision & Legal Accountability"
            description="Every tool required for residents, ward officers, and municipal commissioners to run a transparent city."
            headingId="capabilities-heading"
          />

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 border-t border-l border-[#ECE7DE] bg-white">
            {CAPABILITIES.map((cap) => {
              const Icon = cap.icon;
              return (
                <div
                  key={cap.index}
                  className="p-6 md:p-7 border-r border-b border-[#ECE7DE] bg-white hover:bg-[#FAF8F5] transition-colors space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-mono-num text-[#D95D0F] font-semibold">
                      {cap.index}
                    </span>
                    <Icon className="size-5 text-slate-700" />
                  </div>
                  <h3 className="text-[15px] font-bold text-slate-900">{cap.title}</h3>
                  <p className="text-[13px] text-slate-600 leading-relaxed">{cap.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── 4. SECTION 04 — SERVICE & SLA DIRECTORY ── */}
      <section aria-labelledby="services-heading" className="py-16 md:py-20 bg-white border-b border-[#ECE7DE]">
        <div className="max-w-7xl mx-auto px-4 md:px-6 space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <SectionHeader
              index="04"
              label="MUNICIPAL SERVICES"
              title="Civic Issues Handled with Enforced SLAs"
              headingId="services-heading"
            />
            <Link
              href="/citizen/submit"
              className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 rounded-lg border border-[#D4D0C8] hover:border-[#0A101D] bg-white text-[13px] font-semibold text-slate-800 transition-colors w-fit shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D95D0F]/40"
            >
              <span>Report Any Civic Issue</span>
              <ArrowRight className="size-3.5" />
            </Link>
          </div>

          {/* Desktop Table */}
          <div className="hidden md:block border-t border-[#ECE7DE]">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#ECE7DE]">
                  <th scope="col" className="py-3 pr-4 text-[10px] font-semibold uppercase tracking-widest text-slate-500">
                    SERVICE
                  </th>
                  <th scope="col" className="py-3 px-4 text-[10px] font-semibold uppercase tracking-widest text-slate-500">
                    SLA
                  </th>
                  <th scope="col" className="py-3 px-4 text-[10px] font-semibold uppercase tracking-widest text-slate-500">
                    RESOLVED (SAMPLE)
                  </th>
                  <th scope="col" className="py-3 pl-4 text-right text-[10px] font-semibold uppercase tracking-widest text-slate-500">
                    ACTION
                  </th>
                </tr>
              </thead>
              <tbody>
                {CIVIC_CATEGORIES.map((cat) => {
                  const Icon = cat.icon;
                  return (
                    <tr key={cat.name} className="border-b border-[#ECE7DE] hover:bg-[#FAF8F5] transition-colors">
                      <td className="py-3.5 pr-4">
                        <div className="flex items-center gap-3">
                          <Icon className="size-4 text-[#D95D0F] shrink-0" />
                          <span className="text-[13px] font-semibold text-slate-900">{cat.name}</span>
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="inline-block text-[11px] font-mono-num px-2 py-0.5 rounded-md bg-[#FAF8F5] border border-[#ECE7DE] text-slate-800">
                          {cat.sla}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-[12px] font-mono-num text-slate-600">
                        {cat.demoBenchmark}
                      </td>
                      <td className="py-3.5 pl-4 text-right">
                        <Link
                          href="/citizen/submit"
                          className="text-[13px] font-semibold text-[#D95D0F] hover:text-[#B94E0C] transition-colors inline-flex items-center gap-1"
                        >
                          File <ArrowRight className="size-3.5" />
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile Stacked Rows (360px safe, zero horizontal scroll) */}
          <div className="md:hidden divide-y divide-[#ECE7DE] border-y border-[#ECE7DE]">
            {CIVIC_CATEGORIES.map((cat) => {
              const Icon = cat.icon;
              return (
                <div key={cat.name} className="py-3.5 flex items-start justify-between gap-3">
                  <div className="flex items-start gap-2.5 min-w-0">
                    <Icon className="size-4 text-[#D95D0F] shrink-0 mt-0.5" />
                    <div className="min-w-0">
                      <p className="text-[13px] font-semibold text-slate-900">{cat.name}</p>
                      <p className="text-[11px] font-mono-num text-slate-500 mt-0.5">{cat.demoBenchmark}</p>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-1 shrink-0">
                    <span className="text-[10px] font-mono-num px-2 py-0.5 rounded-md bg-[#FAF8F5] border border-[#ECE7DE] text-slate-800">
                      {cat.sla}
                    </span>
                    <Link
                      href="/citizen/submit"
                      className="text-[12px] font-semibold text-[#D95D0F] hover:text-[#B94E0C] min-h-[44px] inline-flex items-center gap-1"
                    >
                      File <ArrowRight className="size-3" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── 5. SECTION 05 — HOW IT WORKS ── */}
      <section id="how-it-works" aria-labelledby="how-heading" className="py-16 md:py-24 bg-[#FAF8F5] border-b border-[#ECE7DE]">
        <div className="max-w-7xl mx-auto px-4 md:px-6 space-y-12">
          <SectionHeader
            index="05"
            label="HOW IT WORKS"
            title="How NagarWatch Delivers Results"
            description="Fixing local civic infrastructure takes less than 2 minutes from your smartphone."
            headingId="how-heading"
          />

          <div className="relative">
            {/* Horizontal hairline across the centre of step numbers on desktop */}
            <div
              aria-hidden="true"
              className="hidden md:block absolute top-5 left-0 right-0 border-t border-[#ECE7DE]"
            />

            <ol className="relative z-10 grid md:grid-cols-3 gap-8">
              <li className="space-y-3">
                <div className="h-10 w-10 rounded-md bg-white border border-[#ECE7DE] flex items-center justify-center text-[13px] font-mono-num font-bold text-[#D95D0F]">
                  01
                </div>
                <h3 className="text-[15px] font-bold text-slate-900">
                  Snap Photo or Voice Record
                </h3>
                <p className="text-[13px] text-slate-600 leading-relaxed">
                  Capture the road hazard or speak your grievance in your native state language. Automated triage detects category, severity, and location.
                </p>
              </li>

              <li className="space-y-3">
                <div className="h-10 w-10 rounded-md bg-white border border-[#ECE7DE] flex items-center justify-center text-[13px] font-mono-num font-bold text-[#D95D0F]">
                  02
                </div>
                <h3 className="text-[15px] font-bold text-slate-900">
                  CPWD Contractor Dispatched
                </h3>
                <p className="text-[13px] text-slate-600 leading-relaxed">
                  Work order assigned to verified municipal contractor with strict SLA countdown timer and automated escalation triggers.
                </p>
                <p className="text-[10px] text-slate-600 border-l-2 border-[#F59E0B] pl-2.5 leading-relaxed">
                  Note: Contractor assignment is simulated pending real municipal integration; CPWD registry is a static dataset.
                </p>
              </li>

              <li className="space-y-3">
                <div className="h-10 w-10 rounded-md bg-white border border-[#ECE7DE] flex items-center justify-center text-[13px] font-mono-num font-bold text-[#D95D0F]">
                  03
                </div>
                <h3 className="text-[15px] font-bold text-slate-900">
                  Citizen Verification &amp; Close
                </h3>
                <p className="text-[13px] text-slate-600 leading-relaxed">
                  Inspect side-by-side Before/After repair photos. Approve the resolution or reopen with one click if the work is incomplete.
                </p>
              </li>
            </ol>
          </div>
        </div>
      </section>

      {/* ── 6. SECTION 06 — PUBLIC NOTICE CTA ── */}
      <section aria-labelledby="notice-heading" className="py-16 md:py-20 bg-[#FAF8F5]">
        <div className="max-w-5xl mx-auto px-4 md:px-6">
          <div className="bg-white border border-[#ECE7DE] rounded-lg overflow-hidden shadow-sm">
            <div className="h-1 bg-[#D95D0F]" />
            <div className="p-8 md:p-12 text-center space-y-5">
              <p className="label-micro">
                <span className="font-mono-num text-[#D95D0F]">SECTION 06</span>
                <span className="mx-1.5 text-slate-400">—</span>
                <span>PUBLIC NOTICE</span>
              </p>
              <h2
                id="notice-heading"
                className="text-3xl md:text-4xl font-extrabold tracking-tight text-slate-900"
              >
                Ready to Build a Cleaner, Safer City?
              </h2>
              <p className="text-[15px] text-slate-600 max-w-2xl mx-auto leading-relaxed">
                Report your first civic issue in under 2 minutes. Free, transparent, and legally protected under Indian municipal governance.
              </p>

              <div className="flex flex-col sm:flex-row gap-3 justify-center pt-1">
                <Link
                  href="/citizen/submit"
                  className="inline-flex items-center justify-center h-12 px-6 rounded-lg bg-[#D95D0F] hover:bg-[#B94E0C] text-white text-[13px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D95D0F]/40"
                >
                  File a Grievance Now
                </Link>
                <Link
                  href="/map"
                  className="inline-flex items-center justify-center h-12 px-6 rounded-lg bg-white border border-[#D4D0C8] hover:border-[#0A101D] text-[#0A101D] text-[13px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D95D0F]/40"
                >
                  Open Sovereign India Map
                </Link>
              </div>

              <p className="pt-5 border-t border-[#ECE7DE] text-[10px] font-mono-num text-slate-500">
                No fees · SLA-backed · RTI Act 2005 escalation available
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ── 7. MUNICIPAL DIRECTORY FOOTER ── */}
      <footer className="bg-[#0A101D] text-slate-300 text-xs border-t border-white/10 py-14">
        <div className="max-w-7xl mx-auto px-4 md:px-6 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8 md:gap-0 md:divide-x divide-white/10">
          {/* Column 1: Brand */}
          <div className="space-y-3 md:pr-8">
            <Image
              src="/Navbar.png"
              alt="NagarWatch"
              width={180}
              height={44}
              className="h-8 w-auto invert opacity-95"
            />
            <p className="text-slate-400 text-[12px] leading-relaxed">
              India&apos;s real-time civic intelligence and governance platform empowering citizens with AI vision, CPWD contractor transparency, and RTI Act 2005 legal enforcement.
            </p>
          </div>

          {/* Column 2: Quick Access */}
          <div className="space-y-3 md:px-8">
            <p className="text-[10px] font-semibold uppercase tracking-widest text-white">
              Quick Access
            </p>
            <ul className="space-y-2 text-[12px]">
              <li>
                <Link href="/map" className="hover:text-white transition-colors">
                  Live Civic Map &amp; Heatmap
                </Link>
              </li>
              <li>
                <Link href="/complaints" className="hover:text-white transition-colors">
                  Public Grievances Feed
                </Link>
              </li>
              <li>
                <Link href="/contractors" className="hover:text-white transition-colors">
                  CPWD Contractor Scorecards
                </Link>
              </li>
              <li>
                <Link href="/analytics" className="hover:text-white transition-colors">
                  Ward Health Index
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Legal & Governance */}
          <div className="space-y-3 md:px-8">
            <p className="text-[10px] font-semibold uppercase tracking-widest text-white">
              Legal &amp; Governance
            </p>
            <ul className="space-y-2 text-[12px]">
              <li>
                <Link href="/citizen/rti" className="hover:text-white transition-colors">
                  Right to Information (RTI 2005)
                </Link>
              </li>
              <li>
                <Link href="/docs" className="hover:text-white transition-colors">
                  Citizen Charter &amp; SLA Timers
                </Link>
              </li>
              <li>
                <a href="#" className="hover:text-white transition-colors">
                  Open Civic Data API
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-white transition-colors">
                  Privacy &amp; Data Protection
                </a>
              </li>
            </ul>
          </div>

          {/* Column 4: Emergency Helplines */}
          <div className="space-y-3 md:pl-8">
            <p className="text-[10px] font-semibold uppercase tracking-widest text-white">
              Emergency Civic Helplines
            </p>
            <ul className="space-y-2 text-[12px] text-slate-300">
              {HELPLINES.map((line) => (
                <li key={line.code} className="flex items-center justify-between gap-3">
                  <span>{line.label}</span>
                  <span className="font-mono-num font-semibold text-white text-right">
                    {line.code}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 md:px-6 mt-10 pt-6 border-t border-white/10 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 text-[10px] text-slate-400">
          <p className="shrink-0">© 2026 NagarWatch · Built for Indian municipal governance</p>
          <p className="max-w-2xl md:text-right leading-relaxed text-slate-400">
            NagarWatch is an independent civic-technology platform. It is not a government body and is not affiliated with, endorsed by, or acting on behalf of any municipal corporation, state government or the Government of India.
          </p>
        </div>
      </footer>
    </div>
  );
}
