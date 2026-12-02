"use client";

import React, { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { GitBranch, BrainCircuit, Users, Sparkles, ChevronDown } from "lucide-react";
import { RevealOnScroll } from "../motion/MotionPrimitives";
import { EASING } from "../../lib/motion";

interface PassionItem {
  id: string;
  title: string;
  tag: string;
  desc: string;
  icon: React.ReactNode;
  accentHex: string;
  washRgba: string;
  glowRgba: string;
  motif: "oss" | "dsa" | "campus" | "ai";
}

const PASSIONS: PassionItem[] = [
  {
    id: "oss",
    title: "Open Source Collaboration",
    tag: "community.01 // oss",
    desc: "Leading campus open-source onboarding at Open Source Connect Global, reviewing pull requests, and guiding peer developers through clean Git workflows.",
    icon: <GitBranch className="passion-icon" />,
    accentHex: "#10b981",
    washRgba: "rgba(9, 28, 22, 0.94)",
    glowRgba: "rgba(16, 185, 129, 0.2)",
    motif: "oss",
  },
  {
    id: "dsa",
    title: "Algorithmic Rigor",
    tag: "logic.02 // dsa",
    desc: "Practicing data structures, dynamic programming, graphs, and tree traversals in Java to maintain sharp analytical problem-solving habits.",
    icon: <BrainCircuit className="passion-icon" />,
    accentHex: "#3b82f6",
    washRgba: "rgba(10, 18, 38, 0.95)",
    glowRgba: "rgba(59, 130, 246, 0.22)",
    motif: "dsa",
  },
  {
    id: "campus",
    title: "Campus Tech Leadership",
    tag: "outreach.03 // campus",
    desc: "Representing national technical festivals like Techkriti (IIT Kanpur) and IIT Guwahati to encourage hackathon participation and peer workshops.",
    icon: <Users className="passion-icon" />,
    accentHex: "#8b5cf6",
    washRgba: "rgba(22, 14, 40, 0.94)",
    glowRgba: "rgba(139, 92, 246, 0.22)",
    motif: "campus",
  },
  {
    id: "ai",
    title: "AI-Assisted Engineering",
    tag: "workflows.04 // ai",
    desc: "Exploring structured prompt chaining, deterministic JSON workflows, and multimodal media pipelines across Gemini and Claude tooling.",
    icon: <Sparkles className="passion-icon" />,
    accentHex: "#06b6d4",
    washRgba: "rgba(9, 25, 34, 0.94)",
    glowRgba: "rgba(6, 182, 212, 0.2)",
    motif: "ai",
  },
];

function PassionArtCanvas({ item, isActive }: { item: PassionItem; isActive: boolean }) {
  return (
    <div
      className="passion-panel-art"
      aria-hidden="true"
      style={{
        background: `radial-gradient(circle at 80% 42%, ${item.accentHex}36 0%, #07080e 78%)`,
      }}
    >
      <svg
        viewBox="0 0 420 360"
        className={`w-full h-full transition-all duration-700 ${
          isActive ? "opacity-90 scale-105" : "opacity-65 scale-100"
        }`}
        preserveAspectRatio="xMidYMid slice"
      >
        {item.motif === "oss" && (
          <g fill="none" stroke={item.accentHex} opacity="0.65">
            <path d="M 270 50 V 310" strokeWidth="1.5" />
            <path d="M 270 115 C 325 115, 330 175, 330 235" strokeWidth="1.5" />
            <circle cx="270" cy="115" r="7" fill={item.accentHex} />
            <circle cx="330" cy="235" r="7" fill={item.accentHex} />
            <circle cx="270" cy="270" r="6" />
            <circle cx="305" cy="180" r="85" strokeWidth="0.75" strokeDasharray="4 5" opacity="0.45" />
          </g>
        )}

        {item.motif === "dsa" && (
          <g fill="none" stroke={item.accentHex} opacity="0.65">
            <line x1="295" y1="85" x2="245" y2="175" strokeWidth="1.3" />
            <line x1="295" y1="85" x2="345" y2="175" strokeWidth="1.3" />
            <line x1="245" y1="175" x2="215" y2="265" strokeWidth="1.2" />
            <line x1="245" y1="175" x2="280" y2="265" strokeWidth="1.2" />
            <line x1="345" y1="175" x2="375" y2="265" strokeWidth="1.2" />
            <circle cx="295" cy="85" r="10" fill={item.accentHex} />
            <circle cx="245" cy="175" r="8" />
            <circle cx="345" cy="175" r="8" />
            <circle cx="215" cy="265" r="6" />
            <circle cx="280" cy="265" r="6" />
            <circle cx="375" cy="265" r="6" />
          </g>
        )}

        {item.motif === "campus" && (
          <g fill="none" stroke={item.accentHex} opacity="0.62">
            <circle cx="300" cy="180" r="115" strokeWidth="1" strokeDasharray="7 5" />
            <circle cx="300" cy="180" r="72" strokeWidth="1.2" />
            <circle cx="300" cy="180" r="32" strokeWidth="1.5" />
            <circle cx="300" cy="108" r="6" fill={item.accentHex} />
            <circle cx="362" cy="216" r="6" fill={item.accentHex} />
            <circle cx="238" cy="216" r="6" fill={item.accentHex} />
          </g>
        )}

        {item.motif === "ai" && (
          <g fill="none" stroke={item.accentHex} opacity="0.65">
            {[0, 1, 2, 3, 4].map((i) => (
              <rect
                key={i}
                x={235 + i * 10}
                y={85 + i * 10}
                width={130 - i * 16}
                height={130 - i * 16}
                rx="18"
                transform={`rotate(${i * 12} 300 180)`}
                strokeWidth="1.2"
                opacity={0.35 + i * 0.14}
              />
            ))}
            <circle cx="300" cy="180" r="6" fill={item.accentHex} />
          </g>
        )}
      </svg>
    </div>
  );
}

export default function PassionsReference() {
  const [activeIdx, setActiveIdx] = useState<number>(0);
  const prefersReduced = useReducedMotion();

  return (
    <section className="passions-section" id="interests" aria-labelledby="passions-heading">
      <div className="parallax-watermark" aria-hidden="true">
        PASSIONS
      </div>

      <div className="section-container">
        <RevealOnScroll className="section-header">
          <span className="section-tagline">{"// BEYOND THE CODE"}</span>
          <h2 id="passions-heading" className="section-title">
            What Drives My Work
          </h2>
        </RevealOnScroll>

        {/* Desktop Horizontal Expanding Accordion (>= 1024px) */}
        <RevealOnScroll className="hidden lg:block" y={24}>
          <div className="passions-h-track" role="region" aria-label="Beyond the code interests">
            {PASSIONS.map((item, idx) => {
              const isActive = activeIdx === idx;
              return (
                <div
                  key={item.id}
                  className={`passion-h-panel ${isActive ? "active" : ""}`}
                  style={
                    {
                      "--passion-wash": item.washRgba,
                      "--passion-glow": item.glowRgba,
                    } as React.CSSProperties
                  }
                  onMouseEnter={() => setActiveIdx(idx)}
                  onClick={() => setActiveIdx(idx)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setActiveIdx(idx);
                    }
                  }}
                  role="button"
                  tabIndex={0}
                  aria-expanded={isActive}
                  aria-label={item.title}
                >
                  <PassionArtCanvas item={item} isActive={isActive} />
                  <div className="passion-panel-scrim" />

                  <div className="passion-h-collapsed">
                    <div className="w-8 h-8 rounded-full border border-white/15 bg-black/40 flex items-center justify-center text-[var(--text-primary)]">
                      {item.icon}
                    </div>
                    <span className="project-vertical-title">{item.title}</span>
                    <span className="font-mono text-[11px] text-[var(--text-muted)]">0{idx + 1}</span>
                  </div>

                  <AnimatePresence mode="wait">
                    {isActive && (
                      <motion.div
                        key={`passion-${item.id}`}
                        className="passion-h-expanded"
                        initial={prefersReduced ? false : { opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={prefersReduced ? undefined : { opacity: 0 }}
                        transition={{ duration: 0.35, ease: EASING.cinematic }}
                      >
                        <div className="flex items-center gap-2.5">
                          <span className="w-9 h-9 rounded-xl bg-white/5 border border-white/15 flex items-center justify-center">
                            {item.icon}
                          </span>
                          <span className="font-mono text-[11px] uppercase tracking-wider text-[var(--color-accent)]">
                            {item.tag}
                          </span>
                        </div>
                        <h3 className="font-heading text-2xl xl:text-3xl font-extrabold text-white tracking-tight">
                          {item.title}
                        </h3>
                        <p className="passion-desc">{item.desc}</p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </RevealOnScroll>

        {/* Mobile / Tablet Vertical Stack (< 1024px) */}
        <div className="passions-grid lg:hidden">
          {PASSIONS.map((item, idx) => {
            const isOpen = activeIdx === idx;
            return (
              <div
                key={item.id}
                className={`passion-card ${isOpen ? "active" : ""}`}
                onClick={() => setActiveIdx(isOpen ? -1 : idx)}
                role="button"
                tabIndex={0}
                aria-expanded={isOpen}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setActiveIdx(isOpen ? -1 : idx);
                  }
                }}
              >
                <PassionArtCanvas item={item} isActive={isOpen} />
                <div className="passion-panel-scrim" />

                <div className="passion-header">
                  <div className="flex items-center gap-3">
                    {item.icon}
                    <div>
                      <span className="font-mono text-[10px] text-[var(--color-accent)] block uppercase tracking-wider">
                        {item.tag}
                      </span>
                      <h3 className="passion-title">{item.title}</h3>
                    </div>
                  </div>
                  <ChevronDown
                    className={`w-4 h-4 text-[var(--text-muted)] transition-transform duration-300 ${
                      isOpen ? "rotate-180 text-[var(--color-accent)]" : ""
                    }`}
                  />
                </div>

                {isOpen && <p className="passion-desc mt-3 pt-3 border-t border-white/10">{item.desc}</p>}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
