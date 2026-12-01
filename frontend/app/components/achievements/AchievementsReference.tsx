"use client";

import React from "react";
import { ACHIEVEMENTS, CERTIFICATIONS, AchievementData, CertificationData } from "@/lib/portfolio-data";
import { Trophy, Award, CheckCircle2, Star } from "lucide-react";

interface AchievementsReferenceProps {
  dynamicAchievements?: AchievementData[];
}

export default function AchievementsReference({ dynamicAchievements }: AchievementsReferenceProps) {
  const achievements = dynamicAchievements && dynamicAchievements.length > 0 ? dynamicAchievements : ACHIEVEMENTS;

  return (
    <section className="achievements-section" id="achievements" aria-labelledby="achievements-heading">
      <div className="parallax-watermark" aria-hidden="true">
        HONORS
      </div>

      <div className="section-container">
        <div className="section-header">
          <span className="section-tagline">{"// MILESTONES & CREDENTIALS"}</span>
          <h2 id="achievements-heading" className="section-title">
            Key Achievements
          </h2>
        </div>

        {/* Milestone Cards Grid */}
        <div className="achievements-grid">
          {achievements.map((item, idx) => (
            <div key={item.id || idx} className="achievement-card">
              <div className="flex items-center justify-between mb-3">
                <Trophy className="achievement-icon" />
                <span className="font-mono text-xs text-[var(--color-accent)] font-semibold">
                  {item.year || "2026"}
                </span>
              </div>
              <h3 className="achievement-title">{item.title}</h3>
              <div className="achievement-role">{item.badge}</div>
              <p className="achievement-desc">{item.description}</p>
            </div>
          ))}
        </div>

        {/* Certifications & Verified Credentials */}
        <div className="mt-12 pt-10 border-t border-[var(--border-glass)]">
          <h3 className="font-heading text-xl font-bold text-[var(--text-primary)] mb-6 flex items-center gap-2">
            <Award className="w-5 h-5 text-[var(--color-accent)]" />
            <span>Verified Credentials &amp; Certifications</span>
          </h3>

          <div className="certs-grid">
            {CERTIFICATIONS.map((cert, cIdx) => (
              <div key={cIdx} className="cert-item flex flex-col justify-between">
                <div>
                  <h4 className="cert-name">{cert.name}</h4>
                  <div className="flex items-center justify-between mt-2 pt-2 border-t border-[var(--border-glass)]">
                    <span className="cert-issuer">{cert.issuer}</span>
                    <span className="font-mono text-[10px] text-emerald-400 inline-flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" />
                      Verified
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
