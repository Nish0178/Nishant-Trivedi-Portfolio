"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  fetchAdminResumeStatus,
  uploadAdminResumePdf,
  deleteAdminResumeFile,
  updateAdminSection,
  ResumeStatusRecord,
} from "@/lib/api/admin";
import { FileText, Upload, Trash2, ExternalLink, CheckCircle2, AlertCircle } from "lucide-react";

function formatFileSize(bytes?: number): string {
  if (!bytes || bytes <= 0) return "0 KB";
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export default function ResumeTab() {
  const [data, setData] = useState<ResumeStatusRecord>({
    title: "Nishant Trivedi — Software Engineer Resume",
    fileUrl: "/resume",
    lastUpdated: "2026",
    visible: true,
    hasFile: false,
  });
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; message: string } | null>(null);

  const loadResume = async () => {
    setLoading(true);
    const res = await fetchAdminResumeStatus();
    if (res) {
      setData((prev) => ({ ...prev, ...res }));
    }
    setLoading(false);
  };

  useEffect(() => {
    loadResume();
  }, []);

  const handlePdfUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = "";

    if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
      setFeedback({ type: "error", message: "Only PDF documents (.pdf) are allowed." });
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setFeedback({ type: "error", message: "Resume PDF exceeds the 10 MB maximum file size." });
      return;
    }

    setUploading(true);
    setFeedback(null);
    const res = await uploadAdminResumePdf(file);
    setUploading(false);

    if (res.success && res.data) {
      setData((prev) => ({ ...prev, ...res.data, hasFile: true }));
      setFeedback({
        type: "success",
        message: `Uploaded "${res.data.filename || file.name}" to PostgreSQL storage and updated /resume.`,
      });
    } else {
      setFeedback({ type: "error", message: res.error || "Failed to upload resume PDF." });
    }
  };

  const handleDeletePdf = async () => {
    if (!window.confirm("Remove the currently uploaded resume PDF from database storage?")) return;
    setFeedback(null);
    const ok = await deleteAdminResumeFile();
    if (ok) {
      setData((prev) => ({ ...prev, hasFile: false, filename: undefined, fileSize: undefined }));
      setFeedback({ type: "success", message: "Stored resume PDF removed." });
    } else {
      setFeedback({ type: "error", message: "Failed to remove stored PDF." });
    }
  };

  const handleSaveMetadata = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);

    const payload = {
      title: data.title || "Nishant Trivedi — Software Engineer Resume",
      fileUrl: "/resume",
      pdfUrl: "/api/resume/pdf",
      lastUpdated: data.lastUpdated || "",
      visible: data.visible ?? true,
    };

    const ok = await updateAdminSection("resume", payload);
    setSaving(false);
    if (ok) {
      setData((prev) => ({ ...prev, ...payload }));
      setFeedback({ type: "success", message: "Resume display metadata persisted to PostgreSQL." });
    } else {
      setFeedback({ type: "error", message: "Failed to persist resume metadata." });
    }
  };

  if (loading) {
    return (
      <div className="p-12 text-center text-xs font-mono text-[var(--color-accent)] animate-pulse">
        LOADING RESUME STORAGE STATUS...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[var(--border-glass)]">
        <div>
          <div className="text-[11px] font-mono text-[var(--color-accent)] uppercase tracking-widest mb-1">
            {"// CURRICULUM VITAE & PDF STORAGE"}
          </div>
          <h2 className="font-heading text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Resume PDF Manager
          </h2>
          <p className="text-xs font-mono text-[var(--text-muted)] mt-1">
            Upload and persist your PDF directly in PostgreSQL. Public Resume CTAs stream inline at{" "}
            <code className="text-[var(--color-accent)]">/resume</code>.
          </p>
        </div>

        <Link
          href="/resume"
          target="_blank"
          rel="noopener noreferrer"
          className="px-4 py-2 rounded-full border border-[var(--border-glass)] bg-white/[0.03] hover:border-[var(--color-accent)] text-xs font-mono text-zinc-200 inline-flex items-center gap-1.5 shrink-0"
        >
          <span>Open Public Viewer</span>
          <ExternalLink className="w-3.5 h-3.5 text-[var(--color-accent)]" />
        </Link>
      </div>

      {feedback && (
        <div
          className={`p-4 rounded-xl border text-xs font-mono flex items-center justify-between ${
            feedback.type === "success"
              ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-300"
              : "bg-rose-500/10 border-rose-500/30 text-rose-300"
          }`}
        >
          <span>{feedback.message}</span>
          <button onClick={() => setFeedback(null)} className="text-zinc-400 hover:text-white ml-4 cursor-pointer">
            ✕
          </button>
        </div>
      )}

      {/* Active Stored PDF Card + Upload Trigger */}
      <div className="p-6 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-glass)] space-y-5 backdrop-blur-md">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="p-3 rounded-xl bg-[var(--color-accent-subtle)] border border-[var(--border-glass-glow)] text-[var(--color-accent)] shrink-0">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="font-heading text-base font-bold text-white">
                  {data.hasFile ? data.filename || "Uploaded Resume PDF" : "No PDF Uploaded Yet"}
                </h3>
                {data.hasFile ? (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-mono uppercase bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                    <CheckCircle2 className="w-3 h-3" />
                    Persisted in PostgreSQL
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-mono uppercase bg-amber-500/10 text-amber-400 border border-amber-500/20">
                    <AlertCircle className="w-3 h-3" />
                    Awaiting PDF
                  </span>
                )}
              </div>
              <p className="text-xs font-mono text-[var(--text-muted)] mt-1">
                {data.hasFile
                  ? `Size: ${formatFileSize(data.fileSize)} · Served inline (application/pdf) at /resume`
                  : "Upload a PDF file (max 10 MB) to enable the inline /resume viewer."}
              </p>
            </div>
          </div>

          {data.hasFile && (
            <div className="flex items-center gap-2 shrink-0">
              <a
                href="/api/resume/pdf"
                target="_blank"
                rel="noopener noreferrer"
                className="px-3 py-1.5 rounded-lg border border-white/10 bg-white/[0.04] hover:border-[var(--color-accent)] text-xs font-mono text-zinc-200 inline-flex items-center gap-1.5"
              >
                <span>Inspect PDF</span>
                <ExternalLink className="w-3 h-3" />
              </a>
              <button
                type="button"
                onClick={handleDeletePdf}
                className="p-2 rounded-lg border border-rose-500/20 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 cursor-pointer"
                aria-label="Delete stored resume PDF"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>

        <label className="flex flex-col items-center justify-center gap-2 p-6 rounded-xl border border-dashed border-white/20 hover:border-[var(--color-accent)] bg-white/[0.02] cursor-pointer transition-colors text-center">
          <Upload className="w-5 h-5 text-[var(--color-accent)]" />
          <span className="text-xs font-mono text-white font-semibold uppercase tracking-wider">
            {uploading
              ? "UPLOADING & VALIDATING PDF..."
              : data.hasFile
              ? "Upload Replacement Resume PDF (Max 10 MB)"
              : "Select Resume PDF to Upload (Max 10 MB)"}
          </span>
          <span className="text-[11px] font-mono text-[var(--text-muted)]">
            Stored persistently in PostgreSQL · Zero external Google Drive dependency
          </span>
          <input
            type="file"
            accept="application/pdf,.pdf"
            onChange={handlePdfUpload}
            disabled={uploading}
            className="hidden"
          />
        </label>
      </div>

      {/* Resume Display Metadata Form */}
      <form
        onSubmit={handleSaveMetadata}
        className="p-6 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-glass)] space-y-4 backdrop-blur-md"
      >
        <div>
          <label className="block text-xs font-mono text-zinc-400 uppercase mb-1">
            RESUME TITLE / DOCUMENT HEADER
          </label>
          <input
            type="text"
            value={data.title || ""}
            onChange={(e) => setData({ ...data, title: e.target.value })}
            placeholder="Nishant Trivedi — Software Engineer Resume"
            className="w-full px-3.5 py-2.5 rounded-lg bg-[#141824] border border-white/10 text-white text-sm focus:border-[var(--color-accent)] focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-mono text-zinc-400 uppercase mb-1">
              CANONICAL PUBLIC ROUTE
            </label>
            <input
              type="text"
              readOnly
              value="/resume"
              className="w-full px-3.5 py-2.5 rounded-lg bg-black/40 border border-white/10 text-zinc-400 text-sm font-mono focus:outline-none cursor-not-allowed"
            />
          </div>
          <div>
            <label className="block text-xs font-mono text-zinc-400 uppercase mb-1">
              VERSION / LAST UPDATED LABEL
            </label>
            <input
              type="text"
              value={data.lastUpdated || ""}
              onChange={(e) => setData({ ...data, lastUpdated: e.target.value })}
              placeholder="e.g. December 2026"
              className="w-full px-3.5 py-2.5 rounded-lg bg-[#141824] border border-white/10 text-white text-sm focus:border-[var(--color-accent)] focus:outline-none"
            />
          </div>
        </div>

        <div className="flex items-center space-x-2 pt-2">
          <input
            id="resume-visible"
            type="checkbox"
            checked={data.visible ?? true}
            onChange={(e) => setData({ ...data, visible: e.target.checked })}
            className="rounded bg-[#141824] border-white/20"
          />
          <label htmlFor="resume-visible" className="text-xs font-mono text-zinc-300 cursor-pointer">
            SHOW PUBLIC RESUME BUTTONS ON PORTFOLIO
          </label>
        </div>

        <div className="pt-4 border-t border-white/10 flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="px-6 py-2.5 rounded-lg bg-[var(--color-accent)] text-white font-mono text-xs font-bold uppercase cursor-pointer shadow-lg shadow-[var(--color-accent-glow)] disabled:opacity-50"
          >
            {saving ? "SAVING..." : "SAVE RESUME METADATA"}
          </button>
        </div>
      </form>
    </div>
  );
}
