"use client";

import React from "react";
import Image from "next/image";
import { ArrowUpRight, Briefcase } from "lucide-react";

interface HeroProps {
  name?: string;
  headline?: string;
  subRole?: string;
  bio?: string;
  resumeHref?: string;
}

export default function HeroReference({
  name = "Nishant Trivedi",
  subRole = "Full-Stack Developer • Android Developer",
  bio = "I build scalable web applications, robust Android systems, and AI-assisted workflows with clean architecture and relentless performance.",
  resumeHref = "/assets/resume.pdf",
}: HeroProps) {
  return (
    <section className="hero-section" id="hero" aria-label="Hero Section">
      {/* Background Watermark Title */}
      <div className="parallax-watermark" aria-hidden="true">
        PORTFOLIO
      </div>

      <div className="hero-grid">
        {/* Left Typography & Content */}
        <div className="hero-left-content">
          <div>
            <h1 className="hero-greeting">Hi, I&apos;m</h1>
            <h2 className="hero-name">
              <span>{name.split(" ")[0]} </span>
              <span className="text-[var(--color-accent)]">{name.split(" ")[1] || "Trivedi"}</span>
            </h2>
          </div>

          <div className="hero-role-pills">
            <span className="hero-role-pill">Full-Stack Developer</span>
            <span className="text-[var(--text-muted)]">•</span>
            <span className="hero-role-pill">Android Developer</span>
          </div>

          <p className="hero-description">{bio}</p>

          <div className="hero-cta-group">
            <a
              href={resumeHref}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary"
              aria-label="View Nishant Trivedi's Resume"
            >
              <span>View Resume</span>
              <ArrowUpRight className="w-4 h-4" />
            </a>

            <a href="#work" className="btn-secondary" aria-label="View Featured Projects">
              <Briefcase className="w-4 h-4 text-[var(--color-accent)]" />
              <span>View Projects</span>
            </a>
          </div>
        </div>

        {/* Center/Right Portrait Canvas */}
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
        <span className="hero-right-badge-tag">{"// POSITIONING"}</span>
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
