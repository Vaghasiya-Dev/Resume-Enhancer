import React, { useEffect, useState } from "react";
import api from "../services/api";

interface QueuedApp {
  id: string;
  jobId: string;
  status: string;
  appliedAt: string;
  notes?: string;
  queueStatus: "pending" | "in_progress" | "completed";
}

interface Job {
  id: string;
  title: string;
  company: string;
}

export default function AutoApplyQueuePage() {
  const [queuedApps, setQueuedApps] = useState<QueuedApp[]>([]);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedAppId, setExpandedAppId] = useState<string | null>(null);
  const [stats, setStats] = useState({ pending: 0, inProgress: 0, completed: 0 });

  useEffect(() => {
    fetchJobs();
    fetchQueueData();

    // Set up polling to check queue status and logs in real time
    const interval = setInterval(fetchQueueData, 3000);
    return () => clearInterval(interval);
  }, []);

  const fetchJobs = async () => {
    try {
      const response = await api.get("/job");
      setJobs(response.data.jobs || []);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchQueueData = async () => {
    try {
      const res = await api.get("/queue");
      setQueuedApps(res.data.applications || []);
      setStats(res.data.stats || { pending: 0, inProgress: 0, completed: 0 });
    } catch (err) {
      console.error("Failed to poll queue data:", err);
    } finally {
      setLoading(false);
    }
  };

  const getJobDetails = (jobId: string) => {
    const job = jobs.find((j) => j.id === jobId);
    return job ? { title: job.title, company: job.company } : { title: "Job Opening", company: "Target Company" };
  };

  const handleRetry = async (id: string) => {
    try {
      await api.post(`/queue/${id}/retry`);
      fetchQueueData();
    } catch (err) {
      alert("Failed to retry application");
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="space-y-6">
      <h2 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent">
        Auto-Apply Worker Queue
      </h2>

      {/* Stats Cards */}
      <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-5 shadow-md">
        <h3 className="mb-4 text-xl font-semibold text-white">Queue Statistics</h3>
        <div className="grid gap-4 md:grid-cols-3">
          <div className="rounded-xl bg-slate-900/60 p-4 text-center border border-white/5">
            <div className="text-3xl font-bold text-slate-300">{stats.pending}</div>
            <div className="text-xs text-slate-400 mt-1 uppercase tracking-wider">Pending Tasks</div>
          </div>
          <div className="rounded-xl bg-slate-900/60 p-4 text-center border border-cyan/15">
            <div className="text-3xl font-bold text-cyan animate-pulse">{stats.inProgress}</div>
            <div className="text-xs text-slate-400 mt-1 uppercase tracking-wider">In Progress</div>
          </div>
          <div className="rounded-xl bg-slate-900/60 p-4 text-center border border-green-500/10">
            <div className="text-3xl font-bold text-green-400">{stats.completed}</div>
            <div className="text-xs text-slate-400 mt-1 uppercase tracking-wider">Completed This Week</div>
          </div>
        </div>
      </div>

      {/* Queue items */}
      <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-6 shadow-md">
        <h3 className="mb-4 text-xl font-semibold text-white">Active Queue Submissions</h3>

        {loading ? (
          <div className="text-slate-400 text-sm animate-pulse">Loading queue items...</div>
        ) : queuedApps.length === 0 ? (
          <div className="text-center py-10 border border-dashed border-white/10 rounded-xl text-slate-500">
            No submissions in the queue. Optimize a resume and select auto-apply to initiate.
          </div>
        ) : (
          <div className="space-y-3">
            {queuedApps.map((app) => {
              const { title, company } = getJobDetails(app.jobId);
              const isExpanded = expandedAppId === app.id;

              return (
                <div
                  key={app.id}
                  className="rounded-xl border border-white/10 bg-slate-900/60 p-4"
                >
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <h4 className="font-semibold text-white">{title}</h4>
                      <div className="text-sm text-slate-400">
                        {company} · Submitted {formatDate(app.appliedAt)}
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <span
                        className={`rounded-lg px-3 py-1 text-xs font-semibold uppercase tracking-wider ${
                          app.status === "pending"
                            ? "bg-slate-500/20 text-slate-300 border border-slate-500/30"
                            : app.status === "processing"
                            ? "bg-cyan/20 text-cyan border border-cyan/30 animate-pulse"
                            : "bg-green-500/20 text-green-300 border border-green-500/30"
                        }`}
                      >
                        {app.status === "processing" ? "In Progress" : app.status}
                      </span>
                      <button
                        onClick={() => setExpandedAppId(isExpanded ? null : app.id)}
                        className="rounded-lg bg-white/5 border border-white/10 px-3 py-1.5 text-xs text-slate-300 hover:bg-white/10"
                      >
                        {isExpanded ? "Hide Logs" : "Show Logs"}
                      </button>
                      {app.status === "failed" && (
                        <button
                          onClick={() => handleRetry(app.id)}
                          className="rounded-lg bg-cyan/20 px-3 py-1.5 text-xs text-cyan hover:bg-cyan/30"
                        >
                          Retry
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Execution Logs */}
                  {isExpanded && (
                    <div className="mt-4 border-t border-white/5 pt-4">
                      <div className="text-xs font-semibold text-slate-400 uppercase tracking-widest mb-2">
                        Live Execution Logs
                      </div>
                      <div className="rounded-lg bg-black/60 p-4 font-mono text-xs text-cyan space-y-1 max-h-60 overflow-y-auto border border-white/5 leading-relaxed">
                        {app.notes ? (
                          app.notes.split("\n").map((line, i) => (
                            <div key={i} className="whitespace-pre-wrap">
                              {line}
                            </div>
                          ))
                        ) : (
                          <div className="text-slate-500 italic">No execution logs available yet. Wait for task to spin up...</div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
