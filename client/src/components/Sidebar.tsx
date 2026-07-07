import React from "react";
import { useLocation, useNavigate } from "react-router-dom";

const navItems = [
  { label: "Dashboard", path: "/" },
  { label: "Resume Manager", path: "/resume" },
  { label: "Job Search", path: "/jobs" },
  { label: "Auto-Apply Queue", path: "/queue" },
  { label: "Analytics", path: "/analytics" },
  { label: "Settings", path: "/settings" },
];

export default function Sidebar() {
  const location = useLocation();
  const navigate = useNavigate();

  return (
    <aside className="rounded-2xl border border-white/10 bg-white/[0.02] p-5 shadow-[0_10px_30px_rgba(2,6,23,0.45)]">
      <div className="mb-4">
        <div className="font-bold">Overview</div>
        <div className="text-sm text-slate-400">Your application activity and quick links</div>
      </div>

      <div className="space-y-1">
        {navItems.map((item) => (
          <button
            key={item.path}
            onClick={() => navigate(item.path)}
            type="button"
            className={
              location.pathname === item.path
                ? "w-full rounded-xl bg-gradient-to-r from-primary/20 to-cyan/10 px-3 py-2 text-left text-sm font-medium text-white"
                : "w-full rounded-xl px-3 py-2 text-left text-sm text-slate-400 transition hover:bg-white/5 hover:text-slate-200"
            }
          >
            {item.label}
          </button>
        ))}
      </div>
    </aside>
  );
}
