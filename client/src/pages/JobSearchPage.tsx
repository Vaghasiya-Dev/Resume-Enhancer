import React, { useEffect, useState } from "react";
import api from "../services/api";
import { resumeService, type Resume } from "../services/resumeService";

interface Job {
  id: string;
  title: string;
  company: string;
  jdText: string;
  source?: string;
  applyLink?: string;
}

export default function JobSearchPage() {
  const [resumes, setResumes] = useState<Resume[]>([]);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loadingResumes, setLoadingResumes] = useState(true);
  const [loadingJobs, setLoadingJobs] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Selections
  const [selectedResumeId, setSelectedResumeId] = useState("");
  const [selectedJobId, setSelectedJobId] = useState("");

  // Custom Job input
  const [showCustomForm, setShowCustomForm] = useState(false);
  const [customTitle, setCustomTitle] = useState("");
  const [customCompany, setCustomCompany] = useState("");
  const [customJdText, setCustomJdText] = useState("");
  const [customApplyLink, setCustomApplyLink] = useState("");
  const [creatingJob, setCreatingJob] = useState(false);

  // Analysis Result State
  const [analyzing, setAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<any>(null);
  const [activeTab, setActiveTab] = useState<"analysis" | "tailored" | "coverletter" | "prep">("analysis");

  // Cover Letter parameters
  const [clTone, setClTone] = useState("Professional");
  const [generatingCL, setGeneratingCL] = useState(false);
  const [generatedCL, setGeneratedCL] = useState("");

  // Interview Prep parameters
  const [generatingPrep, setGeneratingPrep] = useState(false);
  const [prepData, setPrepData] = useState<any>(null);

  // Status message
  const [statusMsg, setStatusMsg] = useState("");

  // History State
  const [history, setHistory] = useState<any[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(false);

  useEffect(() => {
    fetchResumes();
    fetchJobs();
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      setLoadingHistory(true);
      const res = await api.get("/resume/history");
      setHistory(res.data.history || []);
    } catch (err) {
      console.error("Failed to fetch history:", err);
    } finally {
      setLoadingHistory(false);
    }
  };

  const fetchResumes = async () => {
    try {
      setLoadingResumes(true);
      const data = await resumeService.listResumes();
      const list = data.resumes || [];
      setResumes(list);
      if (list.length > 0) setSelectedResumeId(list[0].id);
    } catch (err: any) {
      console.error(err);
      setError("Failed to fetch resumes. Make sure you are signed in.");
    } finally {
      setLoadingResumes(false);
    }
  };

  const fetchJobs = async () => {
    try {
      setLoadingJobs(true);
      const response = await api.get("/job");
      const list = response.data.jobs || [];
      setJobs(list);
      if (list.length > 0) setSelectedJobId(list[0].id);
    } catch (err: any) {
      console.error(err);
    } finally {
      setLoadingJobs(false);
    }
  };

  const handleAddCustomJob = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customTitle || !customCompany || !customJdText) {
      alert("Title, Company, and Job Description are required");
      return;
    }

    try {
      setCreatingJob(true);
      const res = await api.post("/job", {
        title: customTitle,
        company: customCompany,
        jdText: customJdText,
        applyLink: customApplyLink,
        source: "User Pasted",
      });
      const newJob = res.data;
      setJobs((prev) => [newJob, ...prev]);
      setSelectedJobId(newJob.id);
      setShowCustomForm(false);
      // Reset form
      setCustomTitle("");
      setCustomCompany("");
      setCustomJdText("");
      setCustomApplyLink("");
    } catch (err: any) {
      alert(err.response?.data?.error || "Failed to create job");
    } finally {
      setCreatingJob(false);
    }
  };

  const handleRunAnalysis = async () => {
    if (!selectedResumeId) {
      alert("Please select a resume first");
      return;
    }
    if (!selectedJobId) {
      alert("Please select a job description or add a custom one");
      return;
    }

    try {
      setAnalyzing(true);
      setAnalysisResult(null);
      setGeneratedCL("");
      setPrepData(null);
      setActiveTab("analysis");
      setStatusMsg("Gemini is analyzing your resume vs the job description...");

      const res = await api.post("/resume/optimize", {
        resumeId: selectedResumeId,
        jobId: selectedJobId,
      });

      setAnalysisResult(res.data);
      setStatusMsg("");
      fetchHistory(); // Refresh history list
    } catch (err: any) {
      console.error(err);
      alert(err.response?.data?.error || "AI optimization failed");
      setStatusMsg("");
    } finally {
      setAnalyzing(false);
    }
  };

  const handleGenerateCoverLetter = async () => {
    const resumeId = selectedResumeId || analysisResult?.tailoredResume?.resumeId;
    const jobId = selectedJobId || analysisResult?.tailoredResume?.jobId;
    if (!resumeId) {
      alert("Please select a resume or load an optimization first");
      return;
    }

    try {
      setGeneratingCL(true);
      setGeneratedCL("");
      const res = await api.post("/resume/cover-letter", {
        resumeId,
        jobId,
        companyName: analysisResult?.tailoredResume?.companyName || selectedJob?.company,
        role: analysisResult?.tailoredResume?.role || selectedJob?.title,
        tone: clTone,
      });
      setGeneratedCL(res.data.coverLetter);
    } catch (err: any) {
      alert(err.response?.data?.error || "CL generation failed");
    } finally {
      setGeneratingCL(false);
    }
  };

  const handleGenerateInterviewPrep = async () => {
    const resumeId = selectedResumeId || analysisResult?.tailoredResume?.resumeId;
    const jobId = selectedJobId || analysisResult?.tailoredResume?.jobId;
    if (!resumeId) {
      alert("Please select a resume or load an optimization first");
      return;
    }

    try {
      setGeneratingPrep(true);
      setPrepData(null);
      const res = await api.post("/resume/interview-prep", {
        resumeId,
        jobId,
        companyName: analysisResult?.tailoredResume?.companyName || selectedJob?.company,
        role: analysisResult?.tailoredResume?.role || selectedJob?.title,
      });
      setPrepData(res.data);
    } catch (err: any) {
      alert(err.response?.data?.error || "Prep generation failed");
    } finally {
      setGeneratingPrep(false);
    }
  };

  const handleViewPastOptimization = async (pastOpt: any) => {
    try {
      setAnalyzing(true);
      setAnalysisResult(null);
      setGeneratedCL("");
      setPrepData(null);
      setActiveTab("analysis");
      setStatusMsg("Loading saved optimization history...");
      
      // Fetch the markdown tailored file from correct server URL (not relative to /api)
      const hostUrl = api.defaults.baseURL?.replace("/api", "") || "http://localhost:4000";
      const fullUrl = pastOpt.tailoredUrl.startsWith("http") ? pastOpt.tailoredUrl : `${hostUrl}${pastOpt.tailoredUrl}`;
      const response = await fetch(fullUrl);
      if (!response.ok) {
        throw new Error(`Failed to fetch tailored file: ${response.statusText}`);
      }
      const mdContent = await response.text();
      
      // Parse the markdown file back into summary and experienceBullets
      let summary = "";
      const experienceBullets: Array<{ original: string; tailored: string }> = [];
      
      const sections = mdContent.split("# ");
      for (const section of sections) {
        if (section.startsWith("Tailored Resume Summary")) {
          summary = section.replace("Tailored Resume Summary", "").trim();
        } else if (section.startsWith("Bullet Point Optimizations")) {
          const bulletsText = section.replace("Bullet Point Optimizations", "").trim();
          const bulletBlocks = bulletsText.split("- **Original:**");
          for (const block of bulletBlocks) {
            if (!block.trim()) continue;
            const parts = block.split("- **Tailored:**");
            if (parts.length === 2) {
              const original = parts[0].trim().replace(/^[\s"']+|[\s"']+$/g, '');
              const tailored = parts[1].trim().replace(/^[\s"']+|[\s"']+$/g, '');
              experienceBullets.push({ original, tailored });
            }
          }
        }
      }
      
      let matchedKeywords: string[] = [];
      let missingKeywords: string[] = [];
      let suggestions: string[] = [];

      try {
        if (pastOpt.matchedKeywords) {
          matchedKeywords = typeof pastOpt.matchedKeywords === "string"
            ? JSON.parse(pastOpt.matchedKeywords)
            : pastOpt.matchedKeywords;
        }
      } catch (e) {
        console.error("Error parsing matchedKeywords", e);
      }

      try {
        if (pastOpt.missingKeywords) {
          missingKeywords = typeof pastOpt.missingKeywords === "string"
            ? JSON.parse(pastOpt.missingKeywords)
            : pastOpt.missingKeywords;
        }
      } catch (e) {
        console.error("Error parsing missingKeywords", e);
      }

      try {
        if (pastOpt.suggestions) {
          suggestions = typeof pastOpt.suggestions === "string"
            ? JSON.parse(pastOpt.suggestions)
            : pastOpt.suggestions;
        }
      } catch (e) {
        console.error("Error parsing suggestions", e);
      }

      if (suggestions.length === 0) {
        suggestions = ["This is a historical record loaded from saved optimizations."];
      }

      setAnalysisResult({
        tailoredResume: pastOpt,
        analysis: {
          atsScore: pastOpt.atsScore || 70,
          technicalMatch: pastOpt.technicalMatch || pastOpt.atsScore || 70,
          matchedKeywords,
          missingKeywords,
          suggestions
        },
        tailoredData: {
          summary,
          experienceBullets
        }
      });

      if (pastOpt.coverLetter) {
        setGeneratedCL(pastOpt.coverLetter);
      }
      if (pastOpt.interviewPrep) {
        try {
          const parsedPrep = typeof pastOpt.interviewPrep === "string"
            ? JSON.parse(pastOpt.interviewPrep)
            : pastOpt.interviewPrep;
          setPrepData(parsedPrep);
        } catch (e) {
          console.error("Error parsing interviewPrep", e);
        }
      }
      setStatusMsg("");
    } catch (err) {
      console.error(err);
      alert("Failed to load historical optimization details");
      setStatusMsg("");
    } finally {
      setAnalyzing(false);
    }
  };

  const handleDeleteHistory = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation(); // Prevent loading it
    if (!confirm("Are you sure you want to delete this optimization history entry?")) return;
    try {
      await api.delete(`/resume/tailored/${id}`);
      setHistory(prev => prev.filter(h => h.id !== id));
      if (analysisResult?.tailoredResume?.id === id) {
        setAnalysisResult(null);
      }
    } catch (err: any) {
      alert(err.response?.data?.error || "Failed to delete history entry");
    }
  };

  const handleCopyText = (text: string) => {
    navigator.clipboard.writeText(text);
    alert("Copied to clipboard!");
  };

  const selectedJob = jobs.find((j) => j.id === selectedJobId);

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <h2 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent">
          AI Job Matching & Optimization
        </h2>
        <button
          onClick={() => setShowCustomForm(!showCustomForm)}
          className="rounded-xl border border-cyan/20 bg-cyan/10 px-4 py-2 text-sm font-semibold text-cyan transition hover:bg-cyan/20"
        >
          {showCustomForm ? "Hide Form" : "Add Custom Job Description"}
        </button>
      </div>

      {error && (
        <div className="rounded-lg border border-red-400/30 bg-red-500/10 p-4 text-red-300">
          {error}
        </div>
      )}

      {/* Custom Job Input Form */}
      {showCustomForm && (
        <form
          onSubmit={handleAddCustomJob}
          className="rounded-2xl border border-white/10 bg-white/[0.02] p-6 shadow-xl space-y-4"
        >
          <h3 className="text-lg font-semibold text-white">Enter Job Details</h3>
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm text-slate-400">Job Title</label>
              <input
                required
                value={customTitle}
                onChange={(e) => setCustomTitle(e.target.value)}
                placeholder="e.g. Senior Backend Engineer"
                className="w-full rounded-xl border border-white/10 bg-slate-900/70 px-3 py-2 text-slate-100 placeholder:text-slate-500 focus:border-primary/70 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm text-slate-400">Company Name</label>
              <input
                required
                value={customCompany}
                onChange={(e) => setCustomCompany(e.target.value)}
                placeholder="e.g. Stripe"
                className="w-full rounded-xl border border-white/10 bg-slate-900/70 px-3 py-2 text-slate-100 placeholder:text-slate-500 focus:border-primary/70 focus:outline-none"
              />
            </div>
          </div>
          <div>
            <label className="mb-1 block text-sm text-slate-400">Application Link (optional)</label>
            <input
              value={customApplyLink}
              onChange={(e) => setCustomApplyLink(e.target.value)}
              placeholder="e.g. https://company.com/careers/role"
              className="w-full rounded-xl border border-white/10 bg-slate-900/70 px-3 py-2 text-slate-100 placeholder:text-slate-500 focus:border-primary/70 focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm text-slate-400">Job Description (copy/paste)</label>
            <textarea
              required
              rows={6}
              value={customJdText}
              onChange={(e) => setCustomJdText(e.target.value)}
              placeholder="Paste full job duties, requirements, and keywords here..."
              className="w-full rounded-xl border border-white/10 bg-slate-900/70 px-3 py-2 text-slate-100 placeholder:text-slate-500 focus:border-primary/70 focus:outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={creatingJob}
            className="rounded-xl bg-gradient-to-r from-primary to-cyan px-5 py-2 text-sm font-semibold text-white hover:brightness-110 disabled:opacity-50"
          >
            {creatingJob ? "Saving..." : "Save Job Description"}
          </button>
        </form>
      )}

      {/* Selectors Panel */}
      <div className="grid gap-6 md:grid-cols-2">
        {/* Step 1: Select Resume */}
        <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-5 shadow-md">
          <h3 className="mb-3 text-lg font-semibold text-white flex items-center gap-2">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary/20 text-xs font-bold text-primary">1</span>
            Select Base Resume
          </h3>
          {loadingResumes ? (
            <div className="text-slate-400 text-sm animate-pulse">Loading resumes...</div>
          ) : resumes.length === 0 ? (
            <div className="text-slate-400 text-sm">
              No resumes uploaded yet. Go to the Resume Manager page to upload your master resume.
            </div>
          ) : (
            <select
              value={selectedResumeId}
              onChange={(e) => setSelectedResumeId(e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-slate-900/70 px-3 py-2 text-sm text-slate-100 focus:border-primary focus:outline-none"
            >
              {resumes.map((r) => {
                let name = "Resume PDF";
                if (r.parsedMetadata) {
                  try {
                    name = JSON.parse(r.parsedMetadata).name || name;
                  } catch {}
                }
                return (
                  <option key={r.id} value={r.id}>
                    {name} (Uploaded {new Date(r.createdAt).toLocaleDateString()})
                  </option>
                );
              })}
            </select>
          )}
        </div>

        {/* Step 2: Select Job Description */}
        <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-5 shadow-md">
          <h3 className="mb-3 text-lg font-semibold text-white flex items-center gap-2">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-cyan/20 text-xs font-bold text-cyan">2</span>
            Select Job Position
          </h3>
          {loadingJobs ? (
            <div className="text-slate-400 text-sm animate-pulse">Loading jobs...</div>
          ) : jobs.length === 0 ? (
            <div className="text-slate-400 text-sm">No jobs. Please add one above.</div>
          ) : (
            <select
              value={selectedJobId}
              onChange={(e) => setSelectedJobId(e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-slate-900/70 px-3 py-2 text-sm text-slate-100 focus:border-cyan focus:outline-none"
            >
              {jobs.map((j) => (
                <option key={j.id} value={j.id}>
                  {j.title} @ {j.company} ({j.source})
                </option>
              ))}
            </select>
          )}
        </div>
      </div>

      {/* Recent Optimization History */}
      {loadingHistory ? (
        <div className="text-center text-slate-400 text-sm py-4 animate-pulse">Loading history...</div>
      ) : (
        history.length > 0 && (
          <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-5 shadow-md space-y-4">
            <h3 className="text-lg font-semibold text-white flex items-center gap-2">
              <svg className="h-5 w-5 text-cyan" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              Recent Optimization History
            </h3>
            <div className="grid gap-3 max-h-60 overflow-y-auto pr-2">
              {history.map((h) => (
                <div
                  key={h.id}
                  onClick={() => handleViewPastOptimization(h)}
                  className={`flex items-center justify-between p-3 rounded-xl border transition cursor-pointer text-xs ${
                    analysisResult?.tailoredResume?.id === h.id
                      ? "border-cyan/50 bg-cyan/10"
                      : "border-white/5 bg-slate-950/20 hover:bg-slate-950/40"
                  }`}
                >
                  <div className="space-y-1">
                    <div className="font-semibold text-slate-200">
                      {h.role || "Optimized JD"} @ {h.companyName || "Target Company"}
                    </div>
                    <div className="text-slate-500">
                      ATS Match Score: <span className="text-cyan font-semibold">{h.atsScore}%</span> &bull; {new Date(h.createdAt).toLocaleDateString()}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleViewPastOptimization(h)}
                      className="rounded-lg bg-white/5 border border-white/10 px-3 py-1.5 hover:bg-white/10 text-slate-300 font-medium transition"
                    >
                      Load Result
                    </button>
                    <button
                      onClick={(e) => handleDeleteHistory(e, h.id)}
                      className="rounded-lg bg-red-500/10 border border-red-500/20 px-3 py-1.5 hover:bg-red-500/20 text-red-300 font-medium transition"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )
      )}

      {/* Perform analysis */}
      <div className="flex flex-col items-center justify-center py-2 gap-4">
        <button
          onClick={handleRunAnalysis}
          disabled={analyzing || resumes.length === 0 || jobs.length === 0}
          className="rounded-2xl bg-gradient-to-r from-primary to-cyan px-8 py-3 font-semibold text-white shadow-lg shadow-primary/20 transition hover:scale-[1.02] hover:brightness-110 disabled:opacity-50 disabled:pointer-events-none"
        >
          {analyzing ? "Gemini is Analyzing..." : "Run Gemini Resume vs JD Optimization"}
        </button>
        {statusMsg && <div className="text-cyan text-sm animate-pulse">{statusMsg}</div>}
      </div>

      {/* Show Analysis & Optimization Dashboard */}
      {analysisResult && (
        <div className="rounded-2xl border border-white/10 bg-white/[0.01] overflow-hidden shadow-2xl">
          {/* Header Status Bar */}
          <div className="flex flex-col gap-4 border-b border-white/10 bg-white/[0.03] p-6 md:flex-row md:items-center justify-between">
            <div>
              <div className="text-xs font-semibold text-slate-400 uppercase tracking-widest">
                Target Role
              </div>
              <h3 className="text-2xl font-bold text-white">
                {analysisResult.tailoredResume?.role || selectedJob?.title || "Optimized Role"} @ {analysisResult.tailoredResume?.companyName || selectedJob?.company || "Target Company"}
              </h3>
            </div>

            {/* Score circle */}
            <div className="flex items-center gap-3">
              <div className="relative flex h-16 w-16 items-center justify-center rounded-full border border-cyan/30 bg-cyan/10">
                <span className="text-xl font-bold text-cyan">
                  {analysisResult.analysis.atsScore}%
                </span>
              </div>
              <div>
                <div className="font-bold text-white">ATS match score</div>
                <div className="text-xs text-slate-400">Technical match: {analysisResult.analysis.technicalMatch}%</div>
              </div>
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="flex border-b border-white/10 bg-slate-900/40">
            <button
              onClick={() => setActiveTab("analysis")}
              className={`flex-1 px-4 py-3 text-sm font-semibold border-b-2 transition ${
                activeTab === "analysis"
                  ? "border-cyan text-cyan bg-cyan/5"
                  : "border-transparent text-slate-400 hover:text-white"
              }`}
            >
              ATS Match & Keywords
            </button>
            <button
              onClick={() => setActiveTab("tailored")}
              className={`flex-1 px-4 py-3 text-sm font-semibold border-b-2 transition ${
                activeTab === "tailored"
                  ? "border-cyan text-cyan bg-cyan/5"
                  : "border-transparent text-slate-400 hover:text-white"
              }`}
            >
              Tailored Resume
            </button>
            <button
              onClick={() => setActiveTab("coverletter")}
              className={`flex-1 px-4 py-3 text-sm font-semibold border-b-2 transition ${
                activeTab === "coverletter"
                  ? "border-cyan text-cyan bg-cyan/5"
                  : "border-transparent text-slate-400 hover:text-white"
              }`}
            >
              Cover Letter
            </button>
            <button
              onClick={() => setActiveTab("prep")}
              className={`flex-1 px-4 py-3 text-sm font-semibold border-b-2 transition ${
                activeTab === "prep"
                  ? "border-cyan text-cyan bg-cyan/5"
                  : "border-transparent text-slate-400 hover:text-white"
              }`}
            >
              Interview Prep
            </button>
          </div>

          {/* Tab Contents */}
          <div className="p-6">
            {/* TAB 1: ATS Analysis */}
            {activeTab === "analysis" && (
              <div className="space-y-6">
                <div className="grid gap-6 md:grid-cols-2">
                  {/* Keywords lists */}
                  <div className="rounded-xl border border-white/5 bg-slate-950/40 p-5 space-y-4">
                    <h4 className="font-semibold text-white">Keyword Matching</h4>
                    <div>
                      <div className="text-xs text-green-400 font-semibold mb-2">Matched Keywords ({analysisResult.analysis.matchedKeywords.length})</div>
                      <div className="flex flex-wrap gap-1.5">
                        {analysisResult.analysis.matchedKeywords.length === 0 ? (
                          <span className="text-slate-500 text-xs">None matched yet</span>
                        ) : (
                          analysisResult.analysis.matchedKeywords.map((kw: string) => (
                            <span key={kw} className="rounded-md bg-green-500/10 border border-green-500/20 px-2 py-0.5 text-xs text-green-300">
                              {kw}
                            </span>
                          ))
                        )}
                      </div>
                    </div>
                    <div>
                      <div className="text-xs text-slate-400 font-semibold mb-2">Missing/Required Keywords ({analysisResult.analysis.missingKeywords.length})</div>
                      <div className="flex flex-wrap gap-1.5">
                        {analysisResult.analysis.missingKeywords.length === 0 ? (
                          <span className="text-slate-500 text-xs">No missing keywords! Clean sweep.</span>
                        ) : (
                          analysisResult.analysis.missingKeywords.map((kw: string) => (
                            <span key={kw} className="rounded-md bg-white/5 border border-white/15 px-2 py-0.5 text-xs text-slate-400">
                              {kw}
                            </span>
                          ))
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Recruiter Suggestions */}
                  <div className="rounded-xl border border-white/5 bg-slate-950/40 p-5 space-y-4">
                    <h4 className="font-semibold text-white">Improvement Suggestions</h4>
                    <ul className="list-disc pl-4 space-y-2 text-sm text-slate-300">
                      {analysisResult.analysis.suggestions.map((sug: string, i: number) => (
                        <li key={i} className="leading-relaxed">
                          {sug}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Job Description Text details */}
                {selectedJob && (
                  <div className="rounded-xl border border-white/5 bg-slate-950/20 p-5">
                    <h4 className="font-semibold text-white mb-2">Job Description Text</h4>
                    <p className="text-xs text-slate-400 max-h-48 overflow-y-auto whitespace-pre-wrap leading-relaxed">
                      {selectedJob.jdText}
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* TAB 2: Tailored Resume */}
            {activeTab === "tailored" && (
              <div className="space-y-6">
                <div className="flex items-center justify-between border-b border-white/5 pb-3">
                  <div>
                    <h4 className="font-semibold text-white">Resume Bullet-Point Tailoring</h4>
                    <p className="text-xs text-slate-400 mt-1">
                      Gemini optimized experience bullet points to map closely with the job requirements. Keep original dates and facts unchanged.
                    </p>
                  </div>
                  <button
                    onClick={() => handleCopyText(`Summary:\n${analysisResult.tailoredData.summary}\n\nBullet Points:\n${analysisResult.tailoredData.experienceBullets.map((b: any) => `- ${b.tailored}`).join("\n")}`)}
                    className="rounded-lg bg-white/10 px-3 py-1.5 text-xs font-semibold text-white hover:bg-white/20"
                  >
                    Copy Optimized Text
                  </button>
                </div>

                {/* Tailored Professional Summary */}
                <div className="rounded-xl border border-white/5 bg-slate-950/40 p-5">
                  <div className="text-xs font-semibold text-cyan uppercase tracking-wide mb-2">
                    Tailored Professional Summary
                  </div>
                  <p className="text-sm text-slate-200 leading-relaxed">
                    {analysisResult.tailoredData.summary}
                  </p>
                </div>

                {/* Bullet Points Comparer */}
                <div className="space-y-4">
                  <div className="text-xs font-semibold text-cyan uppercase tracking-wide">
                    Suggested Bullet Point Rewrites
                  </div>
                  <div className="space-y-3">
                    {analysisResult.tailoredData.experienceBullets.map((b: any, i: number) => (
                      <div key={i} className="grid md:grid-cols-2 gap-4 rounded-xl border border-white/5 bg-slate-950/25 p-4 text-xs">
                        <div className="space-y-1">
                          <span className="text-slate-400 font-semibold uppercase tracking-wider block">
                            Original Bullet
                          </span>
                          <p className="text-slate-400 italic">"{b.original}"</p>
                        </div>
                        <div className="space-y-1 border-t border-white/5 pt-3 md:border-t-0 md:pt-0 md:border-l md:pl-4 border-cyan/20">
                          <span className="text-cyan font-semibold uppercase tracking-wider block">
                            Gemini Optimized Bullet
                          </span>
                          <p className="text-slate-100 font-medium">"{b.tailored}"</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* TAB 3: Cover Letter */}
            {activeTab === "coverletter" && (
              <div className="space-y-6">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-white/5 pb-3">
                  <div>
                    <h4 className="font-semibold text-white">AI Cover Letter Generator</h4>
                    <p className="text-xs text-slate-400 mt-1">
                      Generate a targeted cover letter aligning your credentials with {selectedJob?.company}'s goals.
                    </p>
                  </div>

                  <div className="flex gap-2 items-center">
                    <select
                      value={clTone}
                      onChange={(e) => setClTone(e.target.value)}
                      className="rounded-lg border border-white/10 bg-slate-900 px-3 py-1.5 text-xs text-slate-100 focus:outline-none"
                    >
                      <option value="Professional">Professional & Formal</option>
                      <option value="Startup-style">Startup & Creative</option>
                      <option value="Technical">Technical & Direct</option>
                      <option value="Concise">Concise & Short</option>
                    </select>
                    <button
                      onClick={handleGenerateCoverLetter}
                      disabled={generatingCL}
                      className="rounded-lg bg-gradient-to-r from-primary to-cyan px-3 py-1.5 text-xs font-semibold text-white hover:brightness-115 disabled:opacity-50"
                    >
                      {generatingCL ? "Generating..." : "Generate CL"}
                    </button>
                  </div>
                </div>

                {generatedCL ? (
                  <div className="rounded-xl border border-white/5 bg-slate-950/40 p-6 space-y-4">
                    <div className="flex justify-end">
                      <button
                        onClick={() => handleCopyText(generatedCL)}
                        className="rounded bg-white/10 px-2 py-1 text-xs text-white hover:bg-white/20"
                      >
                        Copy Letter
                      </button>
                    </div>
                    <pre className="text-sm font-sans text-slate-200 leading-relaxed whitespace-pre-wrap">
                      {generatedCL}
                    </pre>
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center border border-dashed border-white/10 rounded-xl py-12 text-slate-400">
                    <svg className="h-12 w-12 text-slate-500 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10l4 4v10a2 2 0 01-2 2z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M14 2v4a2 2 0 002 2h4" />
                    </svg>
                    <p className="text-sm">Click "Generate CL" to write a custom cover letter.</p>
                  </div>
                )}
              </div>
            )}

            {/* TAB 4: Interview Prep */}
            {activeTab === "prep" && (
              <div className="space-y-6">
                <div className="flex items-center justify-between border-b border-white/5 pb-3">
                  <div>
                    <h4 className="font-semibold text-white">Gemini Interview Simulator Guide</h4>
                    <p className="text-xs text-slate-400 mt-1">
                      Simulate high-probability questions and suggested responses based on candidate experience and JD requirements.
                    </p>
                  </div>
                  <button
                    onClick={handleGenerateInterviewPrep}
                    disabled={generatingPrep}
                    className="rounded-lg bg-gradient-to-r from-primary to-cyan px-3 py-1.5 text-xs font-semibold text-white hover:brightness-115 disabled:opacity-50"
                  >
                    {generatingPrep ? "Generating Prep Guide..." : "Generate Prep Guide"}
                  </button>
                </div>

                {prepData ? (
                  <div className="space-y-6">
                    {/* Topics Row */}
                    <div className="grid gap-6 md:grid-cols-2">
                      <div className="rounded-xl border border-white/5 bg-slate-950/40 p-4 space-y-2">
                        <span className="text-xs font-bold text-cyan uppercase tracking-wider block">DSA Topics to Focus On</span>
                        <div className="flex flex-wrap gap-1">
                          {prepData.dsaTopics.map((t: string) => (
                            <span key={t} className="rounded bg-white/5 border border-white/10 px-2 py-0.5 text-xs text-slate-300">
                              {t}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="rounded-xl border border-white/5 bg-slate-950/40 p-4 space-y-2">
                        <span className="text-xs font-bold text-cyan uppercase tracking-wider block">System Design Focus Areas</span>
                        <div className="flex flex-wrap gap-1">
                          {prepData.systemDesignFocus.map((t: string) => (
                            <span key={t} className="rounded bg-white/5 border border-white/10 px-2 py-0.5 text-xs text-slate-300">
                              {t}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Q&A Accordion */}
                    <div className="space-y-4">
                      <span className="text-xs font-bold text-cyan uppercase tracking-wider block">Predicted Questions & Suggested Answers</span>
                      <div className="space-y-3">
                        {prepData.questions.map((q: any, i: number) => (
                          <div key={i} className="rounded-xl border border-white/5 bg-slate-950/25 p-4 space-y-2">
                            <div className="flex items-center justify-between">
                              <span className="font-semibold text-slate-200">
                                {i + 1}. {q.question}
                              </span>
                              <span className={`rounded px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                                q.type === "Technical" ? "bg-cyan/10 text-cyan border border-cyan/20" :
                                q.type === "System Design" ? "bg-primary/10 text-primary border border-primary/20" :
                                "bg-white/5 text-slate-400"
                              }`}>
                                {q.type}
                              </span>
                            </div>
                            <div className="text-xs text-slate-400 border-l border-cyan/20 pl-3 leading-relaxed">
                              <span className="font-semibold text-cyan block mb-1">Suggested Response Guide:</span>
                              {q.suggestedAnswer}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center border border-dashed border-white/10 rounded-xl py-12 text-slate-400">
                    <svg className="h-12 w-12 text-slate-500 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <p className="text-sm">Click "Generate Prep Guide" to get targeted study and interview questions.</p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
