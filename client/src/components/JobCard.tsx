import React from "react";

type Props = {
  title: string;
  company: string;
  location?: string;
  skills?: string[];
};

export default function JobCard({ title, company, location, skills = [] }: Props) {
  return (
    <div className="flex items-start justify-between gap-3 rounded-2xl border border-white/10 bg-white/[0.02] p-4 shadow-[0_8px_24px_rgba(2,6,23,0.35)]">
      <div className="flex-1">
        <h3 className="mb-1 text-xl font-bold leading-tight">{title}</h3>
        <div className="text-slate-400">
          {company} · {location || "Remote"}
        </div>
        <div className="mt-2 flex flex-wrap gap-2">
          {skills.slice(0, 6).map((s) => (
            <div key={s} className="rounded-lg border border-white/10 bg-white/5 px-2 py-1 text-xs text-slate-300">
              {s}
            </div>
          ))}
        </div>
      </div>
      <div className="flex flex-col gap-2 text-right">
        <button className="rounded-xl bg-gradient-to-r from-primary to-cyan px-4 py-2 text-sm font-semibold text-white transition hover:brightness-110">
          Apply
        </button>
        <div className="text-xs text-slate-400">ATS 78%</div>
      </div>
    </div>
  );
}
