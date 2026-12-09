import Image from "next/image";
import { Camera, Flame, HardHat, Scale, Sparkles } from "lucide-react";

const BOARD_ROWS = [
  {
    index: "01",
    icon: Flame,
    title: "India Civic Heatmap",
    description: "Sovereign bounded map with density hotspot tracking",
    chip: "ACTIVE",
    chipClass: "bg-emerald-50 text-[#2E6A42] border-emerald-200",
  },
  {
    index: "02",
    icon: Sparkles,
    title: "AI Civic Triage",
    description: "Auto-categorizes severity, dept, and SLA routing",
    chip: "BETA",
    chipClass: "bg-amber-50 text-amber-800 border-amber-200",
  },
  {
    index: "03",
    icon: Camera,
    title: "Citizen Proof Audit",
    description: "Before/After photo matrix with confirm/reopen flow",
    chip: "LIVE",
    chipClass: "bg-emerald-50 text-[#2E6A42] border-emerald-200",
  },
  {
    index: "04",
    icon: Scale,
    title: "Legal RTI 2005",
    description: "Auto-generates Sec 6(1) petitions on SLA delay",
    chip: "STATUTORY",
    chipClass: "bg-blue-50 text-[#2563EB] border-blue-200",
  },
];

export function StatusBoard() {
  return (
    <div className="relative lg:sticky lg:top-24">
      {/* Subtle custom circular stamp (not a State Emblem) */}
      <div
        aria-hidden="true"
        className="hidden sm:flex pointer-events-none select-none absolute -top-5 -right-5 z-0 h-24 w-24 rounded-full border-[1.5px] border-dashed border-[#D95D0F]/30 items-center justify-center text-center -rotate-8 opacity-60"
      >
        <span className="text-[8px] font-mono-num font-semibold uppercase tracking-[0.14em] text-[#D95D0F] px-2 leading-tight">
          NAGARWATCH · CIVIC ACCOUNTABILITY
        </span>
      </div>

      <div className="relative z-10 bg-white border border-[#ECE7DE] rounded-lg shadow-sm overflow-hidden">
        {/* Header Bar */}
        <div className="bg-[#0A101D] text-white px-4 py-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <Image
              src="/favicon.png"
              alt="NagarWatch Seal"
              width={20}
              height={20}
              className="rounded-sm object-contain"
            />
            <span className="text-[11px] font-bold uppercase tracking-widest">
              CIVIC STATUS BOARD
            </span>
          </div>
          <span className="inline-flex items-center gap-1.5 text-[10px] font-mono-num text-emerald-300">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            LIVE 24/7
          </span>
        </div>

        {/* 3px terracotta rule */}
        <div className="h-[3px] bg-[#D95D0F]" />

        {/* 4 Ruled Rows */}
        <div>
          {BOARD_ROWS.map((row) => {
            const Icon = row.icon;
            return (
              <div
                key={row.index}
                className="grid grid-cols-[auto_1fr_auto] items-start gap-3 px-4 py-3.5 border-b border-[#ECE7DE] hover:bg-[#FAF8F5] transition-colors"
              >
                <div className="flex items-center gap-2 pt-0.5">
                  <span className="text-[10px] font-mono-num text-slate-400">
                    {row.index}
                  </span>
                  <span className="h-7 w-7 rounded-md bg-[#FAF8F5] border border-[#ECE7DE] flex items-center justify-center text-[#D95D0F]">
                    <Icon className="size-3.5" />
                  </span>
                </div>

                <div className="min-w-0">
                  <h3 className="text-[12px] font-bold text-slate-900 leading-snug">
                    {row.title}
                  </h3>
                  <p className="text-[11px] text-slate-500 leading-snug line-clamp-2 mt-0.5">
                    {row.description}
                  </p>
                </div>

                <span
                  className={`text-[9px] font-mono-num uppercase px-2 py-0.5 rounded-full border shrink-0 mt-0.5 ${row.chipClass}`}
                >
                  {row.chip}
                </span>
              </div>
            );
          })}
        </div>

        {/* Footer */}
        <div className="bg-[#FAF8F5] px-4 py-3 space-y-1">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <HardHat className="size-3.5 text-[#D95D0F] shrink-0" />
              <span className="text-[11px] font-bold text-slate-800">
                CPWD Contractor Registry
              </span>
            </div>
            <span className="text-[9px] font-mono-num uppercase px-2 py-0.5 rounded-full bg-white border border-[#ECE7DE] text-slate-600">
              SAMPLE BENCHMARK
            </span>
          </div>
          <p className="text-[10px] text-slate-500">
            Registry is a static CPWD dataset · contractor assignment simulated
          </p>
        </div>
      </div>
    </div>
  );
}
