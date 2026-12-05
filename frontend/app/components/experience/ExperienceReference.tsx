"use client";

import React, { useMemo } from "react";
import { EXPERIENCES, ExperienceData } from "@/lib/portfolio-data";
import { Calendar, MapPin } from "lucide-react";
import { RevealOnScroll, StaggerGroup, StaggerItem } from "../motion/MotionPrimitives";

interface CmsExperienceInput {
  id?: number;
  period: string;
  company: string;
  role: string;
  location?: string;
  type?: string;
  contributions?: string;
  technologies?: string;
}

interface ExperienceReferenceProps {
  cmsExperiences?: CmsExperienceInput[];
}

export default function ExperienceReference({ cmsExperiences }: ExperienceReferenceProps) {
  const experiences: ExperienceData[] = useMemo(() => {
    if (Array.isArray(cmsExperiences) && cmsExperiences.length > 0) {
      return cmsExperiences.map((exp, idx) => ({
        id: String(exp.id ?? idx),
        period: exp.period,
        company: exp.company,
        role: exp.role,
        location: exp.location || "",
        type: (exp.type as ExperienceData["type"]) || "Internship",
        contributions: exp.contributions
          ? exp.contributions
              .split(/\r?\n/)
              .map((line) => line.trim())
              .filter(Boolean)
          : [],
        technologies: exp.technologies
          ? exp.technologies
              .split(",")
              .map((t) => t.trim())
              .filter(Boolean)
          : [],
      }));
    }
    return EXPERIENCES;
  }, [cmsExperiences]);

  return (
    <section className="experience-section py-20 relative" id="experience" aria-labelledby="experience-heading">
      <div className="parallax-watermark" aria-hidden="true">
        EXPERIENCE
      </div>

      <div className="section-container">
        <RevealOnScroll className="section-header">
          <span className="section-tagline">{"// CAREER TIMELINE"}</span>
          <h2 id="experience-heading" className="section-title">
            Where I&apos;ve Contributed
          </h2>
        </RevealOnScroll>

        <div className="relative md:pl-8">
          <div
            className="hidden md:block absolute left-2.5 top-3 bottom-3 w-px bg-gradient-to-b from-[var(--color-accent)] via-[var(--border-glass)] to-transparent"
            aria-hidden="true"
          />
          <StaggerGroup className="exp-list flex flex-col gap-6">
            {experiences.map((exp, idx) => (
              <StaggerItem
                key={`${exp.id || "exp"}-${idx}`}
                className="exp-card group relative p-6 sm:p-8 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-glass)] backdrop-blur-md hover:border-[var(--border-glass-glow)] hover:bg-[var(--bg-card-hover)] transition-all duration-300"
              >
                <span
                  className="hidden md:block absolute -left-[27px] top-9 w-3 h-3 rounded-full bg-[var(--bg-dark)] border-2 border-[var(--color-accent)] group-hover:scale-125 group-hover:shadow-[0_0_12px_var(--color-accent-glow)] transition-all duration-300"
                  aria-hidden="true"
                />
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-[var(--border-glass)] mb-4">
                  <div>
                    <h3 className="font-heading text-xl sm:text-2xl font-bold text-[var(--text-primary)]">
                      {exp.company}
                    </h3>
                    <div className="flex items-center gap-2 mt-1 flex-wrap">
                      <span className="font-mono text-xs font-semibold text-[var(--color-accent)] uppercase">
                        {exp.role}
                      </span>
                      <span className="text-[var(--text-muted)]">•</span>
                      <span className="font-mono text-xs text-[var(--text-muted)]">{exp.type}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 font-mono text-xs text-[var(--text-muted)]">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-[var(--color-accent)]" />
                      {exp.period}
                    </span>
                    {exp.location && (
                      <span className="hidden md:flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5" />
                        {exp.location}
                      </span>
                    )}
                  </div>
                </div>

                {exp.contributions.length > 0 && (
                  <ul className="flex flex-col gap-2 mb-4 text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
                    {exp.contributions.map((c, cIdx) => (
                      <li key={cIdx} className="flex items-start gap-2">
                        <span className="text-[var(--color-accent)] select-none">›</span>
                        <span>{c}</span>
                      </li>
                    ))}
                  </ul>
                )}

                {exp.technologies.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-3 border-t border-[var(--border-glass)]">
                    {exp.technologies.map((tech, tIdx) => (
                      <span
                        key={tIdx}
                        className="font-mono text-[11px] text-[var(--text-muted)] bg-[rgba(255,255,255,0.03)] border border-[var(--border-glass)] px-2.5 py-0.5 rounded-full group-hover:border-[var(--border-glass-hover)] transition-colors"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                )}
              </StaggerItem>
            ))}
          </StaggerGroup>
        </div>
      </div>
    </section>
  );
}
