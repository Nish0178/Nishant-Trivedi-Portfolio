"use client";

import React, { useMemo } from "react";
import {
  Code,
  Globe,
  Server,
  Database,
  Cloud,
  Sparkles,
  Layers,
} from "lucide-react";
import { TECHNICAL_STACK } from "@/lib/portfolio-data";
import { RevealOnScroll, StaggerGroup, StaggerItem } from "../motion/MotionPrimitives";

export interface CmsSkillRecord {
  id?: number;
  category: string;
  name: string;
  roleDesc?: string;
  sortOrder?: number;
  visible?: boolean;
}

interface SkillCategoryView {
  key: string;
  title: string;
  icon: React.ReactNode;
  items: { name: string; desc?: string }[];
}

const CATEGORY_META: Record<string, { title: string; icon: React.ReactNode; order: number }> = {
  languages: { title: "Programming Languages", icon: <Code className="skills-card-icon" />, order: 1 },
  frontend: { title: "Web & Mobile Frontend", icon: <Globe className="skills-card-icon" />, order: 2 },
  backend: { title: "Backend & APIs", icon: <Server className="skills-card-icon" />, order: 3 },
  databases: { title: "Databases & ORM", icon: <Database className="skills-card-icon" />, order: 4 },
  toolsAndCloud: { title: "Cloud & Developer Tools", icon: <Cloud className="skills-card-icon" />, order: 5 },
  aiEcosystem: { title: "AI & Workflow Tooling", icon: <Sparkles className="skills-card-icon" />, order: 6 },
  csFundamentals: { title: "CS Fundamentals", icon: <Layers className="skills-card-icon" />, order: 7 },
};

function getCategoryMeta(rawCat: string): { key: string; title: string; icon: React.ReactNode; order: number } {
  const norm = rawCat.trim();
  if (CATEGORY_META[norm]) {
    return { key: norm, ...CATEGORY_META[norm] };
  }
  const lower = norm.toLowerCase();
  if (lower.includes("lang")) return { key: norm, title: norm, icon: <Code className="skills-card-icon" />, order: 1 };
  if (lower.includes("front") || lower.includes("web") || lower.includes("mobile"))
    return { key: norm, title: norm, icon: <Globe className="skills-card-icon" />, order: 2 };
  if (lower.includes("back") || lower.includes("api"))
    return { key: norm, title: norm, icon: <Server className="skills-card-icon" />, order: 3 };
  if (lower.includes("data") || lower.includes("db"))
    return { key: norm, title: norm, icon: <Database className="skills-card-icon" />, order: 4 };
  if (lower.includes("cloud") || lower.includes("tool"))
    return { key: norm, title: norm, icon: <Cloud className="skills-card-icon" />, order: 5 };
  if (lower.includes("ai"))
    return { key: norm, title: norm, icon: <Sparkles className="skills-card-icon" />, order: 6 };
  return { key: norm, title: norm, icon: <Layers className="skills-card-icon" />, order: 9 };
}

export default function SkillsReference({ cmsSkills }: { cmsSkills?: CmsSkillRecord[] }) {
  const categories: SkillCategoryView[] = useMemo(() => {
    const visibleCms = (cmsSkills || []).filter((s) => s.visible !== false && s.name?.trim());
    if (visibleCms.length > 0) {
      const grouped = new Map<string, SkillCategoryView & { order: number }>();
      for (const s of visibleCms) {
        const meta = getCategoryMeta(s.category || "Core");
        if (!grouped.has(meta.key)) {
          grouped.set(meta.key, {
            key: meta.key,
            title: meta.title,
            icon: meta.icon,
            order: meta.order,
            items: [],
          });
        }
        grouped.get(meta.key)!.items.push({ name: s.name, desc: s.roleDesc });
      }
      return Array.from(grouped.values()).sort((a, b) => a.order - b.order);
    }

    // Fallback strictly to verified portfolio-data.ts TECHNICAL_STACK
    return Object.entries(TECHNICAL_STACK).map(([key, list]) => {
      const meta = getCategoryMeta(key);
      return {
        key,
        title: meta.title,
        icon: meta.icon,
        items: list.map((item) => ({ name: item.name, desc: item.role })),
      };
    });
  }, [cmsSkills]);

  return (
    <section className="skills-section" id="skills" aria-labelledby="skills-heading">
      <div className="parallax-watermark" aria-hidden="true">
        SKILLS
      </div>

      <div className="section-container">
        <RevealOnScroll className="section-header">
          <span className="section-tagline">{"// EXPERTISE"}</span>
          <h2 id="skills-heading" className="section-title">
            Skills &amp; Technologies
          </h2>
        </RevealOnScroll>

        <StaggerGroup className="skills-grid">
          {categories.map((cat, idx) => {
            const isOddLast = categories.length % 2 === 1 && idx === categories.length - 1;
            return (
              <StaggerItem
                key={cat.key}
                className={`skills-card ${isOddLast ? "md:col-span-2" : ""}`}
              >
                <div className="skills-card-header">
                  <div className="skills-card-icon-wrap">{cat.icon}</div>
                  <h3 className="skills-card-title">{cat.title}</h3>
                </div>
                <div className="skills-tags-wrap">
                  {cat.items.map((item, tIdx) => (
                    <span key={tIdx} className="skill-tag" title={item.desc || item.name}>
                      {item.name}
                    </span>
                  ))}
                </div>
              </StaggerItem>
            );
          })}
        </StaggerGroup>
      </div>
    </section>
  );
}
