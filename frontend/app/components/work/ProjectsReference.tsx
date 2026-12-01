"use client";

import React, { useState, useEffect, useMemo } from "react";
import { ArrowUpRight, Github, ChevronDown, Sparkles, Star, GitFork } from "lucide-react";
import { PROJECTS as CURATED_PROJECTS } from "@/lib/portfolio-data";
import { fetchProjects, normalizeProjectData } from "@/lib/api/projects";
import { UnifiedProject } from "@/lib/github";

interface ProjectsReferenceProps {
  cmsProjects?: Array<Record<string, unknown>>;
}

export default function ProjectsReference({ cmsProjects }: ProjectsReferenceProps) {
  const [fetchedProjects, setFetchedProjects] = useState<UnifiedProject[]>([]);
  const [expandedIndex, setExpandedIndex] = useState<number>(0);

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

  const toggleAccordion = (index: number) => {
    setExpandedIndex((prev) => (prev === index ? -1 : index));
  };

  return (
    <section className="projects-section" id="work" aria-labelledby="work-heading">
      <div className="parallax-watermark" aria-hidden="true">
        WORK
      </div>

      <div className="section-container">
        <div className="section-header flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="section-tagline">{"// CREATIVE WORKS"}</span>
            <h2 id="work-heading" className="section-title">
              Featured Projects
            </h2>
          </div>
          <span className="font-mono text-xs text-[var(--text-muted)]">
            {projects.length} {projects.length === 1 ? "project" : "projects"} · PostgreSQL &amp; GitHub synced
          </span>
        </div>

        <div className="projects-accordion">
          {projects.map((proj, idx) => {
            const isExpanded = expandedIndex === idx;
            const indexLabel = idx + 1 < 10 ? `0${idx + 1}` : `${idx + 1}`;
            const featureList = Array.isArray(proj.features) ? proj.features : [];
            const techList = Array.isArray(proj.technologies) ? proj.technologies : [];

            return (
              <div
                key={proj.id || idx}
                className={`accordion-item ${isExpanded ? "active" : ""}`}
              >
                <div
                  className="accordion-header"
                  onClick={() => toggleAccordion(idx)}
                  role="button"
                  tabIndex={0}
                  aria-expanded={isExpanded}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      toggleAccordion(idx);
                    }
                  }}
                >
                  <div className="accordion-title-group min-w-0">
                    <span className="accordion-index shrink-0">{indexLabel}</span>
                    <div className="min-w-0">
                      <h3 className="accordion-project-name truncate">{proj.displayTitle}</h3>
                      {proj.tagline && (
                        <p className="text-xs text-[var(--text-muted)] truncate mt-0.5 hidden sm:block">
                          {proj.tagline}
                        </p>
                      )}
                    </div>
                    {proj.recognition && (
                      <span className="accordion-category-badge hidden md:inline-flex items-center gap-1 shrink-0">
                        <Sparkles className="w-3 h-3 text-[var(--color-accent)]" />
                        {proj.recognition}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-3 shrink-0 ml-2">
                    {proj.stars > 0 && (
                      <span className="font-mono text-xs text-[var(--text-muted)] hidden lg:inline-flex items-center gap-1">
                        <Star className="w-3 h-3 text-amber-400" />
                        {proj.stars}
                      </span>
                    )}
                    <span className="font-mono text-xs text-[var(--text-muted)] hidden md:inline-block">
                      {proj.category}
                    </span>
                    <div
                      className={`w-8 h-8 rounded-full border border-[var(--border-glass)] flex items-center justify-center transition-transform ${
                        isExpanded ? "rotate-180 text-[var(--color-accent)]" : "text-[var(--text-muted)]"
                      }`}
                    >
                      <ChevronDown className="w-4 h-4" />
                    </div>
                  </div>
                </div>

                {isExpanded && (
                  <div className="accordion-body">
                    <div>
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
                    </div>

                    <div className="flex flex-col justify-between">
                      <div>
                        <h4 className="font-mono text-xs text-[var(--text-muted)] uppercase tracking-wider mb-2.5">
                          Technology Stack
                        </h4>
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
                          <div className="flex items-center gap-4 text-xs font-mono text-[var(--text-muted)] mt-2">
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
                      </div>

                      <div className="project-action-links mt-4 pt-4 border-t border-[var(--border-glass)] flex-wrap">
                        {proj.homepage && (
                          <a
                            href={proj.homepage}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="proj-link text-[var(--color-accent)]"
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
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
