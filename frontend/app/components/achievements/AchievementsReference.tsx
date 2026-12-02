"use client";

import React, { useMemo } from "react";
import { ACHIEVEMENTS, CERTIFICATIONS, AchievementData } from "@/lib/portfolio-data";
import { Trophy, Award, CheckCircle2 } from "lucide-react";
import { RevealOnScroll, StaggerGroup, StaggerItem } from "../motion/MotionPrimitives";

interface CmsAchievementInput {
  id?: number;
  title: string;
  badge: string;
  issuerOrVenue?: string;
  year?: string;
  description?: string;
}

interface AchievementsReferenceProps {
  cmsAchievements?: CmsAchievementInput[];
}

export default function AchievementsReference({ cmsAchievements }: AchievementsReferenceProps) {
  const achievements: AchievementData[] = useMemo(() => {
    if (Array.isArray(cmsAchievements) && cmsAchievements.length > 0) {
      return cmsAchievements.map((a, idx) => ({
        id: String(a.id ?? idx),
        title: a.title,
        badge: a.badge,
        issuerOrVenue: a.issuerOrVenue || "",
        year: a.year || "",
        description: a.description || "",
      }));
    }
    return ACHIEVEMENTS;
  }, [cmsAchievements]);

  return (
    <section className="achievements-section" id="achievements" aria-labelledby="achievements-heading">
      <div className="parallax-watermark" aria-hidden="true">
        HONORS
      </div>

      <div className="section-container">
        <RevealOnScroll className="section-header">
          <span className="section-tagline">{"// MILESTONES & CREDENTIALS"}</span>
          <h2 id="achievements-heading" className="section-title">
            Key Achievements
          </h2>
        </RevealOnScroll>

        {/* Milestone Cards Grid */}
        <StaggerGroup className="achievements-grid">
          {achievements.map((item, idx) => (
            <StaggerItem key={`${item.id || "ach"}-${idx}`} className="achievement-card">
              <div className="flex items-center justify-between mb-4">
                <div className="w-10 h-10 rounded-xl bg-[var(--color-accent-subtle)] border border-[var(--border-glass-glow)] flex items-center justify-center">
                  <Trophy className="achievement-icon !mb-0 !w-5 !h-5" />
                </div>
                {item.year && (
                  <span className="font-mono text-xs text-[var(--color-accent)] font-semibold">
                    {item.year}
                  </span>
                )}
              </div>
              <h3 className="achievement-title">{item.title}</h3>
              <div className="achievement-role">
                {item.badge}
                {item.issuerOrVenue ? ` · ${item.issuerOrVenue}` : ""}
              </div>
              <p className="achievement-desc">{item.description}</p>
            </StaggerItem>
          ))}
        </StaggerGroup>

        {/* Verified Certifications */}
        <RevealOnScroll delay={0.12} className="mt-12 pt-10 border-t border-[var(--border-glass)]">
          <h3 className="font-heading text-xl font-bold text-[var(--text-primary)] mb-6 flex items-center gap-2">
            <Award className="w-5 h-5 text-[var(--color-accent)]" />
            <span>Verified Credentials &amp; Certifications</span>
          </h3>

          <div className="certs-grid">
            {CERTIFICATIONS.map((cert, cIdx) => (
              <div
                key={cIdx}
                className="cert-item flex flex-col justify-between hover:border-[var(--border-glass-glow)] transition-colors"
              >
                <div>
                  <h4 className="cert-name">{cert.name}</h4>
                  <div className="flex items-center justify-between mt-2 pt-2 border-t border-[var(--border-glass)]">
                    <span className="cert-issuer">{cert.issuer}</span>
                    <span className="font-mono text-[10px] text-emerald-400 inline-flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" />
                      {cert.status}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </RevealOnScroll>
      </div>
    </section>
  );
}
