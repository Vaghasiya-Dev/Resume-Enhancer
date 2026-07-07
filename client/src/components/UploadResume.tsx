import React, { useEffect, useState } from "react";
import axios from "axios";

export default function UploadResume() {
  const [file, setFile] = useState<File | null>(null);
  const [userId, setUserId] = useState("");
  const [status, setStatus] = useState<string | null>(null);

  useEffect(() => {
    const savedUserId = localStorage.getItem("autoJobApplyUserId");
    if (savedUserId) setUserId(savedUserId);
  }, []);

  async function createDemoUser() {
    setStatus("Creating demo user...");
    const email = `demo_${Date.now()}@local.test`;
    const password = "DemoPass@123";
    try {
      const res = await axios.post("http://localhost:4000/api/auth/register", {
        name: "Demo User",
        email,
        password,
      });
      const newUserId = res?.data?.user?.id as string | undefined;
      if (!newUserId) {
        setStatus("Demo user creation failed: no user id returned");
        return;
      }
      setUserId(newUserId);
      localStorage.setItem("autoJobApplyUserId", newUserId);
      setStatus("Demo user ready. You can upload now.");
    } catch (err: any) {
      setStatus(err?.response?.data?.error || err.message || "Could not create demo user");
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!file) return setStatus("Please select a file");
    if (!userId) return setStatus("Please enter your userId (demo)");
    setStatus("Uploading...");
    try {
      const form = new FormData();
      form.append("file", file);
      form.append("userId", userId);
      const res = await axios.post("http://localhost:4000/api/resume/upload", form, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setStatus(`Upload successful: ${res.data.resume.id}`);
    } catch (err: any) {
      setStatus(err?.response?.data?.error || err.message || "Upload failed");
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mt-3 flex max-w-xl flex-col gap-3">
      <div>
        <label className="mb-1 block text-sm text-slate-400">User ID (demo)</label>
        <div className="flex gap-2">
          <input
            className="w-full rounded-xl border border-white/10 bg-slate-900/70 px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:border-primary/70 focus:outline-none"
            value={userId}
            onChange={(e) => setUserId(e.target.value)}
            placeholder="Enter your userId"
          />
          <button
            type="button"
            onClick={createDemoUser}
            className="shrink-0 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm font-medium text-slate-200 transition hover:bg-white/10"
          >
            Create Demo User
          </button>
        </div>
      </div>

      <div>
        <label className="mb-1 block text-sm text-slate-400">Resume file (PDF/DOCX)</label>
        <div className="flex items-center gap-3">
          <label htmlFor="resume-file" className="cursor-pointer rounded-xl bg-gradient-to-r from-primary to-cyan px-3 py-2 text-sm font-semibold text-white transition hover:brightness-110">
            Choose file
          </label>
          <div className="text-sm text-slate-400">{file ? file.name : "No file chosen"}</div>
        </div>
        <input
          id="resume-file"
          className="hidden"
          type="file"
          accept=".pdf,.docx,.doc"
          onChange={(e) => setFile(e.target.files?.[0] ?? null)}
        />
      </div>

      <div className="mt-1">
        <button className="rounded-xl bg-gradient-to-r from-primary to-cyan px-4 py-2 text-sm font-semibold text-white transition hover:brightness-110" type="submit">
          Upload Resume
        </button>
      </div>

      {status && <div className="mt-1 text-sm text-slate-400">{status}</div>}
    </form>
  );
}
