"use client";

import { useEffect, useState } from "react";

import { AuthPanel } from "@/features/auth/AuthPanel";
import { LandingPage, type DemoRole } from "@/features/landing/LandingPage";
import { AppShell } from "@/features/layout/AppShell";
import { demoLogin } from "@/lib/api";
import type { AuthPayload } from "@/types/api";

const SIGN_IN_HASH = "#sign-in";

export default function HomePage() {
  const [auth, setAuth] = useState<AuthPayload | null>(null);
  const [showSignIn, setShowSignIn] = useState(false);
  const [demoBusy, setDemoBusy] = useState(false);
  const [demoError, setDemoError] = useState("");

  useEffect(() => {
    const saved = localStorage.getItem("employee-analytics-auth");
    if (saved) {
      setAuth(JSON.parse(saved));
    }

    // Signed-out visitors see the landing page; "#sign-in" opens the existing auth panel.
    function syncView() {
      setShowSignIn(window.location.hash === SIGN_IN_HASH);
    }
    syncView();
    window.addEventListener("hashchange", syncView);
    return () => window.removeEventListener("hashchange", syncView);
  }, []);

  useEffect(() => {
    // Switching between the landing page and the sign-in panel starts at the top.
    if (showSignIn) window.scrollTo(0, 0);
  }, [showSignIn]);

  function handleAuth(payload: AuthPayload) {
    localStorage.setItem("employee-analytics-auth", JSON.stringify(payload));
    if (window.location.hash) {
      window.history.replaceState(null, "", window.location.pathname + window.location.search);
    }
    setShowSignIn(false);
    setAuth(payload);
  }

  async function tryDemo(role: DemoRole) {
    setDemoBusy(true);
    setDemoError("");
    try {
      handleAuth(await demoLogin(role));
      window.scrollTo(0, 0);
    } catch (error) {
      setDemoError(error instanceof Error ? error.message : "Could not open the demo workspace.");
    } finally {
      setDemoBusy(false);
    }
  }

  function logout() {
    localStorage.removeItem("employee-analytics-auth");
    setAuth(null);
  }

  if (auth) return <AppShell auth={auth} onLogout={logout} />;
  if (showSignIn) return <AuthPanel onAuthenticated={handleAuth} backHref="#top" />;
  return <LandingPage busy={demoBusy} error={demoError} onTryDemo={tryDemo} />;
}
