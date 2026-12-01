"use client";

import React, { useState } from "react";
import { ArrowUpRight, Github, ChevronDown, Sparkles } from "lucide-react";
import { PROJECTS as CURATED_PROJECTS, ProjectData } from "@/lib/portfolio-data";

interface ProjectsReferenceProps {
  dynamicProjects?: ProjectData[];
}

export default function ProjectsReference({ dynamicProjects }: ProjectsReferenceProps) {
  const projects = dynamicProjects && dynamicProjects.length > 0 ? dynamicProjects : CURATED_PROJECTS;
  const [expandedIndex, setExpandedIndex] = useState<number>(0);

  const toggleAccordion = (index: number) => {
    setExpandedIndex(expandedIndex === index ? -1 : index);
  };

  return (
    <section className="projects-section" id="work" aria-labelledby="work-heading">
      <div className="parallax-watermark" aria-hidden="true">
        WORK
      </div>

      <div className="section-container">
        <div className="section-header">
          <span className="section-tagline">{"// CREATIVE WORKS"}</span>
          <h2 id="work-heading" className="section-title">
            Featured Projects
          </h2>
        </div>

        <div className="projects-accordion">
          {projects.map((proj, idx) => {
            const isExpanded = expandedIndex === idx;
            return (
              <div
                key={proj.id || idx}
                className={`accordion-item ${isExpanded ? "active" : ""}`}
              >
                {/* Accordion Row Header */}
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
                  <div className="accordion-title-group">
                    <span className="accordion-index">0{idx + 1}</span>
                    <h3 className="accordion-project-name">{proj.title}</h3>
                    {proj.recognition && (
                      <span className="accordion-category-badge hidden sm:inline-flex items-center gap-1">
                        <Sparkles className="w-3 h-3 text-[var(--color-accent)]" />
                        {proj.recognition}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-3">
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

                {/* Accordion Body Details */}
                {isExpanded && (
                  <div className="accordion-body">
                    <div>
                      <p className="project-desc">{proj.description}</p>

                      {proj.features && proj.features.length > 0 && (
                        <div>
                          <h4 className="font-mono text-xs text-[var(--text-muted)] uppercase tracking-wider mb-2">
                            Key Architectural Highlights
                          </h4>
                          <ul className="project-features-list">
                            {proj.features.map((feat, fIdx) => (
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
                          {proj.stack.map((tech, tIdx) => (
                            <span key={tIdx} className="project-tech-pill">
                              {tech}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="project-action-links mt-4 pt-4 border-t border-[var(--border-glass)]">
                        {proj.liveUrl && (
                          <a
                            href={proj.liveUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="proj-link text-[var(--color-accent)]"
                          >
                            <span>Live Demo</span>
                            <ArrowUpRight className="w-4 h-4" />
                          </a>
                        )}
                        {proj.githubUrl && (
                          <a
                            href={proj.githubUrl}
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
