"use client";

import React from "react";
import {
  Code,
  Globe,
  Server,
  Smartphone,
  Database,
  Cloud,
  Wrench,
  Sparkles,
} from "lucide-react";

interface SkillCategory {
  title: string;
  icon: React.ReactNode;
  tags: string[];
}

const CATEGORIES: SkillCategory[] = [
  {
    title: "Programming Languages",
    icon: <Code className="skills-card-icon" />,
    tags: ["Java", "JavaScript (ES6+)", "TypeScript", "C", "C++", "Python", "SQL"],
  },
  {
    title: "Web Development",
    icon: <Globe className="skills-card-icon" />,
    tags: ["React 19", "Next.js 15", "HTML5", "CSS3", "Tailwind CSS", "Chart.js"],
  },
  {
    title: "Backend & Systems",
    icon: <Server className="skills-card-icon" />,
    tags: ["Node.js", "Express.js", "Spring Boot", "REST APIs", "JWT Auth"],
  },
  {
    title: "Android & Mobile",
    icon: <Smartphone className="skills-card-icon" />,
    tags: ["Kotlin", "Android Studio", "React Native", "Lifecycle Architecture"],
  },
  {
    title: "Databases & Storage",
    icon: <Database className="skills-card-icon" />,
    tags: ["PostgreSQL", "MongoDB", "MySQL", "SQLite", "Prisma ORM"],
  },
  {
    title: "Cloud & Deployment",
    icon: <Cloud className="skills-card-icon" />,
    tags: ["Google Cloud Platform (GCP)", "Render Cloud", "Firebase", "Vercel"],
  },
  {
    title: "Tools & Version Control",
    icon: <Wrench className="skills-card-icon" />,
    tags: ["Git", "GitHub", "Postman", "VS Code", "Android Studio"],
  },
  {
    title: "AI & Developer Tools",
    icon: <Sparkles className="skills-card-icon" />,
    tags: ["Gemini 2.5 Flash", "Claude AI", "Prompt Engineering", "Cursor", "n8n"],
  },
];

export default function SkillsReference() {
  return (
    <section className="skills-section" id="skills" aria-labelledby="skills-heading">
      <div className="parallax-watermark" aria-hidden="true">
        SKILLS
      </div>

      <div className="section-container">
        <div className="section-header">
          <span className="section-tagline">{"// EXPERTISE"}</span>
          <h2 id="skills-heading" className="section-title">
            Skills &amp; Technologies
          </h2>
        </div>

        <div className="skills-grid">
          {CATEGORIES.map((cat, i) => (
            <div key={i} className="skills-card">
              <div className="skills-card-header">
                {cat.icon}
                <h3 className="skills-card-title">{cat.title}</h3>
              </div>
              <div className="skills-tags-wrap">
                {cat.tags.map((tag, tIdx) => (
                  <span key={tIdx} className="skill-tag">
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
