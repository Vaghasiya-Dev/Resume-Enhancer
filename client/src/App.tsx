import React from "react";
import { SignedIn, SignedOut, SignIn } from "@clerk/clerk-react";
import { Routes, Route, Navigate } from "react-router-dom";
import Header from "./components/Header";
import Sidebar from "./components/Sidebar";
import DashboardPage from "./pages/DashboardPage";
import ResumeManagerPage from "./pages/ResumeManagerPage";
import JobSearchPage from "./pages/JobSearchPage";
import AutoApplyQueuePage from "./pages/AutoApplyQueuePage";
import AnalyticsPage from "./pages/AnalyticsPage";
import SettingsPage from "./pages/SettingsPage";

function AppLayout() {
  return (
    <div className="mx-auto grid max-w-7xl grid-cols-1 gap-5 p-4 md:p-6 lg:grid-cols-[260px_1fr]">
      <Header />
      <Sidebar />
      <main className="rounded-2xl border border-white/10 bg-white/[0.02] p-4 shadow-[0_10px_30px_rgba(2,6,23,0.45)] md:p-6">
        <Routes>
          <Route path="/" element={<DashboardPage />} />
          <Route path="/resume" element={<ResumeManagerPage />} />
          <Route path="/jobs" element={<JobSearchPage />} />
          <Route path="/queue" element={<AutoApplyQueuePage />} />
          <Route path="/analytics" element={<AnalyticsPage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  );
}

export default function App() {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <SignedOut>
        <div className="flex min-h-screen w-full flex-col lg:flex-row bg-[#020617] overflow-x-hidden">
          {/* Left panel - Showcase (Desktop only) */}
          <div className="relative hidden w-1/2 flex-col justify-between p-12 lg:flex border-r border-white/10 bg-slate-950/20 overflow-hidden">
            {/* Background glowing blobs */}
            <div className="absolute top-1/4 left-1/4 -z-10 h-80 w-80 rounded-full bg-[#7c3aed]/15 blur-[120px] animate-pulse" />
            <div className="absolute bottom-1/4 right-1/4 -z-10 h-80 w-80 rounded-full bg-[#06b6d4]/10 blur-[120px] animate-pulse" style={{ animationDelay: "2s" }} />

            {/* Brand Logo & Name */}
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-cyan text-lg font-bold text-white shadow-[0_4px_15px_rgba(124,58,237,0.3)]">
                AJ
              </div>
              <div>
                <h1 className="text-xl font-extrabold tracking-tight text-white">Auto Job Apply</h1>
                <p className="text-xs text-cyan font-semibold tracking-wider uppercase">AI-Powered Career Platform</p>
              </div>
            </div>

            {/* Showcase Widgets/Features */}
            <div className="my-auto space-y-8 max-w-md">
              <div className="space-y-2">
                <h2 className="text-3xl font-bold tracking-tight text-white bg-gradient-to-r from-white via-slate-100 to-slate-400 bg-clip-text text-transparent">
                  Automate and tailor your career search.
                </h2>
                <p className="text-sm text-slate-400 leading-relaxed">
                  Maximize your interview shortlists using our advanced parsing, AI resume tailoring, and background form automation.
                </p>
              </div>

              <div className="space-y-4">
                {/* Feature 1 */}
                <div className="flex items-start gap-4 p-4 rounded-xl border border-white/5 bg-white/[0.01] hover:bg-white/[0.03] hover:border-white/10 transition duration-300">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-white">AI Resume Tailoring</h3>
                    <p className="text-xs text-slate-400 mt-1 leading-relaxed">Customize your resume bullet points for specific job descriptions dynamically without affecting your master document.</p>
                  </div>
                </div>

                {/* Feature 2 */}
                <div className="flex items-start gap-4 p-4 rounded-xl border border-white/5 bg-white/[0.01] hover:bg-white/[0.03] hover:border-white/10 transition duration-300">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-cyan/10 text-cyan">
                    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2m0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                    </svg>
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-white">ATS Score Analysis</h3>
                    <p className="text-xs text-slate-400 mt-1 leading-relaxed">Analyze keyword matching, recruiter readability, and skills gaps before applying to ensure the best odds.</p>
                  </div>
                </div>

                {/* Feature 3 */}
                <div className="flex items-start gap-4 p-4 rounded-xl border border-white/5 bg-white/[0.01] hover:bg-white/[0.03] hover:border-white/10 transition duration-300">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-white">Auto-Apply Automation</h3>
                    <p className="text-xs text-slate-400 mt-1 leading-relaxed">Sit back as our Playwright engine automatically fills and submits applications on Lever, Greenhouse, and company portals.</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="text-xs text-slate-500">
              &copy; {new Date().getFullYear()} Auto Job Apply. All rights reserved.
            </div>
          </div>

          {/* Right panel - Login */}
          <div className="relative flex min-h-screen w-full items-center justify-center p-6 md:p-12 lg:w-1/2 bg-slate-950">
            {/* Background glowing blob for mobile */}
            <div className="absolute top-1/4 right-1/4 -z-10 h-72 w-72 rounded-full bg-[#7c3aed]/10 blur-[100px] lg:hidden" />
            <div className="absolute bottom-1/4 left-1/4 -z-10 h-72 w-72 rounded-full bg-[#06b6d4]/5 blur-[100px] lg:hidden" />

            <div className="w-full max-w-md space-y-6">
              {/* Logo for mobile only */}
              <div className="flex items-center gap-3 lg:hidden justify-center mb-8">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-cyan text-base font-bold text-white shadow-lg">
                  AJ
                </div>
                <h1 className="text-lg font-bold text-white">Auto Job Apply</h1>
              </div>

              <div className="rounded-3xl border border-white/10 bg-white/[0.02] p-6 md:p-8 shadow-[0_20px_50px_rgba(2,6,23,0.6)] backdrop-blur-xl animate-fade-in">
                <SignIn
                  routing="hash"
                  appearance={{
                    variables: {
                      colorPrimary: "#7c3aed",
                      colorBackground: "transparent",
                      colorText: "#f8fafc",
                      colorTextSecondary: "#94a3b8",
                      colorInputBackground: "#0f172a",
                      colorInputText: "#f8fafc",
                      colorBorder: "rgba(255, 255, 255, 0.08)",
                      borderRadius: "0.75rem",
                    },
                    elements: {
                      rootBox: "w-full font-sans",
                      card: "shadow-none bg-transparent w-full p-0",
                      headerTitle: "text-2xl font-bold tracking-tight text-white",
                      headerSubtitle: "text-slate-400 text-sm mt-1",
                      socialButtonsBlockButton: "border border-white/10 hover:border-white/20 bg-slate-900/50 hover:bg-slate-800/80 !text-white font-medium rounded-xl h-11 transition-all cursor-pointer",
                      socialButtonsBlockButtonText: "!text-slate-200 font-medium text-sm",
                      socialButtonsProviderIcon: "mr-2 h-5 w-5",
                      formFieldLabel: "!text-slate-300 font-medium text-xs mb-1.5",
                      formFieldInput: "bg-slate-900/60 border border-white/10 focus:border-primary/70 focus:ring-1 focus:ring-primary/70 rounded-xl h-11 !text-slate-100 placeholder:text-slate-500 transition-all",
                      formButtonPrimary: "bg-gradient-to-r from-primary to-cyan border-0 text-white hover:brightness-110 active:scale-[0.98] font-semibold rounded-xl h-11 shadow-[0_10px_20px_rgba(124,58,237,0.25)] transition-all cursor-pointer",
                      footerActionText: "!text-slate-400 text-sm",
                      footerActionLink: "!text-cyan hover:!text-cyan/80 font-semibold transition-all hover:underline",
                      formFieldInputShowPasswordButton: "text-slate-400 hover:text-white",
                      dividerLine: "bg-white/10",
                      dividerText: "!text-slate-400 text-xs uppercase tracking-wider",
                      identityPreviewText: "!text-slate-200 font-medium",
                      identityPreviewEditButtonIcon: "text-slate-400 hover:text-white",
                      formFieldErrorText: "!text-red-400 text-xs mt-1",
                      alert: "bg-red-500/10 border border-red-500/20 !text-red-300 rounded-xl",
                    },
                  }}
                />
              </div>
            </div>
          </div>
        </div>
      </SignedOut>

      <SignedIn>
        <AppLayout />
      </SignedIn>
    </div>
  );
}
