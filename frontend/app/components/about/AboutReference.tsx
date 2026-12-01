"use client";

import React, { useState, useEffect } from "react";
import { Code, Smartphone, Sparkles, Terminal } from "lucide-react";

const ROTATING_WORDS = ["Engineer.", "Developer.", "Problem Solver.", "Builder."];

export default function AboutReference() {
  const [wordIndex, setWordIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setWordIndex((prev) => (prev + 1) % ROTATING_WORDS.length);
    }, 2800);
    return () => clearInterval(timer);
  }, []);

  return (
    <section className="about-section" id="about" aria-labelledby="about-heading">
      {/* Drifting Parallax Watermark */}
      <div className="parallax-watermark" aria-hidden="true">
        ABOUT ME
      </div>

      <div className="section-container">
        <div className="about-grid">
          {/* Left Column: Authentic Editorial Studio Portrait */}
          <div className="about-portrait-wrap">
            <img
              src="/images/nishant-editorial-collage.jpg"
              alt="Nishant Trivedi — Editorial Portrait"
              className="about-portrait"
              loading="lazy"
            />
          </div>

          {/* Right Column: Editorial Narrative & Pillars */}
          <div className="about-content">
            {/* Title + Rotating Tagline */}
            <div className="about-title-block">
              <h2 id="about-heading" className="about-heading-title">
                ABOUT <span className="text-[var(--color-accent)]">ME.</span>
              </h2>
              <div className="about-rotating-badge">
                <span>{ROTATING_WORDS[wordIndex]}</span>
              </div>
            </div>

            {/* Narrative Bio */}
            <p className="about-bio-para">
              I am a Computer Science &amp; Engineering undergraduate at AKTU Lucknow who builds resilient full-stack systems and intuitive mobile experiences. I specialize in modern full-stack web architectures, Android development, and AI-assisted workflows—turning complex technical requirements into dependable, production-ready software.
            </p>

            {/* 4 Core Pillars Grid */}
            <div className="about-pillars-grid">
              <div className="about-pillar-card">
                <Code className="about-pillar-icon" />
                <h3 className="about-pillar-title">FULL-STACK</h3>
                <p className="about-pillar-desc">
                  Building scalable web services and reactive user interfaces with Next.js, React, Node.js, and Spring Boot.
                </p>
              </div>

              <div className="about-pillar-card">
                <Smartphone className="about-pillar-icon" />
                <h3 className="about-pillar-title">ANDROID</h3>
                <p className="about-pillar-desc">
                  Developing robust Android applications with clean architecture, modern lifecycle management, and reactive UI.
                </p>
              </div>

              <div className="about-pillar-card">
                <Sparkles className="about-pillar-icon" />
                <h3 className="about-pillar-title">AI WORKFLOWS</h3>
                <p className="about-pillar-desc">
                  Integrating multimodal AI models, prompt chaining pipelines, and schema-driven synthetic intelligence.
                </p>
              </div>

              <div className="about-pillar-card">
                <Terminal className="about-pillar-icon" />
                <h3 className="about-pillar-title">ENGINEERING</h3>
                <p className="about-pillar-desc">
                  Algorithmic rigor in Java, relational schema normalization, and distributed systems design.
                </p>
              </div>
            </div>

            {/* Quote Block with 9-dot Grid Accent */}
            <div className="p-6 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-glass)] relative overflow-hidden">
              <span className="font-serif italic text-4xl text-[var(--color-accent)] leading-none select-none block mb-2">
                &ldquo;
              </span>
              <p className="font-serif italic text-lg sm:text-xl text-[var(--text-secondary)] leading-relaxed">
                Whether architecting a distributed backend, fine-tuning an Android UI, or solving complex algorithmic problems—I care deeply about precision, clarity, and dependable engineering.
              </p>
              <div className="absolute right-4 bottom-4 grid grid-cols-3 gap-1 opacity-20 pointer-events-none" aria-hidden="true">
                {[...Array(9)].map((_, i) => (
                  <span key={i} className="w-1.5 h-1.5 rounded-full bg-white" />
                ))}
              </div>
            </div>

            {/* Compact Personal Stats Row (100% verified metrics) */}
            <div className="about-stats-row">
              <div className="about-stat-item">
                <span className="about-stat-number">400+</span>
                <span className="about-stat-label">PROBLEMS SOLVED</span>
              </div>
              <div className="about-stat-item">
                <span className="about-stat-number">1415</span>
                <span className="about-stat-label">CONTEST RATING</span>
              </div>
              <div className="about-stat-item">
                <span className="about-stat-number">TOP 10</span>
                <span className="about-stat-label">HACKATHON RUNNER-UP</span>
              </div>
              <div className="about-stat-item">
                <span className="about-stat-number">∞</span>
                <span className="about-stat-label">CURIOSITY</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
