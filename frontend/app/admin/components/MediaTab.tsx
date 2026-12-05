"use client";

import React from "react";
import { Image as ImageIcon, Globe, CheckCircle2 } from "lucide-react";

const VERIFIED_ASSETS = [
  {
    name: "Primary Hero Portrait",
    path: "/images/nishant-hero-portrait.png",
    role: "Primary Identity & Hero Visual",
    type: "Image",
  },
  {
    name: "Editorial Studio Collage",
    path: "/images/nishant-editorial-collage.jpg",
    role: "About Section Supporting Imagery",
    type: "Image",
  },
  {
    name: "Browser Tab Favicon",
    path: "/icon.png",
    role: "Tab Icon, Apple Touch Icon & /favicon.ico",
    type: "Icon",
  },
];

export default function MediaTab() {
  return (
    <div className="space-y-6">
      <div className="pb-6 border-b border-[var(--border-glass)]">
        <div className="text-[11px] font-mono text-[var(--color-accent)] uppercase tracking-widest mb-1.5">
          {"// MEDIA ASSET REGISTRY"}
        </div>
        <h2 className="font-heading text-2xl sm:text-3xl font-extrabold text-[var(--text-primary)] tracking-tight">
          Media Asset Manager
        </h2>
        <p className="text-xs font-mono text-[var(--text-muted)] mt-1">
          Verified personal identity portraits and static assets served via Next.js <code className="text-[var(--color-accent)]">/public</code>.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {VERIFIED_ASSETS.map((asset) => (
          <div
            key={asset.path}
            className="p-5 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-glass)] flex flex-col justify-between space-y-4 backdrop-blur-md"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="p-2 rounded-lg bg-[rgba(255,255,255,0.04)] text-[var(--color-accent)]">
                  {asset.type === "Image" ? <ImageIcon className="w-4 h-4" /> : <Globe className="w-4 h-4" />}
                </span>
                <span className="inline-flex items-center gap-1 font-mono text-[10px] text-emerald-400 uppercase">
                  <CheckCircle2 className="w-3 h-3" />
                  Verified
                </span>
              </div>

              {(asset.type === "Image" || asset.type === "Icon") && (
                <div className="aspect-video w-full rounded-xl overflow-hidden border border-[var(--border-glass)] bg-black">
                  <img src={asset.path} alt={asset.name} className="w-full h-full object-cover object-top" />
                </div>
              )}

              <div>
                <h3 className="font-heading text-base font-bold text-[var(--text-primary)]">{asset.name}</h3>
                <p className="text-xs text-[var(--text-muted)] mt-0.5">{asset.role}</p>
              </div>
            </div>

            <div className="pt-3 border-t border-[var(--border-glass)] font-mono text-[11px] text-[var(--text-secondary)] truncate">
              {asset.path}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
