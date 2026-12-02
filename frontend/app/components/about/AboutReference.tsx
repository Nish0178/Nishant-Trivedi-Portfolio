"use client";

import React, { useState, useEffect } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Code, Smartphone, Sparkles, Terminal, GraduationCap } from "lucide-react";
import { PERSONAL_INFO } from "@/lib/portfolio-data";
import { RevealOnScroll, StaggerGroup, StaggerItem } from "../motion/MotionPrimitives";
import { EASING, DURATION } from "../../lib/motion";

const ROTATING_WORDS = ["Engineer.", "Developer.", "Problem Solver.", "Builder."];

interface EducationItem {
  id?: number;
  degree: string;
  institution: string;
  location?: string;
  period: string;
  details?: string;
}

interface AboutStatItem {
  number: string;
  label: string;
}

interface AboutProps {
  bioParagraph1?: string;
  bioParagraph2?: string;
  education?: EducationItem[];
  verifiedStats?: AboutStatItem[];
}

export default function AboutReference({
  bioParagraph1,
  bioParagraph2,
  education,
  verifiedStats,
}: AboutProps) {
  const [wordIndex, setWordIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setWordIndex((prev) => (prev + 1) % ROTATING_WORDS.length);
    }, 2800);
    return () => clearInterval(timer);
  }, []);

  const primaryBio =
    bioParagraph1 ||
    "I am a B.Tech Computer Science & Engineering undergraduate at AKTU Lucknow focused on building robust full-stack applications, Android software, and AI-assisted engineering workflows.";

  const secondaryBio =
    bioParagraph2 ||
    "With hands-on experience across Java, Spring Boot, React, Next.js, Node.js, and relational/NoSQL databases, I approach software engineering from first principles: clean architecture, reliable persistence, and dependable user experience.";

  const eduList: EducationItem[] =
    education && education.length > 0
      ? education
      : [
          {
            degree: PERSONAL_INFO.education.degree,
            institution: PERSONAL_INFO.education.institution,
            location: PERSONAL_INFO.education.location,
            period: PERSONAL_INFO.education.period,
          },
        ];

  const displayStats: AboutStatItem[] =
    verifiedStats && verifiedStats.length > 0
      ? verifiedStats
      : [
          { number: "400+", label: "LEETCODE SOLVED" },
          { number: "1415", label: "CONTEST RATING" },
          { number: "TOP 10", label: "QBX ARENA 2026" },
          { number: "∞", label: "CURIOSITY" },
        ];

  return (
    <section className="about-section" id="about" aria-labelledby="about-heading">
      {/* Drifting Parallax Watermark */}
      <div className="parallax-watermark" aria-hidden="true">
        ABOUT ME
      </div>

      <div className="section-container">
        <div className="about-grid">
          {/* Left Column: Supporting Editorial Imagery (Used exclusively here) */}
          <RevealOnScroll className="about-portrait-wrap" scale={0.97} y={24}>
            <img
              src="/images/nishant-editorial-collage.jpg"
              alt="Nishant Trivedi — Supporting Editorial Portrait Collection"
              className="about-portrait"
              loading="lazy"
            />
          </RevealOnScroll>

          {/* Right Column: Editorial Narrative & Pillars */}
          <div className="about-content">
            {/* Title + Rotating Tagline */}
            <RevealOnScroll className="about-title-block" y={20}>
              <h2 id="about-heading" className="about-heading-title">
                <span>ABOUT</span>
                <span className="text-[var(--color-accent)]">ME.</span>
              </h2>
              <div className="about-rotating-badge">
                <AnimatePresence mode="wait">
                  <motion.span
                    key={ROTATING_WORDS[wordIndex]}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.28, ease: EASING.cinematic }}
                  >
                    {ROTATING_WORDS[wordIndex]}
                  </motion.span>
                </AnimatePresence>
                <span className="about-rotating-line" aria-hidden="true" />
              </div>
            </RevealOnScroll>

            {/* Narrative Bio */}
            <RevealOnScroll delay={0.08} className="space-y-4">
              <p className="about-bio-para">{primaryBio}</p>
              {secondaryBio && <p className="text-base text-[var(--text-muted)] leading-relaxed">{secondaryBio}</p>}
            </RevealOnScroll>

            {/* Verified Education Block */}
            <RevealOnScroll delay={0.12} className="p-5 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-glass)] space-y-3 hover:border-[var(--border-glass-glow)] transition-colors">
              <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-[var(--color-accent)]">
                <GraduationCap className="w-4 h-4" />
                <span>{"// EDUCATION"}</span>
              </div>
              {eduList.map((edu, i) => (
                <div key={`${edu.id || "edu"}-${i}`} className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                  <div>
                    <h3 className="font-heading text-base font-bold text-[var(--text-primary)]">{edu.degree}</h3>
                    <p className="text-sm text-[var(--text-secondary)]">
                      {edu.institution}
                      {edu.location ? ` · ${edu.location}` : ""}
                    </p>
                    {edu.details && (
                      <p className="text-xs text-[var(--text-muted)] mt-1">{edu.details}</p>
                    )}
                  </div>
                  <span className="font-mono text-xs text-[var(--text-muted)] shrink-0">{edu.period}</span>
                </div>
              ))}
            </RevealOnScroll>

            {/* 4 Core Pillars Grid */}
            <StaggerGroup className="about-pillars-grid">
              <StaggerItem className="about-pillar-card">
                <Code className="about-pillar-icon" />
                <h3 className="about-pillar-title">FULL-STACK</h3>
                <p className="about-pillar-desc">
                  Building scalable web applications and REST microservices with Next.js, React, Node.js, and Spring Boot.
                </p>
              </StaggerItem>

              <StaggerItem className="about-pillar-card">
                <Smartphone className="about-pillar-icon" />
                <h3 className="about-pillar-title">ANDROID</h3>
                <p className="about-pillar-desc">
                  Developing cross-platform and mobile-ready client interfaces with structured state and responsive performance.
                </p>
              </StaggerItem>

              <StaggerItem className="about-pillar-card">
                <Sparkles className="about-pillar-icon" />
                <h3 className="about-pillar-title">AI WORKFLOWS</h3>
                <p className="about-pillar-desc">
                  Engineering multi-pass AI prompt chaining, deterministic JSON schemas, and multimodal asset pipelines.
                </p>
              </StaggerItem>

              <StaggerItem className="about-pillar-card">
                <Terminal className="about-pillar-icon" />
                <h3 className="about-pillar-title">CORE SYSTEMS</h3>
                <p className="about-pillar-desc">
                  Algorithmic rigor in Java, relational schema normalization in PostgreSQL/MySQL, and stateless JWT security.
                </p>
              </StaggerItem>
            </StaggerGroup>

            {/* Quote Block with 9-dot Grid Accent */}
            <RevealOnScroll delay={0.16} className="p-6 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-glass)] relative overflow-hidden">
              <span className="font-serif italic text-4xl text-[var(--color-accent)] leading-none select-none block mb-2">
                &ldquo;
              </span>
              <p className="font-serif italic text-lg sm:text-xl text-[var(--text-secondary)] leading-relaxed">
                Clean architecture, reliable data persistence, and purposeful user experience — built from first principles.
              </p>
              <div
                className="absolute right-4 bottom-4 grid grid-cols-3 gap-1 opacity-20 pointer-events-none"
                aria-hidden="true"
              >
                {[...Array(9)].map((_, i) => (
                  <span key={i} className="w-1.5 h-1.5 rounded-full bg-white" />
                ))}
              </div>
            </RevealOnScroll>

            {/* Compact Verified Stats Row */}
            <RevealOnScroll delay={0.2} className="about-stats-row">
              {displayStats.map((st, idx) => (
                <div key={idx} className="about-stat-item">
                  <span className="about-stat-number">{st.number}</span>
                  <span className="about-stat-label">{st.label}</span>
                </div>
              ))}
            </RevealOnScroll>
          </div>
        </div>
      </div>
    </section>
  );
}
