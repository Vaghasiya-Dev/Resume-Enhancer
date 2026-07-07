import React from "react";
import { UserButton } from "@clerk/clerk-react";

export default function Header() {
  return (
    <header className="col-span-full flex flex-col gap-3 rounded-2xl border border-white/10 bg-white/[0.02] p-3 shadow-[0_10px_30px_rgba(2,6,23,0.45)] md:flex-row md:items-center md:justify-between md:p-4">
      <div className="flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-cyan text-lg font-bold text-white">AJ</div>
        <div>
          <div className="text-lg font-bold">Auto Job Apply</div>
          <div className="text-xs text-slate-400">AI-powered resume tailoring and auto-apply</div>
        </div>
      </div>

      <div className="w-full max-w-2xl">
        <input
          placeholder="Search jobs, companies, skills..."
          className="w-full rounded-xl border border-white/10 bg-slate-900/70 px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:border-primary/70 focus:outline-none"
        />
      </div>

      <div className="flex items-center gap-2">
        <button className="rounded-xl bg-gradient-to-r from-primary to-cyan px-4 py-2 text-sm font-semibold text-white shadow-[0_10px_20px_rgba(124,58,237,0.2)] transition hover:brightness-110">
          New Application
        </button>
        <UserButton
          afterSignOutUrl="/"
          appearance={{
            elements: {
              avatarBox: "h-10 w-10 rounded-xl ring-1 ring-white/20",
            },
          }}
        />
      </div>
    </header>
  );
}
