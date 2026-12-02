"use client";

import React, { useState, useEffect, useMemo } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowUpRight, Github, ChevronDown, Sparkles, Star, GitFork, Layers } from "lucide-react";
import { PROJECTS as CURATED_PROJECTS } from "@/lib/portfolio-data";
import { fetchProjects, normalizeProjectData } from "@/lib/api/projects";
import { UnifiedProject } from "@/lib/github";
import { RevealOnScroll } from "../motion/MotionPrimitives";
import { EASING } from "../../lib/motion";

interface ProjectsReferenceProps {
  cmsProjects?: Array<Record<string, unknown>>;
}

interface VisualTheme {
  accentHex: string;
  secondaryHex: string;
  pattern: "orbital" | "blueprint" | "lattice" | "waves" | "prism" | "circuit";
}

const VISUAL_THEMES: VisualTheme[] = [
  { accentHex: "#0056ff", secondaryHex: "#38bdf8", pattern: "orbital" },
  { accentHex: "#6366f1", secondaryHex: "#a855f7", pattern: "blueprint" },
  { accentHex: "#10b981", secondaryHex: "#38bdf8", pattern: "lattice" },
  { accentHex: "#0ea5e9", secondaryHex: "#4f3beb", pattern: "waves" },
  { accentHex: "#f43f5e", secondaryHex: "#fb923c", pattern: "prism" },
  { accentHex: "#3b82f6", secondaryHex: "#22d3ee", pattern: "circuit" },
];

function ProjectVisualCanvas({
  project,
  index,
  isActive,
}: {
  project: UnifiedProject;
  index: number;
  isActive: boolean;
}) {
  const theme = VISUAL_THEMES[index % VISUAL_THEMES.length];

  if (project.imageUrl) {
    return (
      <div className="project-panel-visual" aria-hidden="true">
        <img src={project.imageUrl} alt="" loading="lazy" />
      </div>
    );
  }

  return (
    <div
      className="project-panel-visual"
      aria-hidden="true"
      style={{
        background: `radial-gradient(circle at 75% 32%, ${theme.accentHex}38 0%, ${theme.secondaryHex}18 34%, #07080d 82%)`,
      }}
    >
      <svg
        viewBox="0 0 420 460"
        className={`w-full h-full transition-transform duration-700 ease-out ${
          isActive ? "scale-105 opacity-95" : "scale-100 opacity-75"
        }`}
        preserveAspectRatio="xMidYMid slice"
      >
        <defs>
          <linearGradient id={`proj-grad-${index}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={theme.accentHex} stopOpacity="0.55" />
            <stop offset="100%" stopColor={theme.secondaryHex} stopOpacity="0.1" />
          </linearGradient>
        </defs>

        {theme.pattern === "orbital" && (
          <g fill="none" stroke={`url(#proj-grad-${index})`}>
            <circle cx="290" cy="210" r="145" strokeWidth="1.2" strokeDasharray="6 6" />
            <circle cx="290" cy="210" r="105" strokeWidth="1" opacity="0.7" />
            <circle cx="290" cy="210" r="62" strokeWidth="1.5" />
            <circle cx="290" cy="210" r="10" fill={theme.secondaryHex} opacity="0.85" />
            <line x1="120" y1="210" x2="410" y2="210" strokeWidth="0.75" opacity="0.35" />
            <line x1="290" y1="40" x2="290" y2="380" strokeWidth="0.75" opacity="0.35" />
          </g>
        )}

        {theme.pattern === "blueprint" && (
          <g fill="none" stroke={theme.secondaryHex} opacity="0.55">
            <rect x="195" y="95" width="180" height="250" rx="18" strokeWidth="1.2" />
            <rect x="220" y="128" width="130" height="72" rx="10" strokeWidth="1" strokeDasharray="4 4" />
            <line x1="220" y1="230" x2="350" y2="230" strokeWidth="1.4" />
            <line x1="220" y1="258" x2="320" y2="258" strokeWidth="1" opacity="0.7" />
            <circle cx="330" cy="305" r="24" stroke={theme.accentHex} strokeWidth="1.5" />
          </g>
        )}

        {theme.pattern === "lattice" && (
          <g fill="none" stroke={theme.accentHex} opacity="0.65">
            {[0, 1, 2, 3].map((row) =>
              [0, 1, 2].map((col) => (
                <polygon
                  key={`${row}-${col}`}
                  points={`${220 + col * 62},${110 + row * 68} ${250 + col * 62},${128 + row * 68} ${250 + col * 62},${162 + row * 68} ${220 + col * 62},${180 + row * 68} ${190 + col * 62},${162 + row * 68} ${190 + col * 62},${128 + row * 68}`}
                  strokeWidth="1"
                  opacity={0.3 + ((row + col) % 3) * 0.22}
                />
              ))
            )}
          </g>
        )}

        {theme.pattern === "waves" && (
          <g fill="none" stroke={`url(#proj-grad-${index})`} strokeWidth="1.3">
            {[0, 1, 2, 3, 4, 5].map((n) => (
              <path
                key={n}
                d={`M 130 ${130 + n * 38} Q 245 ${85 + n * 34}, 415 ${145 + n * 38}`}
                opacity={0.85 - n * 0.1}
              />
            ))}
          </g>
        )}

        {theme.pattern === "prism" && (
          <g fill="none" stroke={theme.secondaryHex} opacity="0.6">
            <polygon points="290,78 386,255 194,255" strokeWidth="1.3" />
            <polygon points="290,120 356,240 224,240" stroke={theme.accentHex} strokeWidth="1.2" />
            <polygon points="290,170 368,340 212,340" strokeWidth="0.9" strokeDasharray="5 5" />
          </g>
        )}

        {theme.pattern === "circuit" && (
          <g fill="none" stroke={theme.secondaryHex} opacity="0.62">
            <path d="M 190 120 H 270 V 185 H 355" strokeWidth="1.3" />
            <path d="M 210 280 H 285 V 225 H 370" stroke={theme.accentHex} strokeWidth="1.3" />
            <path d="M 240 340 H 320 V 285" strokeWidth="1" />
            <circle cx="270" cy="185" r="5" fill={theme.secondaryHex} />
            <circle cx="285" cy="225" r="5" fill={theme.accentHex} />
            <circle cx="355" cy="185" r="7" />
          </g>
        )}
      </svg>
    </div>
  );
}

