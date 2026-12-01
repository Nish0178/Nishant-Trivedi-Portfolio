"use client";

import React from "react";
import { GitBranch, BrainCircuit, Users, Sparkles } from "lucide-react";

interface PassionItem {
  title: string;
  tag: string;
  desc: string;
  icon: React.ReactNode;
}

const PASSIONS: PassionItem[] = [
  {
    title: "Open Source Collaboration",
    tag: "community.01 // oss",
    desc: "Leading campus open-source onboarding at Open Source Connect Global, reviewing pull requests, and guiding peer developers through clean Git workflows.",
    icon: <GitBranch className="passion-icon" />,
  },
  {
    title: "Algorithmic Rigor",
    tag: "logic.02 // dsa",
    desc: "Practicing data structures, dynamic programming, graphs, and tree traversals in Java to maintain sharp analytical problem-solving habits.",
    icon: <BrainCircuit className="passion-icon" />,
  },
  {
    title: "Campus Tech Leadership",
    tag: "outreach.03 // campus",
    desc: "Representing national technical festivals like Techkriti (IIT Kanpur) and IIT Guwahati to encourage hackathon participation and peer workshops.",
    icon: <Users className="passion-icon" />,
  },
  {
    title: "AI-Assisted Engineering",
    tag: "workflows.04 // ai",
    desc: "Exploring structured prompt chaining, deterministic JSON workflows, and multimodal media pipelines across Gemini and Claude tooling.",
    icon: <Sparkles className="passion-icon" />,
  },
];

export default function PassionsReference() {
  return (
    <section className="passions-section" id="interests" aria-labelledby="passions-heading">
      <div className="parallax-watermark" aria-hidden="true">
        PASSIONS
      </div>

      <div className="section-container">
        <div className="section-header">
          <span className="section-tagline">{"// BEYOND THE CODE"}</span>
          <h2 id="passions-heading" className="section-title">
            What Drives My Work
          </h2>
        </div>

        <div className="passions-grid">
          {PASSIONS.map((item, idx) => (
            <div key={idx} className="passion-card">
              <div className="passion-header">
                {item.icon}
                <div>
                  <span className="font-mono text-[10px] text-[var(--color-accent)] block uppercase tracking-wider">
                    {item.tag}
                  </span>
                  <h3 className="passion-title">{item.title}</h3>
                </div>
              </div>
              <p className="passion-desc">{item.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
