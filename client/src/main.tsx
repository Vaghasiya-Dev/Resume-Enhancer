import React from "react";
import { createRoot } from "react-dom/client";
import { ClerkProvider } from "@clerk/clerk-react";
import { BrowserRouter } from "react-router-dom";
import { AuthProvider } from "./contexts/AuthContext";
import "./index.css";
import App from "./App";

const container = document.getElementById("root") as HTMLElement;
const root = createRoot(container);
const publishableKey = (import.meta as any).env?.VITE_CLERK_PUBLISHABLE_KEY as string | undefined;

if (!publishableKey) {
  root.render(
    <div className="flex min-h-screen items-center justify-center bg-slate-950 p-6 text-center text-slate-100">
      <div className="max-w-xl rounded-2xl border border-red-400/30 bg-red-500/10 p-6">
        <h1 className="mb-2 text-2xl font-bold">Missing Clerk Key</h1>
        <p className="text-slate-300">
          Set <code>VITE_CLERK_PUBLISHABLE_KEY</code> in <code>client/.env</code> and restart the dev server.
        </p>
      </div>
    </div>
  );
} else {
  root.render(
    <ClerkProvider publishableKey={publishableKey}>
      <AuthProvider>
        <BrowserRouter>
          <App />
        </BrowserRouter>
      </AuthProvider>
    </ClerkProvider>
  );
}
