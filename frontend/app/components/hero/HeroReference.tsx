"use client";

import React from "react";
import { ArrowUpRight, Briefcase, Mail } from "lucide-react";

interface HeroProps {
  name?: string;
  bio?: string;
  resumeHref?: string;
  resumeVisible?: boolean;
  availabilityStatus?: string;
}

export default function HeroReference({
  name = "Nishant Trivedi",
  bio = "Software engineer building products, systems, and AI-powered experiences across the full stack and Android.",
  resumeHref,
  resumeVisible = true,
  availabilityStatus,
}: HeroProps) {
  const nameParts = name.trim().split(/\s+/);
  const firstName = nameParts[0] || "Nishant";
  const lastName = nameParts.slice(1).join(" ") || "Trivedi";

  return (
    <section className="hero-section" id="hero" aria-label="Hero Section">
      {/* Background Watermark Title */}
      <div className="parallax-watermark" aria-hidden="true">
        PORTFOLIO
      </div>

      <div className="hero-grid">
        {/* Left Typography & Content */}
        <div className="hero-left-content">
          {availabilityStatus && (
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[rgba(255,255,255,0.03)] border border-[var(--border-glass)] w-fit font-mono text-[11px] uppercase tracking-wider text-[var(--text-secondary)]">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>{availabilityStatus}</span>
            </div>
          )}

          <div>
            <h1 className="hero-greeting">Hi, I&apos;m</h1>
            <h2 className="hero-name">
              <span>{firstName} </span>
              <span className="text-[var(--color-accent)]">{lastName}</span>
            </h2>
          </div>

          <div className="hero-role-pills">
            <span className="hero-role-pill">Full-Stack Developer</span>
            <span className="text-[var(--text-muted)]">•</span>
            <span className="hero-role-pill">Android Developer</span>
          </div>

          <p className="hero-description">{bio}</p>

          <div className="hero-cta-group">
            <a href="#work" className="btn-primary" aria-label="View Featured Projects">
              <Briefcase className="w-4 h-4" />
              <span>View Projects</span>
            </a>

            {resumeVisible && resumeHref && (
              <a
                href={resumeHref}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-secondary"
                aria-label="View Nishant Trivedi's Resume"
              >
                <span>View Resume</span>
                <ArrowUpRight className="w-4 h-4 text-[var(--color-accent)]" />
              </a>
            )}

            <a href="#contact" className="btn-secondary" aria-label="Contact Nishant Trivedi">
              <Mail className="w-4 h-4 text-[var(--color-accent)]" />
              <span>Contact Me</span>
            </a>
          </div>
        </div>

        {/* Center/Right Primary Transparent Portrait Asset */}
        <div className="hero-portrait-layer">
          <div className="portrait-wrapper">
            <div className="portrait-glow" aria-hidden="true" />
            <div className="portrait-arc" aria-hidden="true" />
            <img
              src="/images/nishant-hero-portrait.jpg"
              alt="Nishant Trivedi — Full-Stack Developer & Android Developer"
              className="portrait-image"
              loading="eager"
            />
          </div>
        </div>
      </div>

      {/* Editorial Role Badge at Bottom Right */}
      <div className="hero-right-badge hidden lg:flex" aria-hidden="true">
        <span className="hero-right-badge-tag">{"// B.TECH CSE · SOFTWARE ENGINEER"}</span>
        <div className="hero-right-badge-main">
          <span>FULL-STACK</span>
          <br />
          <span className="text-[var(--color-accent)]">ANDROID DEVELOPER</span>
        </div>
      </div>

      {/* Scroll Down Mouse Indicator */}
      <div className="scroll-down-hint">
        <a href="#about" className="flex flex-col items-center gap-1 text-inherit" aria-label="Scroll to About section">
          <div className="scroll-mouse">
            <div className="scroll-wheel" />
          </div>
          <span className="scroll-text">SCROLL DOWN</span>
        </a>
      </div>
    </section>
  );
}
