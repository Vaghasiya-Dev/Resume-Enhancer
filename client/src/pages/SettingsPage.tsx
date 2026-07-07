import React, { useEffect, useState } from "react";
import api from "../services/api";

export default function SettingsPage() {
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [skills, setSkills] = useState("");

  const [autoApplyEnabled, setAutoApplyEnabled] = useState(false);
  const [appliedJobsThreshold, setAppliedJobsThreshold] = useState(5);
  const [resumeSelectionMode, setResumeSelectionMode] = useState("latest");
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<string | null>(null);

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      setLoading(true);
      const profileRes = await api.get("/settings/profile");
      setEmail(profileRes.data.email || "");
      setName(profileRes.data.name || "");
      setSkills(profileRes.data.skills || "");

      const settingsRes = await api.get("/settings");
      setAutoApplyEnabled(settingsRes.data.autoApplyEnabled);
      setAppliedJobsThreshold(settingsRes.data.appliedJobsThreshold);
      setResumeSelectionMode(settingsRes.data.resumeSelectionMode);
      setNotificationsEnabled(settingsRes.data.notificationsEnabled);
    } catch (err) {
      console.error("Failed to load settings:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSaving(true);
      setStatus(null);

      // Save profile
      await api.patch("/settings/profile", {
        name,
        skills,
      });

      // Save preferences
      await api.patch("/settings", {
        autoApplyEnabled,
        appliedJobsThreshold: Number(appliedJobsThreshold),
        resumeSelectionMode,
        notificationsEnabled,
      });

      setStatus("Settings saved successfully!");
    } catch (err: any) {
      setStatus(err.response?.data?.error || "Failed to save settings");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <h2 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent">
        Settings & Preferences
      </h2>

      {loading ? (
        <div className="text-slate-400 text-sm animate-pulse">Loading settings...</div>
      ) : (
        <form onSubmit={handleSave} className="space-y-6">
          {status && (
            <div className={`rounded-xl p-4 text-sm font-medium ${status.includes("failed") || status.includes("Failed") ? "bg-red-500/10 border border-red-500/20 text-red-300" : "bg-emerald-500/10 border border-emerald-500/20 text-emerald-300"}`}>
              {status}
            </div>
          )}

          {/* Account Profile Settings */}
          <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-6 shadow-md space-y-4">
            <h3 className="text-xl font-semibold text-white">Account Profile</h3>
            <div className="space-y-3">
              <div>
                <label className="mb-1 block text-sm text-slate-400">Email (Read-only)</label>
                <input
                  type="email"
                  disabled
                  value={email}
                  className="w-full rounded-xl border border-white/10 bg-slate-900/40 px-3 py-2 text-slate-400 focus:outline-none cursor-not-allowed text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm text-slate-400">Full Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. John Doe"
                  className="w-full rounded-xl border border-white/10 bg-slate-900/70 px-3 py-2 text-slate-100 placeholder:text-slate-500 focus:border-primary/70 focus:outline-none text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm text-slate-400">Primary Skills (CSV)</label>
                <input
                  type="text"
                  value={skills}
                  onChange={(e) => setSkills(e.target.value)}
                  placeholder="e.g. React, Node.js, TypeScript"
                  className="w-full rounded-xl border border-white/10 bg-slate-900/70 px-3 py-2 text-slate-100 placeholder:text-slate-500 focus:border-primary/70 focus:outline-none text-sm"
                />
              </div>
            </div>
          </div>

          {/* Automation settings */}
          <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-6 shadow-md space-y-4">
            <h3 className="text-xl font-semibold text-white">Auto-Apply Preferences</h3>
            <div className="space-y-4">
              <label className="flex items-start gap-3 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={autoApplyEnabled}
                  onChange={(e) => setAutoApplyEnabled(e.target.checked)}
                  className="mt-1 rounded bg-slate-900 border-white/10 text-cyan focus:ring-cyan"
                />
                <div>
                  <span className="text-sm font-medium text-slate-200">Enable background Auto-Apply</span>
                  <span className="text-xs text-slate-400 block mt-0.5">
                    Automatically submit queue applications when positions match your criteria.
                  </span>
                </div>
              </label>

              <label className="flex items-start gap-3 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={notificationsEnabled}
                  onChange={(e) => setNotificationsEnabled(e.target.checked)}
                  className="mt-1 rounded bg-slate-900 border-white/10 text-cyan focus:ring-cyan"
                />
                <div>
                  <span className="text-sm font-medium text-slate-200">Email notification matches</span>
                  <span className="text-xs text-slate-400 block mt-0.5">
                    Send email alert whenever matching job positions are ingested.
                  </span>
                </div>
              </label>

              <div className="grid gap-4 md:grid-cols-2 pt-2">
                <div>
                  <label className="mb-1 block text-sm text-slate-400">Daily Submission Threshold</label>
                  <input
                    type="number"
                    min="1"
                    max="50"
                    value={appliedJobsThreshold}
                    onChange={(e) => setAppliedJobsThreshold(Number(e.target.value))}
                    className="w-full rounded-xl border border-white/10 bg-slate-900/70 px-3 py-2 text-slate-100 focus:border-primary/70 focus:outline-none text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm text-slate-400">Resume Selection Strategy</label>
                  <select
                    value={resumeSelectionMode}
                    onChange={(e) => setResumeSelectionMode(e.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-slate-900/70 px-3 py-2 text-slate-100 focus:border-primary/70 focus:outline-none text-sm"
                  >
                    <option value="latest">Use Latest Optimized Version</option>
                    <option value="master">Use Original Master Resume</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-gradient-to-r from-primary to-cyan px-8 py-3 text-sm font-semibold text-white shadow-lg transition hover:scale-[1.01] hover:brightness-110 disabled:opacity-50"
            >
              {saving ? "Saving Preferences..." : "Save Settings"}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