export default function ProjectsReference({ cmsProjects }: ProjectsReferenceProps) {
  const [fetchedProjects, setFetchedProjects] = useState<UnifiedProject[]>([]);
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [showAll, setShowAll] = useState<boolean>(false);
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    let isMounted = true;
    fetchProjects()
      .then((list) => {
        if (isMounted && Array.isArray(list) && list.length > 0) {
          setFetchedProjects(list);
        }
      })
      .catch(() => {
        // Graceful fallback handled below
      });
    return () => {
      isMounted = false;
    };
  }, []);

  const projects: UnifiedProject[] = useMemo(() => {
    if (fetchedProjects.length > 0) {
      return fetchedProjects;
    }
    if (Array.isArray(cmsProjects) && cmsProjects.length > 0) {
      return cmsProjects.map((raw) => normalizeProjectData(raw));
    }
    return CURATED_PROJECTS.map((p) =>
      normalizeProjectData({
        id: p.id,
        name: p.title,
        displayTitle: p.title,
        category: p.category,
        tagline: p.tagline,
        description: p.description,
        githubUrl: p.githubUrl,
        liveUrl: p.liveUrl,
        recognition: p.recognition,
        technologies: p.stack,
        features: p.features,
        featured: true,
        source: "curated",
      })
    );
  }, [fetchedProjects, cmsProjects]);

  const showcaseProjects = useMemo(
    () => (showAll ? projects : projects.slice(0, 6)),
    [projects, showAll]
  );

  const safeActiveIndex = activeIndex < showcaseProjects.length ? activeIndex : 0;

  return (
    <section className="projects-section" id="work" aria-labelledby="work-heading">
      <div className="parallax-watermark" aria-hidden="true">
        WORK
      </div>

      <div className="section-container">
        <RevealOnScroll className="section-header flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="section-tagline">{"// CREATIVE WORKS"}</span>
            <h2 id="work-heading" className="section-title">
              Featured Projects
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <span className="font-mono text-xs text-[var(--text-muted)]">
              {projects.length} {projects.length === 1 ? "project" : "projects"} · PostgreSQL &amp; GitHub synced
            </span>
            {projects.length > 6 && (
              <button
                type="button"
                onClick={() => {
                  setShowAll((prev) => !prev);
                  setActiveIndex(0);
                }}
                className="font-mono text-xs px-3 py-1.5 rounded-full border border-[var(--border-glass)] bg-[rgba(255,255,255,0.03)] text-[var(--text-secondary)] hover:border-[var(--color-accent)] hover:text-white transition-colors inline-flex items-center gap-1.5"
              >
                <Layers className="w-3.5 h-3.5 text-[var(--color-accent)]" />
                {showAll ? "Curated 6" : `View all ${projects.length}`}
              </button>
            )}
          </div>
        </RevealOnScroll>

        {/* Desktop Horizontal Expanding Accordion (>= 1024px) */}
        <RevealOnScroll className="hidden lg:block" y={28}>
          <div className="projects-h-track" role="region" aria-label="Featured projects showcase">
            {showcaseProjects.map((proj, idx) => {
              const isActive = safeActiveIndex === idx;
              const indexLabel = idx + 1 < 10 ? `0${idx + 1}` : `${idx + 1}`;
              const techList = Array.isArray(proj.technologies) ? proj.technologies : [];
              const displayTechs =
                techList.length > 0 ? techList.slice(0, 5) : proj.language ? [proj.language] : [];

              return (
                <div
                  key={`${proj.id || "proj"}-${idx}`}
                  className={`project-h-panel ${isActive ? "active" : ""}`}
                  onMouseEnter={() => setActiveIndex(idx)}
                  onClick={() => setActiveIndex(idx)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setActiveIndex(idx);
                    }
                  }}
                  role="button"
                  tabIndex={0}
                  aria-expanded={isActive}
                  aria-label={`${proj.displayTitle} — ${proj.category}`}
                >
                  <ProjectVisualCanvas project={proj} index={idx} isActive={isActive} />
                  <div className="project-panel-scrim" />

                  {/* Collapsed Narrow Strip Identity */}
                  <div className="project-h-collapsed-label">
                    <span className="font-mono text-xs font-semibold text-[var(--color-accent)]">
                      {indexLabel}
                    </span>
                    <span className="project-vertical-title">{proj.displayTitle}</span>
                    <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-accent)] opacity-70" />
                  </div>

                  {/* Expanded Active Showcase Panel */}
                  <AnimatePresence mode="wait">
                    {isActive && (
                      <motion.div
                        key={`panel-content-${proj.id || idx}`}
                        className="project-h-expanded-body"
                        initial={prefersReduced ? false : { opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={prefersReduced ? undefined : { opacity: 0 }}
                        transition={{ duration: 0.35, ease: EASING.cinematic }}
                      >
                        <div className="space-y-3">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono text-xs font-semibold text-[var(--color-accent)]">
                              {indexLabel}
                            </span>
                            <span className="accordion-category-badge">{proj.category}</span>
                            {proj.recognition && (
                              <span className="accordion-category-badge inline-flex items-center gap-1 text-white border-[var(--border-glass-glow)] bg-[var(--color-accent-subtle)]">
                                <Sparkles className="w-3 h-3 text-[var(--color-accent)]" />
                                {proj.recognition}
                              </span>
                            )}
                            {proj.stars > 0 && (
                              <span className="font-mono text-xs text-amber-300 inline-flex items-center gap-1 ml-1">
                                <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                                {proj.stars}
                              </span>
                            )}
                          </div>

                          <h3 className="font-heading text-2xl xl:text-3xl font-extrabold text-white tracking-tight">
                            {proj.displayTitle}
                          </h3>

                          <p className="text-sm xl:text-[0.95rem] text-[var(--text-secondary)] leading-relaxed line-clamp-3">
                            {proj.description || proj.tagline || "Full-stack software engineering build."}
                          </p>
                        </div>

                        <div className="space-y-4">
                          {displayTechs.length > 0 && (
                            <div className="flex flex-wrap gap-2">
                              {displayTechs.map((tech, tIdx) => (
                                <span key={tIdx} className="project-tech-pill">
                                  {tech}
                                </span>
                              ))}
                            </div>
                          )}

                          <div className="project-action-links flex-wrap">
                            {proj.homepage && (
                              <a
                                href={proj.homepage}
                                target="_blank"
                                rel="noopener noreferrer"
                                onClick={(e) => e.stopPropagation()}
                                className="proj-link bg-[var(--color-accent)] border-[var(--color-accent)] text-white hover:text-white shadow-[0_0_20px_var(--color-accent-glow)]"
                              >
                                <span>Live Demo</span>
                                <ArrowUpRight className="w-4 h-4" />
                              </a>
                            )}
                            {proj.htmlUrl && (
                              <a
                                href={proj.htmlUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                onClick={(e) => e.stopPropagation()}
                                className="proj-link"
                              >
                                <Github className="w-4 h-4" />
                                <span>Source Code</span>
                              </a>
                            )}
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </RevealOnScroll>

        {/* Mobile / Tablet Vertical Interactive Accordion (< 1024px) */}
        <div className="projects-accordion lg:hidden">
          {projects.map((proj, idx) => {
            const isExpanded = activeIndex === idx;
            const indexLabel = idx + 1 < 10 ? `0${idx + 1}` : `${idx + 1}`;
            const featureList = Array.isArray(proj.features) ? proj.features : [];
            const techList = Array.isArray(proj.technologies) ? proj.technologies : [];

            return (
              <div
                key={`${proj.id || "proj-m"}-${idx}`}
                className={`accordion-item ${isExpanded ? "active" : ""}`}
              >
                <div
                  className="accordion-header"
                  onClick={() => setActiveIndex(isExpanded ? -1 : idx)}
                  role="button"
                  tabIndex={0}
                  aria-expanded={isExpanded}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setActiveIndex(isExpanded ? -1 : idx);
                    }
                  }}
                >
                  <ProjectVisualCanvas project={proj} index={idx} isActive={isExpanded} />
                  <div className="project-panel-scrim" />

                  <div className="accordion-title-group min-w-0">
                    <span className="accordion-index shrink-0">{indexLabel}</span>
                    <div className="min-w-0">
                      <h3 className="accordion-project-name truncate">{proj.displayTitle}</h3>
                      <p className="text-xs text-[var(--text-secondary)] truncate mt-0.5">
                        {proj.tagline || proj.category}
                      </p>
                    </div>
                  </div>

                  <div className="relative z-10 flex items-center gap-2 shrink-0 ml-2">
                    <div
                      className={`w-8 h-8 rounded-full border border-[var(--border-glass)] bg-black/40 flex items-center justify-center transition-transform duration-300 ${
                        isExpanded ? "rotate-180 text-[var(--color-accent)] border-[var(--border-glass-glow)]" : "text-[var(--text-muted)]"
                      }`}
                    >
                      <ChevronDown className="w-4 h-4" />
                    </div>
                  </div>
                </div>

                <AnimatePresence initial={false}>
                  {isExpanded && (
                    <motion.div
                      initial={prefersReduced ? false : { opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={prefersReduced ? undefined : { opacity: 0, height: 0 }}
                      transition={{ duration: 0.32, ease: EASING.cinematic }}
                      className="overflow-hidden"
                    >
                      <div className="accordion-body">
                        {proj.recognition && (
                          <span className="accordion-category-badge w-fit inline-flex items-center gap-1">
                            <Sparkles className="w-3 h-3 text-[var(--color-accent)]" />
                            {proj.recognition}
                          </span>
                        )}

                        <p className="project-desc">
                          {proj.description || proj.tagline || "Full-stack software engineering build."}
                        </p>

                        {featureList.length > 0 && (
                          <div>
                            <h4 className="font-mono text-xs text-[var(--text-muted)] uppercase tracking-wider mb-2">
                              Key Architectural Highlights
                            </h4>
                            <ul className="project-features-list">
                              {featureList.map((feat, fIdx) => (
                                <li key={fIdx}>{feat}</li>
                              ))}
                            </ul>
                          </div>
                        )}

                        <div>
                          <div className="project-tech-pills">
                            {techList.length > 0 ? (
                              techList.map((tech, tIdx) => (
                                <span key={tIdx} className="project-tech-pill">
                                  {tech}
                                </span>
                              ))
                            ) : proj.language ? (
                              <span className="project-tech-pill">{proj.language}</span>
                            ) : null}
                          </div>

                          {(proj.stars > 0 || proj.forks > 0) && (
                            <div className="flex items-center gap-4 text-xs font-mono text-[var(--text-muted)] mb-3">
                              <span className="inline-flex items-center gap-1">
                                <Star className="w-3.5 h-3.5 text-amber-400" />
                                {proj.stars} stars
                              </span>
                              <span className="inline-flex items-center gap-1">
                                <GitFork className="w-3.5 h-3.5" />
                                {proj.forks} forks
                              </span>
                            </div>
                          )}

                          <div className="project-action-links pt-3 border-t border-[var(--border-glass)] flex-wrap">
                            {proj.homepage && (
                              <a
                                href={proj.homepage}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="proj-link bg-[var(--color-accent)] border-[var(--color-accent)] text-white"
                              >
                                <span>Live Demo</span>
                                <ArrowUpRight className="w-4 h-4" />
                              </a>
                            )}
                            {proj.htmlUrl && (
                              <a
                                href={proj.htmlUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="proj-link"
                              >
                                <Github className="w-4 h-4" />
                                <span>Source Code</span>
                              </a>
                            )}
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
