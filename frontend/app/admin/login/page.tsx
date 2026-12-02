"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { loginAdmin, verifyAdminSession } from "@/lib/api/admin";
import { Lock, ArrowLeft, ShieldCheck, AlertCircle } from "lucide-react";
import { EASING, DURATION } from "../../lib/motion";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [verifying, setVerifying] = useState(true);
  const [isLocked, setIsLocked] = useState(false);
  const [lockoutCountdown, setLockoutCountdown] = useState<number | null>(null);
  const prefersReduced = useReducedMotion();

  // If already authenticated, redirect to /admin directly
  useEffect(() => {
    let isMounted = true;
    async function checkAuth() {
      try {
        const user = await verifyAdminSession();
        if (user && isMounted) {
          router.replace("/admin");
          return;
        }
      } catch {
        // Not logged in
      } finally {
        if (isMounted) {
          setVerifying(false);
        }
      }
    }
    checkAuth();
    return () => {
      isMounted = false;
    };
  }, [router]);

  // Handle 5-second countdown on lockout
  useEffect(() => {
    if (isLocked && lockoutCountdown !== null) {
      if (lockoutCountdown <= 0) {
        router.push("/");
        return;
      }

      const timer = setInterval(() => {
        setLockoutCountdown((prev) => {
          if (prev === null || prev <= 1) {
            clearInterval(timer);
            router.push("/");
            return 0;
          }
          return prev - 1;
        });
      }, 1000);

      return () => clearInterval(timer);
    }
  }, [isLocked, lockoutCountdown, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading || isLocked) return;

    setError(null);

    if (!email.trim() || !password) {
      setError("Please provide both email and password.");
      return;
    }

    setLoading(true);
    try {
      const res = await loginAdmin(email.trim(), password);
      if (res.success) {
        router.push("/admin");
      } else {
        if (res.locked || res.remainingAttempts === 0) {
          setIsLocked(true);
          setError(
            "Sorry, you have failed 3 login attempts. I think you are not the admin of this profile. Please contact the admin."
          );
          setLockoutCountdown(5);
        } else {
          setError(res.error || "Authentication failed. Please verify credentials.");
        }
      }
    } catch {
      setError("An unexpected network error occurred while connecting to the backend.");
    } finally {
      setLoading(false);
    }
  };

  if (verifying) {
    return (
      <div className="min-h-screen bg-[var(--bg-dark)] flex items-center justify-center text-white">
        <div className="flex items-center space-x-3 text-xs font-mono text-[var(--color-accent)]">
          <span className="w-2 h-2 rounded-full bg-[var(--color-accent)] animate-pulse" />
          <span>INITIALIZING STUDIO SECURITY...</span>
        </div>
      </div>
    );
  }

  return (
    <main className="studio-theme min-h-screen bg-[var(--bg-dark)] text-[var(--text-primary)] flex flex-col justify-center items-center px-4 py-12 relative overflow-hidden">
      {/* Background Ambience */}
      <div className="pinterest-dot-grid" />
      <div className="ambient-blob blob-accent-1" />
      <div className="ambient-blob blob-accent-2" />
      <div className="noise-overlay" />

      <motion.div
        className="w-full max-w-md relative z-10"
        initial={prefersReduced ? false : { opacity: 0, y: 20, scale: 0.98 }}
        animate={prefersReduced ? undefined : { opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: DURATION.cinematic, ease: EASING.cinematic }}
      >
        {/* Studio Branding */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full border border-[var(--border-glass)] bg-[rgba(255,255,255,0.03)] text-[var(--color-accent)] font-mono text-xs uppercase tracking-widest mb-4">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>PORTFOLIO STUDIO · AUTHENTICATED ACCESS</span>
          </div>
          <h1 className="font-heading text-3xl sm:text-4xl font-extrabold tracking-tight mb-2">
            Nishant Trivedi<span className="text-[var(--color-accent)]">.</span>
          </h1>
          <p className="font-mono text-xs text-[var(--text-muted)] tracking-wider">
            PORTFOLIO STUDIO &amp; CMS CONTROL
          </p>
        </div>

        {/* Login Card */}
        <div className="bg-[var(--bg-card)] backdrop-blur-xl border border-[var(--border-glass)] rounded-2xl p-6 sm:p-8 shadow-2xl hover:border-[var(--border-glass-hover)] transition-colors">
          <form onSubmit={handleSubmit} className="space-y-5">
            {error && (
              <div
                className={`p-4 rounded-xl text-xs font-mono flex flex-col space-y-1.5 ${
                  isLocked
                    ? "bg-rose-500/15 border border-rose-500/40 text-rose-300"
                    : "bg-rose-500/10 border border-rose-500/30 text-rose-400"
                }`}
              >
                <div className="flex items-start space-x-2">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span className="leading-relaxed">{error}</span>
                </div>
                {isLocked && lockoutCountdown !== null && (
                  <div className="text-amber-400 text-[11px] pt-1.5 border-t border-rose-500/20 flex items-center justify-between">
                    <span>Access blocked.</span>
                    <span>Returning to portfolio in {lockoutCountdown}s...</span>
                  </div>
                )}
              </div>
            )}

            <div>
              <label
                htmlFor="admin-email"
                className="block text-xs font-mono uppercase tracking-wider text-[var(--text-muted)] mb-2"
              >
                ADMINISTRATOR EMAIL <span className="text-[var(--color-accent)]">*</span>
              </label>
              <input
                id="admin-email"
                type="email"
                required
                autoComplete="email"
                placeholder="admin@nishanttrivedi.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={loading}
                className="w-full px-4 py-3 rounded-xl bg-[rgba(255,255,255,0.03)] border border-[var(--border-glass)] text-white placeholder-zinc-500 text-sm focus:outline-none focus:border-[var(--color-accent)] focus:ring-1 focus:ring-[var(--color-accent)] transition-all disabled:opacity-50"
              />
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="block text-xs font-mono uppercase tracking-wider text-[var(--text-muted)] mb-2"
              >
                STUDIO KEY / PASSWORD <span className="text-[var(--color-accent)]">*</span>
              </label>
              <input
                id="admin-password"
                type="password"
                required
                autoComplete="current-password"
                placeholder="••••••••••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={loading}
                className="w-full px-4 py-3 rounded-xl bg-[rgba(255,255,255,0.03)] border border-[var(--border-glass)] text-white placeholder-zinc-500 text-sm focus:outline-none focus:border-[var(--color-accent)] focus:ring-1 focus:ring-[var(--color-accent)] transition-all disabled:opacity-50"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 px-4 rounded-xl btn-primary justify-center text-sm font-semibold transition-all disabled:opacity-50 flex items-center space-x-2 cursor-pointer mt-6"
            >
              {loading ? (
                <>
                  <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span className="font-mono text-xs uppercase tracking-widest">
                    AUTHENTICATING...
                  </span>
                </>
              ) : (
                <>
                  <Lock className="w-4 h-4" />
                  <span className="font-mono text-xs uppercase tracking-widest font-bold">
                    SIGN IN TO STUDIO →
                  </span>
                </>
              )}
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-[var(--border-glass)] flex items-center justify-between text-xs font-mono text-[var(--text-muted)]">
            <Link
              href="/"
              className="hover:text-[var(--color-accent)] transition-colors flex items-center space-x-1"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>RETURN TO PORTFOLIO</span>
            </Link>
            <span className="text-zinc-500">BCrypt · Stateless JWT</span>
          </div>
        </div>

        {/* Security Notice */}
        <p className="text-center text-[11px] font-mono text-[var(--text-muted)] mt-6">
          Protected studio workspace. Three consecutive failed attempts will trigger an automated lockout.
        </p>
      </motion.div>
    </main>
  );
}
