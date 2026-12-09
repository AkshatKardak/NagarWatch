import React from "react";

interface SectionHeaderProps {
  index: string;
  label: string;
  title: string;
  description?: string;
  align?: "left" | "center";
  headingId?: string;
}

export function SectionHeader({
  index,
  label,
  title,
  description,
  align = "left",
  headingId,
}: SectionHeaderProps) {
  const isCentered = align === "center";

  return (
    <div className={isCentered ? "max-w-2xl mx-auto text-center space-y-3" : "max-w-3xl space-y-3"}>
      <p className="label-micro">
        <span className="font-mono-num text-[#D95D0F]">SECTION {index}</span>
        <span className="mx-1.5 text-slate-400">—</span>
        <span>{label}</span>
      </p>

      <h2
        id={headingId}
        className={`text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 border-l-[3px] border-[#D95D0F] pl-4 ${
          isCentered ? "inline-block text-left" : ""
        }`}
      >
        {title}
      </h2>

      {description && (
        <p
          className={`text-[15px] text-slate-600 leading-relaxed max-w-2xl ${
            isCentered ? "mx-auto" : ""
          }`}
        >
          {description}
        </p>
      )}
    </div>
  );
}
