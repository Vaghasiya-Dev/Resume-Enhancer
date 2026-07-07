import React from "react";

type Props = {
  name: string;
  date?: string;
  score?: number;
};

export default function ResumeCard({ name, date, score }: Props) {
  return (
    <div className="rounded-xl border border-white/10 bg-slate-900/60 p-4">
      <div className="flex items-center justify-between">
        <div>
          <div className="font-bold text-slate-100">{name}</div>
          <div className="text-sm text-slate-400">{date || "-"}</div>
        </div>
        <div className="text-right">
          <div className="font-bold text-slate-100">{score ?? "-"}%</div>
          <div className="text-xs text-slate-400">ATS score</div>
        </div>
      </div>
    </div>
  );
}
