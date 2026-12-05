"use client";

import React, { useState, useEffect } from "react";
import {
  CertificateRecord,
  fetchAdminCertificates,
  saveAdminCertificate,
  deleteAdminCertificate,
  uploadCertificateImage,
} from "@/lib/api/admin";
import { Award, Upload, Eye, Trash2, Edit2, Plus, ArrowUp, ArrowDown, X, ShieldCheck } from "lucide-react";

export default function CertificatesTab() {
  const [certs, setCerts] = useState<CertificateRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [reordering, setReordering] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; message: string } | null>(null);
  const [editing, setEditing] = useState<Partial<CertificateRecord> | null>(null);
  const [previewCert, setPreviewCert] = useState<CertificateRecord | null>(null);

  const loadData = async () => {
    setLoading(true);
    try {
      const data = await fetchAdminCertificates();
      data.sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
      setCerts(data);
    } catch {
      setFeedback({ type: "error", message: "Failed to load certificates from PostgreSQL." });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleOpenAdd = () => {
    setEditing({
      title: "",
      issuer: "",
      domain: "Cloud & AI",
      issueDate: "2026",
      status: "Verified",
      credentialUrl: "",
      imageUrl: "",
      mediaKey: "",
      description: "",
      sortOrder: certs.length + 1,
      visible: true,
    });
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !editing) return;
    e.target.value = "";

    setUploading(true);
    setFeedback(null);
    const res = await uploadCertificateImage(file, editing.id);
    setUploading(false);

    if (res.success && res.imageUrl) {
      setEditing((prev) =>
        prev
          ? {
              ...prev,
              imageUrl: res.imageUrl,
              mediaKey: res.mediaKey,
            }
          : null
      );
      setFeedback({ type: "success", message: "Certificate image uploaded to PostgreSQL media storage." });
      if (editing.id) {
        loadData();
      }
    } else {
      setFeedback({ type: "error", message: res.error || "Image upload failed." });
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing || !editing.title?.trim() || !editing.issuer?.trim()) {
      setFeedback({ type: "error", message: "Certificate title and issuer are required." });
      return;
    }

    setSaving(true);
    setFeedback(null);

    const payload: Partial<CertificateRecord> = {
      id: editing.id,
      title: editing.title.trim(),
      issuer: editing.issuer.trim(),
      domain: editing.domain?.trim() || "Engineering",
      issueDate: editing.issueDate?.trim() || "",
      status: editing.status?.trim() || "Verified",
      credentialUrl: editing.credentialUrl?.trim() || "",
      imageUrl: editing.imageUrl?.trim() || "",
      mediaKey: editing.mediaKey?.trim() || "",
      description: editing.description?.trim() || "",
      sortOrder: editing.sortOrder ?? certs.length + 1,
      visible: editing.visible ?? true,
    };

    const saved = await saveAdminCertificate(payload);
    setSaving(false);

    if (saved) {
      setFeedback({ type: "success", message: `Certificate "${saved.title}" saved to PostgreSQL.` });
      setEditing(null);
      loadData();
    } else {
      setFeedback({ type: "error", message: "Failed to persist certificate record." });
    }
  };

  const handleDelete = async (cert: CertificateRecord) => {
    if (!cert.id) return;
    if (!window.confirm(`Delete certificate "${cert.title}"?`)) return;
    const ok = await deleteAdminCertificate(cert.id);
    if (ok) {
      setFeedback({ type: "success", message: `Certificate "${cert.title}" deleted.` });
      loadData();
    } else {
      setFeedback({ type: "error", message: "Failed to delete certificate." });
    }
  };

  const handleMove = async (index: number, direction: "up" | "down") => {
    const targetIndex = direction === "up" ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= certs.length) return;

    setReordering(true);
    const current = certs[index];
    const target = certs[targetIndex];
    const curOrder = current.sortOrder ?? index + 1;
    const tgtOrder = target.sortOrder ?? targetIndex + 1;

    await Promise.all([
      saveAdminCertificate({ ...current, sortOrder: tgtOrder }),
      saveAdminCertificate({ ...target, sortOrder: curOrder }),
    ]);
    await loadData();
    setReordering(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[var(--border-glass)]">
        <div>
          <div className="text-[11px] font-mono text-[var(--color-accent)] uppercase tracking-widest mb-1">
            {"// CREDENTIALS & DOCUMENT VIEWER"}
          </div>
          <h2 className="font-heading text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Certificates &amp; Licenses
          </h2>
          <p className="text-xs font-mono text-[var(--text-muted)] mt-1">
            Upload actual certificate images stored persistently in PostgreSQL for the interactive public lightbox.
          </p>
        </div>

        <button
          onClick={handleOpenAdd}
          className="px-4 py-2.5 rounded-full bg-[var(--color-accent)] text-white text-xs font-mono font-bold uppercase cursor-pointer shadow-lg shadow-[var(--color-accent-glow)] inline-flex items-center gap-2 shrink-0"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>ADD CERTIFICATE</span>
        </button>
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

      {loading ? (
        <div className="p-12 text-center text-xs font-mono text-[var(--color-accent)] animate-pulse">
          LOADING CERTIFICATES...
        </div>
      ) : certs.length === 0 ? (
        <div className="p-12 text-center rounded-2xl bg-[var(--bg-card)] border border-[var(--border-glass)] space-y-3">
          <Award className="w-8 h-8 text-[var(--color-accent)] mx-auto" />
          <p className="text-sm text-[var(--text-secondary)]">No certificates stored yet.</p>
          <button onClick={handleOpenAdd} className="btn-primary text-xs">
            Add First Certificate
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {certs.map((cert, idx) => (
            <div
              key={cert.id ?? idx}
              className="rounded-2xl bg-[var(--bg-card)] border border-[var(--border-glass)] overflow-hidden flex flex-col justify-between hover:border-[var(--border-glass-glow)] transition-colors"
            >
              <div>
                <div
                  onClick={() => setPreviewCert(cert)}
                  className="aspect-[16/10] w-full bg-[#07080e] border-b border-[var(--border-glass)] relative cursor-pointer group overflow-hidden"
                >
                  {cert.imageUrl ? (
                    <img
                      src={cert.imageUrl}
                      alt={cert.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center text-[var(--text-muted)] gap-1.5">
                      <ShieldCheck className="w-7 h-7 text-[var(--color-accent)] opacity-75" />
                      <span className="font-mono text-[10px] uppercase">No Image Uploaded</span>
                    </div>
                  )}
                  <span className="absolute top-2.5 right-2.5 px-2.5 py-1 rounded-full bg-black/75 border border-white/15 font-mono text-[10px] text-white inline-flex items-center gap-1">
                    <Eye className="w-3 h-3 text-[var(--color-accent)]" />
                    Preview
                  </span>
                </div>

                <div className="p-4 space-y-1.5">
                  <div className="flex items-center justify-between text-[10px] font-mono uppercase text-[var(--color-accent)]">
                    <span>{cert.domain || "Credential"}</span>
                    <span className={cert.visible ? "text-emerald-400" : "text-zinc-500"}>
                      {cert.visible ? "LIVE" : "HIDDEN"}
                    </span>
                  </div>
                  <h3 className="font-heading text-base font-bold text-white leading-snug">{cert.title}</h3>
                  <p className="text-xs font-mono text-[var(--text-muted)]">
                    {cert.issuer}
                    {cert.issueDate ? ` · ${cert.issueDate}` : ""}
                  </p>
                </div>
              </div>

              <div className="px-4 py-3 border-t border-[var(--border-glass)] flex items-center justify-between gap-2 bg-white/[0.01]">
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    disabled={reordering || idx === 0}
                    onClick={() => handleMove(idx, "up")}
                    className="p-1.5 rounded-lg border border-white/10 text-zinc-400 hover:text-white disabled:opacity-30 cursor-pointer"
                    aria-label="Move up"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={reordering || idx === certs.length - 1}
                    onClick={() => handleMove(idx, "down")}
                    className="p-1.5 rounded-lg border border-white/10 text-zinc-400 hover:text-white disabled:opacity-30 cursor-pointer"
                    aria-label="Move down"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setEditing({ ...cert })}
                    className="px-3 py-1.5 rounded-lg border border-white/10 bg-white/[0.03] hover:border-[var(--color-accent)] text-xs font-mono text-zinc-200 inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Edit2 className="w-3 h-3 text-[var(--color-accent)]" />
                    <span>EDIT</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(cert)}
                    className="p-1.5 rounded-lg border border-rose-500/20 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 cursor-pointer"
                    aria-label="Delete certificate"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Edit / Add Modal with Image Upload */}
      {editing && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-[#0e111a] border border-white/10 rounded-2xl max-w-2xl w-full p-6 sm:p-8 space-y-5 my-8 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <h3 className="text-lg font-bold text-white">
                {editing.id ? "Edit Certificate & Document Image" : "Add New Certificate"}
              </h3>
              <button onClick={() => setEditing(null)} className="text-zinc-400 hover:text-white cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              {/* Image Upload Box */}
              <div className="p-4 rounded-xl bg-black/40 border border-white/10 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-mono uppercase text-[var(--color-accent)]">
                    Certificate Image Upload (PNG / JPG / WebP · Max 8 MB)
                  </span>
                  {editing.imageUrl && (
                    <button
                      type="button"
                      onClick={() => setEditing({ ...editing, imageUrl: "", mediaKey: "" })}
                      className="text-[11px] font-mono text-rose-400 hover:underline cursor-pointer"
                    >
                      Clear Image
                    </button>
                  )}
                </div>

                {editing.imageUrl && (
                  <div className="rounded-xl overflow-hidden border border-white/10 bg-[#05060a] max-h-52 flex items-center justify-center">
                    <img src={editing.imageUrl} alt="Certificate preview" className="max-h-52 w-auto object-contain" />
                  </div>
                )}

                <label className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-dashed border-white/20 hover:border-[var(--color-accent)] bg-white/[0.02] text-xs font-mono text-zinc-200 cursor-pointer transition-colors">
                  <Upload className="w-4 h-4 text-[var(--color-accent)]" />
                  <span>{uploading ? "UPLOADING IMAGE TO DATABASE..." : "Upload / Replace Certificate Image"}</span>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={handleImageUpload}
                    disabled={uploading}
                    className="hidden"
                  />
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-mono text-zinc-400 uppercase mb-1">
                    CERTIFICATE TITLE *
                  </label>
                  <input
                    type="text"
                    required
                    value={editing.title || ""}
                    onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                    placeholder="e.g. Oracle Cloud Infrastructure AI Foundations Associate"
                    className="w-full px-3 py-2 rounded-lg bg-[#141824] border border-white/10 text-white text-sm focus:border-[var(--color-accent)] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono text-zinc-400 uppercase mb-1">
                    ISSUER *
                  </label>
                  <input
                    type="text"
                    required
                    value={editing.issuer || ""}
                    onChange={(e) => setEditing({ ...editing, issuer: e.target.value })}
                    placeholder="e.g. Oracle, HackerRank"
                    className="w-full px-3 py-2 rounded-lg bg-[#141824] border border-white/10 text-white text-sm focus:border-[var(--color-accent)] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-mono text-zinc-400 uppercase mb-1">DOMAIN</label>
                  <input
                    type="text"
                    value={editing.domain || ""}
                    onChange={(e) => setEditing({ ...editing, domain: e.target.value })}
                    placeholder="Cloud & AI"
                    className="w-full px-3 py-2 rounded-lg bg-[#141824] border border-white/10 text-white text-sm focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono text-zinc-400 uppercase mb-1">ISSUE DATE</label>
                  <input
                    type="text"
                    value={editing.issueDate || ""}
                    onChange={(e) => setEditing({ ...editing, issueDate: e.target.value })}
                    placeholder="2026"
                    className="w-full px-3 py-2 rounded-lg bg-[#141824] border border-white/10 text-white text-sm focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono text-zinc-400 uppercase mb-1">SORT ORDER</label>
                  <input
                    type="number"
                    min={0}
                    value={editing.sortOrder ?? 1}
                    onChange={(e) => setEditing({ ...editing, sortOrder: parseInt(e.target.value) || 0 })}
                    className="w-full px-3 py-2 rounded-lg bg-[#141824] border border-white/10 text-white text-sm font-mono focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-mono text-zinc-400 uppercase mb-1">
                  VERIFICATION / CREDENTIAL URL
                </label>
                <input
                  type="url"
                  value={editing.credentialUrl || ""}
                  onChange={(e) => setEditing({ ...editing, credentialUrl: e.target.value })}
                  placeholder="https://..."
                  className="w-full px-3 py-2 rounded-lg bg-[#141824] border border-white/10 text-white text-sm font-mono focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-mono text-zinc-400 uppercase mb-1">DESCRIPTION</label>
                <textarea
                  rows={2}
                  value={editing.description || ""}
                  onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                  placeholder="Brief credential verification summary..."
                  className="w-full px-3 py-2 rounded-lg bg-[#141824] border border-white/10 text-white text-sm focus:outline-none"
                />
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  id="cert-visible"
                  type="checkbox"
                  checked={editing.visible ?? true}
                  onChange={(e) => setEditing({ ...editing, visible: e.target.checked })}
                  className="w-4 h-4 rounded"
                />
                <label htmlFor="cert-visible" className="text-xs font-mono text-zinc-200 cursor-pointer">
                  PUBLISHED ON PUBLIC PORTFOLIO
                </label>
              </div>

              <div className="pt-4 border-t border-white/10 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setEditing(null)}
                  className="px-4 py-2 rounded-lg bg-[#141824] text-zinc-300 text-xs font-mono uppercase cursor-pointer"
                >
                  CANCEL
                </button>
                <button
                  type="submit"
                  disabled={saving || uploading}
                  className="px-5 py-2.5 rounded-lg bg-[var(--color-accent)] text-white text-xs font-mono font-bold uppercase cursor-pointer disabled:opacity-50"
                >
                  {saving ? "SAVING..." : "SAVE CERTIFICATE"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Lightbox Preview inside Studio */}
      {previewCert && (
        <div
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4"
          onClick={() => setPreviewCert(null)}
        >
          <div
            className="max-w-3xl w-full rounded-2xl bg-[#0b0d14] border border-[var(--border-glass-glow)] overflow-hidden p-5 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-heading text-lg font-bold text-white">{previewCert.title}</h4>
                <p className="font-mono text-xs text-[var(--text-muted)]">{previewCert.issuer}</p>
              </div>
              <button
                onClick={() => setPreviewCert(null)}
                className="p-2 rounded-full border border-white/10 text-zinc-300 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {previewCert.imageUrl ? (
              <img
                src={previewCert.imageUrl}
                alt={previewCert.title}
                className="max-h-[65vh] w-auto mx-auto rounded-xl object-contain"
              />
            ) : (
              <p className="text-xs font-mono text-zinc-400 py-8 text-center">
                No image uploaded for this certificate yet. Click EDIT to upload an image.
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
