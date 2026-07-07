import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import JobCard from "./JobCard";
import ResumeCard from "./ResumeCard";
import UploadResume from "./UploadResume";
import { resumeService, type Resume } from "../services/resumeService";
import api from "../services/api";

interface Job {
  id: string;
  title: string;
  company: string;
  jdText: string;
  source?: string;
}

export default function Dashboard() {
  const [resumes, setResumes] = useState<Resume[]>([]);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const resumeData = await resumeService.listResumes(10, 0);
      setResumes(resumeData.resumes || []);

      const jobResponse = await api.get("/job", { params: { limit: 3 } });
      setJobs(jobResponse.data.jobs || []);
    } catch (err) {
      console.error("Failed to load dashboard data:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="mb-6 flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className="m-0 text-3xl font-bold tracking-tight bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent">
            Dashboard
          </h2>
          <div className="text-sm text-slate-400 mt-1">Welcome back, here is your career optimizer overview</div>
        </div>
        <Link
          to="/jobs"
          className="rounded-xl bg-gradient-to-r from-primary to-cyan px-4 py-2 text-sm font-semibold text-white transition hover:brightness-110"
        >
          Run AI Matcher
        </Link>
      </div>

      <div className="mb-6 grid gap-6 md:grid-cols-2">
        {/* Resumes Box */}
        <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-5 shadow-[0_8px_24px_rgba(2,6,23,0.35)]">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-semibold text-white">Your Resumes</h3>
            <Link to="/resume" className="text-xs text-cyan hover:underline">
              Manage All
            </Link>
          </div>
          
          {loading ? (
            <div className="text-slate-400 text-sm py-4 animate-pulse">Loading resumes...</div>
          ) : resumes.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-6 text-center border border-dashed border-white/5 rounded-xl">
              <span className="text-slate-500 text-xs mb-2">No resumes found. Please upload one.</span>
            </div>
          ) : (
            <div className="grid gap-3">
              {resumes.slice(0, 3).map((r) => {
                let name = "Resume";
                if (r.parsedMetadata) {
                  try {
                    name = JSON.parse(r.parsedMetadata).name || name;
                  } catch {}
                }
                return (
                  <ResumeCard
                    key={r.id}
                    name={name}
                    date={new Date(r.createdAt).toLocaleDateString()}
                    score={r.atsScore || 0}
                  />
                );
              })}
            </div>
          )}
        </div>

        {/* Quick Upload */}
        <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-5 shadow-[0_8px_24px_rgba(2,6,23,0.35)]">
          <h3 className="text-xl font-semibold text-white mb-3">Quick Upload</h3>
          <UploadResume />
        </div>
      </div>

      {/* Recommended Positions */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xl font-semibold text-white">Target Job Openings</h3>
          <Link to="/jobs" className="text-xs text-cyan hover:underline">
            View All & Paste JDs
          </Link>
        </div>

        {loading ? (
          <div className="text-slate-400 text-sm py-4 animate-pulse">Loading jobs...</div>
        ) : jobs.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-8 text-center border border-dashed border-white/5 rounded-xl text-slate-500 text-sm">
            No active job targets found. Go to "AI Matcher" to paste a new job description.
          </div>
        ) : (
          <div className="grid gap-3">
            {jobs.map((j) => (
              <div
                key={j.id}
                onClick={() => navigate("/jobs")}
                className="cursor-pointer transition hover:scale-[1.005]"
              >
                <JobCard
                  title={j.title}
                  company={j.company}
                  location={j.source || "Added"}
                  skills={[]}
                />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
