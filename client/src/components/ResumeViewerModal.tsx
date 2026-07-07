import React from "react";

interface ResumeViewerModalProps {
  isOpen: boolean;
  resumeUrl: string;
  filename: string;
  onClose: () => void;
}

export default function ResumeViewerModal({ isOpen, resumeUrl, filename, onClose }: ResumeViewerModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={onClose}>
      <div
        className="max-h-[90vh] w-full max-w-4xl overflow-hidden rounded-2xl border border-white/10 bg-slate-950 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 p-6">
          <h3 className="text-xl font-semibold text-white">{filename}</h3>
          <button
            onClick={onClose}
            className="rounded-lg p-2 text-slate-400 transition hover:bg-white/10 hover:text-white"
          >
            <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Content */}
        <div className="max-h-[calc(90vh-120px)] overflow-auto p-6">
          {resumeUrl.endsWith(".pdf") ? (
            <iframe
              src={resumeUrl.startsWith("http") ? resumeUrl : `http://localhost:4000${resumeUrl}`}
              className="h-[600px] w-full rounded-lg border border-white/10"
              title={filename}
            />
          ) : (
            <div className="flex flex-col items-center justify-center rounded-lg border border-white/10 bg-slate-900/50 py-12">
              <svg className="mb-4 h-16 w-16 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                />
              </svg>
              <p className="mb-2 text-slate-300">Cannot preview this file type</p>
              <p className="text-sm text-slate-500">{filename}</p>
              <a
                href={resumeUrl.startsWith("http") ? resumeUrl : `http://localhost:4000${resumeUrl}`}
                download={filename}
                className="mt-4 rounded-lg bg-gradient-to-r from-cyan to-blue px-4 py-2 text-sm font-semibold text-white transition hover:brightness-110"
              >
                Download File
              </a>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="border-t border-white/10 bg-slate-900/50 p-6">
          <button
            onClick={onClose}
            className="w-full rounded-lg bg-white/10 px-4 py-2 font-semibold text-white transition hover:bg-white/20"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
