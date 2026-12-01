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
    title: "Open Source Mentorship",
    tag: "community.01 // git",
    desc: "Guiding fellow developers through Git workflows, open-source pull requests, and collaborative code reviews. Fostering a welcoming culture for new contributors.",
    icon: <GitBranch className="passion-icon" />,
  },
  {
    title: "Algorithmic Rigor",
    tag: "logic.02 // dsa",
    desc: "Analyzing algorithmic paradigms, tree traversals, dynamic programming, and space-time optimization in Java. Cultivating deep, structured mental discipline.",
    icon: <BrainCircuit className="passion-icon" />,
  },
  {
    title: "Campus Leadership",
    tag: "outreach.03 // campus",
    desc: "Representing national technical festivals (Techkriti IIT Kanpur and IIT Guwahati), coordinating hackathons, and connecting student talent with technical opportunities.",
    icon: <Users className="passion-icon" />,
  },
  {
    title: "Multimodal AI Systems",
    tag: "engineering.04 // ai",
    desc: "Experimenting with synthetic co-founders, deterministic schema parsing, and generative video tools. Exploring how modern models augment software craftsmanship.",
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
          <span className="section-tagline">{"// AUTHENTIC INTERESTS"}</span>
          <h2 id="passions-heading" className="section-title">
            Beyond The Code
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
