"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import ReferenceBackground from "@/app/components/background/ReferenceBackground";
import ThemeSwitcher from "@/app/components/navigation/ThemeSwitcher";
import { ArrowLeft, Download, ExternalLink, FileText, AlertCircle } from "lucide-react";

interface ResumeInfo {
  available: boolean;
  title?: string;
  lastUpdated?: string;
  filename?: string;
  fileSize?: number;
  updatedAt?: string;
  pdfUrl?: string;
}

function formatBytes(bytes?: number): string {
  if (!bytes || bytes <= 0) return "";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export default function ResumePage() {
  const [info, setInfo] = useState<ResumeInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    fetch("/api/resume/info", { cache: "no-store" })
      .then(async (res) => {
        if (!res.ok) throw new Error("Unable to load resume metadata.");
        return res.json();
      })
      .then((data: ResumeInfo) => {
        if (mounted) {
          setInfo(data);
        }
      })
      .catch((err) => {
        if (mounted) {
          setError(err instanceof Error ? err.message : "Failed to inspect resume status.");
        }
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const pdfInlineUrl = info?.pdfUrl || "/api/resume/pdf";
  const pdfDownloadUrl = `${pdfInlineUrl}?download=true`;

  return (
    <div className="relative min-h-screen flex flex-col bg-[var(--bg-dark)] text-[var(--text-primary)]">
      <ReferenceBackground />
      <ThemeSwitcher />

      {/* Top Resume Bar */}
      <header className="sticky top-0 z-40 border-b border-[var(--border-glass)] bg-[rgba(3,3,5,0.88)] backdrop-blur-xl">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <Link
              href="/"
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-[var(--border-glass)] bg-white/[0.03] text-xs font-mono text-[var(--text-secondary)] hover:text-white hover:border-[var(--color-accent)] transition-colors shrink-0"
            >
              <ArrowLeft className="w-3.5 h-3.5 text-[var(--color-accent)]" />
              <span>Portfolio</span>
            </Link>
            <div className="min-w-0 hidden sm:block">
              <div className="font-heading text-sm font-bold text-white truncate">
                {info?.title || "Nishant Trivedi — Software Engineer Resume"}
              </div>
              {info?.available && (
                <div className="font-mono text-[11px] text-[var(--text-muted)] truncate">
                  {info.filename}
                  {info.fileSize ? ` · ${formatBytes(info.fileSize)}` : ""}
                  {info.lastUpdated ? ` · Updated ${info.lastUpdated}` : ""}
                </div>
              )}
            </div>
          </div>

          {info?.available && (
            <div className="flex items-center gap-2 shrink-0">
              <a
                href={pdfInlineUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[var(--border-glass)] bg-white/[0.04] text-xs font-mono text-[var(--text-secondary)] hover:text-white hover:border-[var(--color-accent)] transition-colors"
              >
                <ExternalLink className="w-3.5 h-3.5 text-[var(--color-accent)]" />
                <span className="hidden sm:inline">Open PDF Tab</span>
              </a>
              <a
                href={pdfDownloadUrl}
                download={info.filename || "Nishant_Trivedi_Resume.pdf"}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[var(--color-accent)] text-white text-xs font-mono font-semibold shadow-[0_0_18px_var(--color-accent-glow)] hover:opacity-95 transition-opacity"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download PDF</span>
              </a>
            </div>
          )}
        </div>
      </header>

      {/* Main Viewport PDF Container */}
      <main className="flex-1 max-w-6xl w-full mx-auto p-4 sm:p-6 flex flex-col">
        {loading ? (
          <div className="flex-1 min-h-[65vh] rounded-2xl border border-[var(--border-glass)] bg-[var(--bg-card)] flex flex-col items-center justify-center gap-3">
            <span className="w-6 h-6 border-2 border-[var(--color-accent)] border-t-transparent rounded-full animate-spin" />
            <span className="font-mono text-xs text-[var(--text-muted)] tracking-wider uppercase">
              Loading Resume Document...
            </span>
          </div>
        ) : error ? (
          <div className="flex-1 min-h-[60vh] rounded-2xl border border-rose-500/30 bg-[var(--bg-card)] flex flex-col items-center justify-center p-8 text-center gap-3">
            <AlertCircle className="w-8 h-8 text-rose-400" />
            <h1 className="font-heading text-xl font-bold text-white">Resume Viewer Unavailable</h1>
            <p className="text-sm text-[var(--text-secondary)] max-w-md">{error}</p>
            <Link href="/" className="btn-secondary mt-2 text-xs">
              Return to Portfolio
            </Link>
          </div>
        ) : !info?.available ? (
          <div className="flex-1 min-h-[60vh] rounded-2xl border border-[var(--border-glass)] bg-[var(--bg-card)] flex flex-col items-center justify-center p-8 text-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-[var(--color-accent-subtle)] border border-[var(--border-glass-glow)] flex items-center justify-center">
              <FileText className="w-6 h-6 text-[var(--color-accent)]" />
            </div>
            <h1 className="font-heading text-2xl font-bold text-white">
              Resume PDF Not Uploaded Yet
            </h1>
            <p className="text-sm text-[var(--text-secondary)] max-w-md">
              Upload a PDF resume in Nishant Portfolio Studio under Profile CMS &rarr; Resume CV to serve it live here.
            </p>
            <div className="flex items-center gap-3 pt-2">
              <Link href="/" className="btn-secondary text-xs">
                Back to Portfolio
              </Link>
              <Link href="/admin" className="btn-primary text-xs">
                Open Studio CMS
              </Link>
            </div>
          </div>
        ) : (
          <div className="flex-1 flex flex-col rounded-2xl border border-[var(--border-glass)] bg-[#0b0c12] overflow-hidden shadow-2xl min-h-[78vh]">
            <iframe
              src={`${pdfInlineUrl}#view=FitH`}
              title={info.title || "Nishant Trivedi Resume"}
              className="w-full flex-1 min-h-[78vh] border-0 bg-[#12131c]"
            />
            <div className="sm:hidden p-3 border-t border-[var(--border-glass)] flex items-center justify-between text-xs font-mono text-[var(--text-muted)]">
              <span>{info.filename}</span>
              <a
                href={pdfInlineUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[var(--color-accent)] underline"
              >
                Open Fullscreen PDF
              </a>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
