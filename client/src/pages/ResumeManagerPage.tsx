import React, { useEffect, useState } from "react";
import { resumeService, type Resume } from "../services/resumeService";
import ResumeViewerModal from "../components/ResumeViewerModal";

export default function ResumeManagerPage() {
  const [resumes, setResumes] = useState<Resume[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [viewerOpen, setViewerOpen] = useState(false);
  const [selectedResume, setSelectedResume] = useState<Resume | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [expandedResumeId, setExpandedResumeId] = useState<string | null>(null);

  // Fetch resumes on mount
  useEffect(() => {
    fetchResumes();
  }, []);

  const fetchResumes = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await resumeService.listResumes();
      setResumes(data.resumes || []);
    } catch (err: any) {
      setError(err.response?.data?.error || "Failed to load resumes");
    } finally {
      setLoading(false);
    }
  };

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) {
      setUploadError("Please select a file");
      return;
    }

    try {
      setUploading(true);
      setUploadError(null);
      await resumeService.uploadResume(file);
      setFile(null);
      (e.target as HTMLFormElement).reset();
      await fetchResumes();
    } catch (err: any) {
      setUploadError(err.response?.data?.error || "Failed to upload resume");
    } finally {
      setUploading(false);
    }
  };

  const handleView = (resume: Resume) => {
    setSelectedResume(resume);
    setViewerOpen(true);
  };

  const handleDownload = async (resume: Resume) => {
    try {
      await resumeService.downloadResumeByPath(resume.originalUrl, `resume-${resume.id}.pdf`);
    } catch (err) {
      console.error("Download failed:", err);
      alert("Failed to download resume");
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this resume?")) return;

    try {
      await resumeService.deleteResume(id);
      if (expandedResumeId === id) setExpandedResumeId(null);
      await fetchResumes();
    } catch (err: any) {
      alert(err.response?.data?.error || "Failed to delete resume");
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const toggleExpand = (id: string) => {
    setExpandedResumeId(expandedResumeId === id ? null : id);
  };

  return (
    <div>
      <h2 className="mb-4 text-3xl font-bold tracking-tight bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent">Resume Manager</h2>

      {/* Your Resumes Section */}
      <div className="mb-6 space-y-4">
        <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-6 shadow-[0_8px_24px_rgba(2,6,23,0.35)]">
          <h3 className="mb-4 text-xl font-semibold">Your Resumes</h3>

          {loading ? (
            <div className="flex items-center justify-center py-8">
              <div className="text-slate-400 animate-pulse">Loading resumes...</div>
            </div>
          ) : error ? (
            <div className="rounded-lg border border-red-400/30 bg-red-500/10 p-4 text-red-300">{error}</div>
          ) : resumes.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-lg border border-white/10 bg-slate-900/20 py-8 text-center">
              <svg className="mb-2 h-12 w-12 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                />
              </svg>
              <p className="text-slate-400">No resumes uploaded yet</p>
            </div>
          ) : (
            <div className="space-y-3">
              {resumes.map((resume) => {
                let parsed: any = null;
                if (resume.parsedMetadata) {
                  try {
                    parsed = JSON.parse(resume.parsedMetadata);
                  } catch (e) {
                    console.error("Could not parse resume metadata:", e);
                  }
                }
                const isExpanded = expandedResumeId === resume.id;

                return (
                  <div
                    key={resume.id}
                    className="rounded-xl border border-white/10 bg-slate-900/60 p-4 transition hover:bg-slate-900/80"
                  >
                    <div className="flex flex-col items-start justify-between sm:flex-row sm:items-center">
                      <div className="mb-3 flex-1 sm:mb-0">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-white">
                            {parsed?.name ? parsed.name : "Resume PDF"}
                          </span>
                          <span className="text-xs text-slate-400 font-normal">
                            ({formatDate(resume.createdAt)})
                          </span>
                        </div>
                        <div className="text-xs text-slate-400 mt-1">
                          ID: {resume.id}
                        </div>
                        {resume.atsScore && (
                          <div className="mt-1 text-sm">
                            <span className="rounded-full bg-gradient-to-r from-primary to-cyan bg-clip-text text-transparent font-semibold">
                              Top ATS Score: {resume.atsScore}%
                            </span>
                          </div>
                        )}
                      </div>

                      <div className="flex w-full flex-wrap gap-2 sm:w-auto">
                        <button
                          onClick={() => toggleExpand(resume.id)}
                          className="flex-1 rounded-lg bg-white/5 border border-white/10 px-3 py-2 text-sm font-medium text-slate-300 transition hover:bg-white/10 sm:flex-none"
                        >
                          {isExpanded ? "Hide Details" : "Extracted Info"}
                        </button>
                        <button
                          onClick={() => handleView(resume)}
                          className="flex-1 rounded-lg bg-white/10 px-3 py-2 text-sm font-medium text-white transition hover:bg-white/20 sm:flex-none"
                        >
                          View
                        </button>
                        <button
                          onClick={() => handleDownload(resume)}
                          className="flex-1 rounded-lg bg-gradient-to-r from-cyan/20 to-blue/20 px-3 py-2 text-sm font-medium text-cyan transition hover:from-cyan/30 hover:to-blue/30 sm:flex-none"
                        >
                          Download
                        </button>
                        <button
                          onClick={() => handleDelete(resume.id)}
                          className="flex-1 rounded-lg bg-red-500/10 px-3 py-2 text-sm font-medium text-red-300 transition hover:bg-red-500/20 sm:flex-none"
                        >
                          Delete
                        </button>
                      </div>
                    </div>

                    {/* Expandable details parsed by Gemini */}
                    {isExpanded && (
                      <div className="mt-4 border-t border-white/5 pt-4 space-y-4 text-sm">
                        {/* Contact details */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 bg-white/[0.01] border border-white/5 rounded-xl p-4">
                          {parsed?.email && (
                            <div>
                              <span className="text-slate-400 font-semibold block text-xs uppercase tracking-wider">Email</span>
                              <span className="text-slate-200 break-all">{parsed.email}</span>
                            </div>
                          )}
                          {parsed?.phone && (
                            <div>
                              <span className="text-slate-400 font-semibold block text-xs uppercase tracking-wider">Phone</span>
                              <span className="text-slate-200">{parsed.phone}</span>
                            </div>
                          )}
                          {parsed?.linkedin && (
                            <div>
                              <span className="text-slate-400 font-semibold block text-xs uppercase tracking-wider">LinkedIn</span>
                              <a
                                href={parsed.linkedin.startsWith("http") ? parsed.linkedin : `https://${parsed.linkedin}`}
                                target="_blank"
                                rel="noreferrer"
                                className="text-cyan hover:underline break-all"
                              >
                                {parsed.linkedin}
                              </a>
                            </div>
                          )}
                          {parsed?.github && (
                            <div>
                              <span className="text-slate-400 font-semibold block text-xs uppercase tracking-wider">GitHub</span>
                              <a
                                href={parsed.github.startsWith("http") ? parsed.github : `https://${parsed.github}`}
                                target="_blank"
                                rel="noreferrer"
                                className="text-cyan hover:underline break-all"
                              >
                                {parsed.github}
                              </a>
                            </div>
                          )}
                          {parsed?.portfolio && (
                            <div>
                              <span className="text-slate-400 font-semibold block text-xs uppercase tracking-wider">Portfolio</span>
                              <a
                                href={parsed.portfolio.startsWith("http") ? parsed.portfolio : `https://${parsed.portfolio}`}
                                target="_blank"
                                rel="noreferrer"
                                className="text-cyan hover:underline break-all"
                              >
                                {parsed.portfolio}
                              </a>
                            </div>
                          )}
                        </div>

                        {parsed?.skills && parsed.skills.length > 0 && (
                          <div>
                            <span className="text-slate-400 font-semibold block mb-2 text-xs uppercase tracking-wider">Extracted Skills</span>
                            <div className="flex flex-wrap gap-1.5">
                              {parsed.skills.map((skill: string) => (
                                <span
                                  key={skill}
                                  className="rounded bg-gradient-to-r from-primary/10 to-cyan/10 border border-cyan/20 px-2 py-0.5 text-xs text-slate-300 font-medium"
                                >
                                  {skill}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}

                        {parsed?.experienceSummary && (
                          <div>
                            <span className="text-slate-400 font-semibold block text-xs uppercase tracking-wider">Extracted Summary</span>
                            <p className="text-slate-300 mt-1 leading-relaxed">{parsed.experienceSummary}</p>
                          </div>
                        )}

                        {parsed?.education && parsed.education.length > 0 && (
                          <div>
                            <span className="text-slate-400 font-semibold block mb-2 text-xs uppercase tracking-wider">Education</span>
                            <div className="grid gap-3 sm:grid-cols-2">
                              {parsed.education.map((edu: any, i: number) => (
                                <div key={i} className="rounded-lg border border-white/5 bg-slate-900/30 p-3">
                                  <div className="font-semibold text-slate-200 text-sm">
                                    {edu.degree}
                                  </div>
                                  <div className="text-xs text-slate-400 mt-1">
                                    {edu.school} {edu.year ? `(${edu.year})` : ""}
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {parsed?.experience && parsed.experience.length > 0 && (
                          <div>
                            <span className="text-slate-400 font-semibold block mb-2 text-xs uppercase tracking-wider">Professional History</span>
                            <div className="space-y-3">
                              {parsed.experience.map((exp: any, i: number) => (
                                <div key={i} className="pl-3 border-l-2 border-primary/20">
                                  <div className="font-semibold text-slate-200">
                                    {exp.role} @ {exp.company}
                                  </div>
                                  <div className="text-xs text-slate-500 mb-1">{exp.duration}</div>
                                  {exp.bullets && exp.bullets.length > 0 && (
                                    <ul className="list-disc pl-4 space-y-1 text-slate-400 text-xs mt-1">
                                      {exp.bullets.map((b: string, k: number) => (
                                        <li key={k}>{b}</li>
                                      ))}
                                    </ul>
                                  )}
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {parsed?.projects && parsed.projects.length > 0 && (
                          <div>
                            <span className="text-slate-400 font-semibold block mb-2 text-xs uppercase tracking-wider">Projects</span>
                            <div className="grid gap-3 sm:grid-cols-2">
                              {parsed.projects.map((proj: any, i: number) => (
                                <div key={i} className="rounded-lg border border-white/5 bg-slate-900/30 p-3 flex flex-col justify-between">
                                  <div>
                                    <div className="flex justify-between items-start">
                                      <div className="font-semibold text-slate-200 text-sm">{proj.name}</div>
                                      {proj.link && (
                                        <a
                                          href={proj.link.startsWith("http") ? proj.link : `https://${proj.link}`}
                                          target="_blank"
                                          rel="noreferrer"
                                          className="text-xs text-cyan hover:underline"
                                        >
                                          Link
                                        </a>
                                      )}
                                    </div>
                                    <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">{proj.description}</p>
                                  </div>
                                  {proj.technologies && proj.technologies.length > 0 && (
                                    <div className="flex flex-wrap gap-1 mt-2.5">
                                      {proj.technologies.map((tech: string) => (
                                        <span
                                          key={tech}
                                          className="rounded bg-white/5 px-1.5 py-0.5 text-[10px] text-slate-300 font-medium"
                                        >
                                          {tech}
                                        </span>
                                      ))}
                                    </div>
                                  )}
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {((parsed?.achievements && parsed.achievements.length > 0) ||
                          (parsed?.awards && parsed.awards.length > 0) ||
                          (parsed?.certifications && parsed.certifications.length > 0)) && (
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            {parsed?.certifications && parsed.certifications.length > 0 && (
                              <div className="space-y-2">
                                <span className="text-slate-400 font-semibold block text-xs uppercase tracking-wider">Certifications</span>
                                <ul className="list-disc pl-4 space-y-1 text-slate-300 text-xs">
                                  {parsed.certifications.map((cert: string, i: number) => (
                                    <li key={i}>{cert}</li>
                                  ))}
                                </ul>
                              </div>
                            )}

                            {parsed?.achievements && parsed.achievements.length > 0 && (
                              <div className="space-y-2">
                                <span className="text-slate-400 font-semibold block text-xs uppercase tracking-wider">Achievements</span>
                                <ul className="list-disc pl-4 space-y-1 text-slate-300 text-xs">
                                  {parsed.achievements.map((ach: string, i: number) => (
                                    <li key={i}>{ach}</li>
                                  ))}
                                </ul>
                              </div>
                            )}

                            {parsed?.awards && parsed.awards.length > 0 && (
                              <div className="space-y-2">
                                <span className="text-slate-400 font-semibold block text-xs uppercase tracking-wider">Awards</span>
                                <ul className="list-disc pl-4 space-y-1 text-slate-300 text-xs">
                                  {parsed.awards.map((award: string, i: number) => (
                                    <li key={i}>{award}</li>
                                  ))}
                                </ul>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Upload Section */}
      <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-6 shadow-[0_8px_24px_rgba(2,6,23,0.35)]">
        <h3 className="mb-2 text-xl font-semibold">Upload New Resume</h3>
        <p className="mb-4 text-sm text-slate-400">Upload PDF or document files (max 10MB)</p>

        {uploadError && (
          <div className="mb-4 rounded-lg border border-red-400/30 bg-red-500/10 p-3 text-sm text-red-300">
            {uploadError}
          </div>
        )}

        <form onSubmit={handleUpload} className="flex flex-col gap-3">
          <input
            type="file"
            accept=".pdf,.docx,.doc"
            onChange={(e) => setFile(e.target.files?.[0] || null)}
            disabled={uploading}
            className="rounded-xl border border-white/10 bg-slate-900/70 px-3 py-2 text-slate-100 disabled:opacity-50"
          />
          <button
            type="submit"
            disabled={uploading || !file}
            className="rounded-xl bg-gradient-to-r from-primary to-cyan px-4 py-2 text-sm font-semibold text-white transition hover:brightness-110 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {uploading ? "Parsing & Uploading..." : "Upload Resume"}
          </button>
        </form>
      </div>

      {/* Resume Viewer Modal */}
      {selectedResume && (
        <ResumeViewerModal
          isOpen={viewerOpen}
          resumeUrl={selectedResume.originalUrl}
          filename={`resume-${selectedResume.id}.pdf`}
          onClose={() => setViewerOpen(false)}
        />
      )}
    </div>
  );
}
