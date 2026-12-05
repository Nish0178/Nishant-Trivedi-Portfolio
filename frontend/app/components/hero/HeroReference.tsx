"use client";

import React, { useState, useCallback } from "react";
import { motion, useReducedMotion } from "motion/react";
import { ArrowUpRight, Briefcase, Mail } from "lucide-react";
import { EASING, DURATION } from "../../lib/motion";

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
  const prefersReduced = useReducedMotion();
  const [parallax, setParallax] = useState({ x: 0, y: 0 });
  const nameParts = name.trim().split(/\s+/);
  const firstName = nameParts[0] || "Nishant";
  const lastName = nameParts.slice(1).join(" ") || "Trivedi";

  const handleMouseMove = useCallback(
    (e: React.MouseEvent<HTMLElement>) => {
      if (prefersReduced) return;
      const rect = e.currentTarget.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / rect.width - 0.5;
      const ny = (e.clientY - rect.top) / rect.height - 0.5;
      setParallax({ x: nx * 24, y: ny * 14 });
    },
    [prefersReduced]
  );

  const handleMouseLeave = useCallback(() => {
    setParallax({ x: 0, y: 0 });
  }, []);

  const anim = (delay: number, y = 18) =>
    prefersReduced
      ? {}
      : {
          initial: { opacity: 0, y },
          animate: { opacity: 1, y: 0 },
          transition: { duration: DURATION.cinematic, delay, ease: EASING.cinematic },
        };

  return (
    <section
      className="hero-section"
      id="hero"
      aria-label="Hero Section"
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      {/* Large Oversized Atmospheric Background Wordmark */}
      <motion.div
        className="hero-bg-wordmark"
        aria-hidden="true"
        initial={prefersReduced ? false : { opacity: 0, scale: 0.96, x: "-50%", y: "-50%" }}
        animate={
          prefersReduced
            ? { x: "-50%", y: "-50%" }
            : {
                opacity: 1,
                scale: 1,
                x: `calc(-50% + ${parallax.x}px)`,
                y: `calc(-50% + ${parallax.y}px)`,
              }
        }
        transition={
          parallax.x === 0 && parallax.y === 0
            ? { duration: 1.4, ease: EASING.cinematic }
            : { type: "spring", stiffness: 90, damping: 24, mass: 0.6 }
        }
      >
        PORTFOLIO
      </motion.div>

      <div className="hero-grid">
        {/* Left Typography & Content */}
        <div className="hero-left-content">
          {availabilityStatus && (
            <motion.div
              {...anim(0.05, 12)}
              className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[rgba(255,255,255,0.03)] border border-[var(--border-glass)] w-fit font-mono text-[11px] uppercase tracking-wider text-[var(--text-secondary)]"
            >
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>{availabilityStatus}</span>
            </motion.div>
          )}

          <motion.div {...anim(0.14, 22)}>
            <h1 className="hero-greeting">Hi, I&apos;m</h1>
            <h2 className="hero-name">
              <span>{firstName} </span>
              <span className="text-[var(--color-accent)]">{lastName}</span>
            </h2>
          </motion.div>

          <motion.div {...anim(0.24, 16)} className="hero-role-pills">
            <span className="hero-role-pill">Full-Stack Developer</span>
            <span className="text-[var(--text-muted)]">•</span>
            <span className="hero-role-pill">Android Developer</span>
          </motion.div>

          <motion.p {...anim(0.32, 16)} className="hero-description">
            {bio}
          </motion.p>

          <motion.div {...anim(0.4, 16)} className="hero-cta-group">
            <motion.a
              whileHover={prefersReduced ? undefined : { y: -2, scale: 1.02 }}
              whileTap={prefersReduced ? undefined : { scale: 0.98 }}
              href="#work"
              className="btn-primary"
              aria-label="View Featured Projects"
            >
              <Briefcase className="w-4 h-4" />
              <span>View Projects</span>
            </motion.a>

            {resumeVisible && resumeHref && (
              <motion.a
                whileHover={prefersReduced ? undefined : { y: -2, scale: 1.02 }}
                whileTap={prefersReduced ? undefined : { scale: 0.98 }}
                href={resumeHref}
                className="btn-secondary"
                aria-label="View Nishant Trivedi's Resume"
              >
                <span>View Resume</span>
                <ArrowUpRight className="w-4 h-4 text-[var(--color-accent)]" />
              </motion.a>
            )}

            <motion.a
              whileHover={prefersReduced ? undefined : { y: -2, scale: 1.02 }}
              whileTap={prefersReduced ? undefined : { scale: 0.98 }}
              href="#contact"
              className="btn-secondary"
              aria-label="Contact Nishant Trivedi"
            >
              <Mail className="w-4 h-4 text-[var(--color-accent)]" />
              <span>Contact Me</span>
            </motion.a>
          </motion.div>
        </div>

        {/* Center/Right Primary Portrait Asset */}
        <motion.div
          className="hero-portrait-layer"
          initial={prefersReduced ? false : { opacity: 0, y: 18, scale: 0.98 }}
          animate={prefersReduced ? undefined : { opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 1.05, delay: 0.18, ease: EASING.cinematic }}
        >
          <div className="portrait-wrapper">
            <img
              src="/images/nishant-hero-portrait.jpg?v=2"
              alt="Nishant Trivedi — Full-Stack Developer & Android Developer"
              width={1024}
              height={1024}
              className="portrait-image"
              loading="eager"
            />
          </div>
        </motion.div>
      </div>

      {/* Editorial Role Badge at Bottom Right */}
      <motion.div
        {...anim(0.28, 12)}
        className="hero-right-badge hidden lg:flex"
        aria-hidden="true"
      >
        <span className="hero-right-badge-tag">{"// B.TECH CSE · SOFTWARE ENGINEER"}</span>
        <div className="hero-right-badge-main">
          <span>FULL-STACK</span>
          <br />
          <span className="text-[var(--color-accent)]">ANDROID DEVELOPER</span>
        </div>
      </motion.div>

      {/* Scroll Down Mouse Indicator */}
      <motion.div {...anim(0.6, 10)} className="scroll-down-hint">
        <a href="#about" className="flex flex-col items-center gap-1 text-inherit" aria-label="Scroll to About section">
          <div className="scroll-mouse">
            <div className="scroll-wheel" />
          </div>
          <span className="scroll-text">SCROLL DOWN</span>
        </a>
      </motion.div>
    </section>
  );
}
