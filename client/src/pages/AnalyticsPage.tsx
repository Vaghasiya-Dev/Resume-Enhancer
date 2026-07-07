import React, { useEffect, useState } from "react";
import api from "../services/api";

interface StatsSummary {
  totalApplications: number;
  appliedCount: number;
  interviewCount: number;
  rejectedCount: number;
  offeredCount: number;
  responseRate: number;
  atsScore: number;
  resumesCount: number;
}

export default function AnalyticsPage() {
  const [stats, setStats] = useState<StatsSummary | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      const res = await api.get("/analytics");
      setStats(res.data.summary);
    } catch (err) {
      console.error("Failed to load analytics:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <h2 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent">
        Job Application Analytics
      </h2>

      {loading ? (
        <div className="text-slate-400 text-sm animate-pulse">Loading dashboard analytics...</div>
      ) : !stats ? (
        <div className="text-slate-400 text-sm">Failed to retrieve analytics.</div>
      ) : (
        <div className="space-y-6">
          {/* Summary Row */}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-6 shadow-md border-l-primary/30 border-l-2">
              <div className="text-sm text-slate-400 font-medium">Applications Sent</div>
              <div className="mt-2 text-4xl font-bold text-white">{stats.totalApplications}</div>
              <div className="text-xs text-slate-400 mt-1">Total trackable targets</div>
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-6 shadow-md border-l-cyan/30 border-l-2">
              <div className="text-sm text-slate-400 font-medium">Interviews Scheduled</div>
              <div className="mt-2 text-4xl font-bold text-cyan">{stats.interviewCount}</div>
              <div className="text-xs text-slate-400 mt-1">HR & Technical rounds</div>
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-6 shadow-md border-l-emerald-500/30 border-l-2">
              <div className="text-sm text-slate-400 font-medium">Avg ATS Score</div>
              <div className="mt-2 text-4xl font-bold text-emerald-400">{stats.atsScore}%</div>
              <div className="text-xs text-slate-400 mt-1">Across tailored resumes</div>
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-6 shadow-md border-l-purple-500/30 border-l-2">
              <div className="text-sm text-slate-400 font-medium">Response Rate</div>
              <div className="mt-2 text-4xl font-bold text-purple-400">{stats.responseRate}%</div>
              <div className="text-xs text-slate-400 mt-1">Recruiter replies</div>
            </div>
          </div>

          {/* Breakdown cards */}
          <div className="grid gap-6 md:grid-cols-2">
            <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-5 shadow-md">
              <h3 className="text-lg font-semibold text-white mb-4">Application Status Breakdown</h3>
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between text-xs mb-1 text-slate-400">
                    <span>Active/Applied</span>
                    <span className="font-semibold">{stats.appliedCount} / {stats.totalApplications}</span>
                  </div>
                  <div className="w-full bg-slate-900 rounded-full h-2">
                    <div
                      className="bg-primary h-2 rounded-full"
                      style={{ width: `${stats.totalApplications > 0 ? (stats.appliedCount / stats.totalApplications) * 100 : 0}%` }}
                    ></div>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-xs mb-1 text-slate-400">
                    <span>Interview Scheduled</span>
                    <span className="font-semibold text-cyan">{stats.interviewCount} / {stats.totalApplications}</span>
                  </div>
                  <div className="w-full bg-slate-900 rounded-full h-2">
                    <div
                      className="bg-cyan h-2 rounded-full"
                      style={{ width: `${stats.totalApplications > 0 ? (stats.interviewCount / stats.totalApplications) * 100 : 0}%` }}
                    ></div>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-xs mb-1 text-slate-400">
                    <span>Offer Received</span>
                    <span className="font-semibold text-emerald-400">{stats.offeredCount} / {stats.totalApplications}</span>
                  </div>
                  <div className="w-full bg-slate-900 rounded-full h-2">
                    <div
                      className="bg-emerald-400 h-2 rounded-full"
                      style={{ width: `${stats.totalApplications > 0 ? (stats.offeredCount / stats.totalApplications) * 100 : 0}%` }}
                    ></div>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-xs mb-1 text-slate-400">
                    <span>Rejected</span>
                    <span className="font-semibold text-red-400">{stats.rejectedCount} / {stats.totalApplications}</span>
                  </div>
                  <div className="w-full bg-slate-900 rounded-full h-2">
                    <div
                      className="bg-red-400 h-2 rounded-full"
                      style={{ width: `${stats.totalApplications > 0 ? (stats.rejectedCount / stats.totalApplications) * 100 : 0}%` }}
                    ></div>
                  </div>
                </div>
              </div>
            </div>

            {/* Assets Strength */}
            <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-5 shadow-md flex flex-col justify-between">
              <div>
                <h3 className="text-lg font-semibold text-white mb-2">Resume Assets Audit</h3>
                <p className="text-xs text-slate-400 mb-4 leading-relaxed">
                  Your primary master resumes uploaded and active tailored copies. Run ATS analysis regularly to keep matches above 80%.
                </p>
                <div className="space-y-2 text-sm text-slate-300">
                  <div className="flex justify-between p-3 bg-slate-900/40 rounded-xl border border-white/5">
                    <span>Primary Resumes Uploaded</span>
                    <span className="font-semibold text-white">{stats.resumesCount}</span>
                  </div>
                  <div className="flex justify-between p-3 bg-slate-900/40 rounded-xl border border-white/5">
                    <span>Optimized ATS Score Target</span>
                    <span className="font-semibold text-cyan">&gt; 80%</span>
                  </div>
                </div>
              </div>
              
              <div className="text-xs text-slate-500 italic mt-4">
                Stats sync in real time with SQLite.
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
