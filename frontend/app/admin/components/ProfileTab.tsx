"use client";

import React, { useState } from "react";
import CoreProfileTab from "./CoreProfileTab";
import AboutTab from "./AboutTab";
import HeroTab from "./HeroTab";
import ResumeTab from "./ResumeTab";
import EducationTab from "./EducationTab";
import SocialsTab from "./SocialsTab";

const PROFILE_SUBSECTIONS = [
  { id: "core", label: "Core Profile" },
  { id: "about", label: "About & Bio" },
  { id: "hero", label: "Hero Headline" },
  { id: "resume", label: "Resume CV" },
  { id: "education", label: "Education" },
  { id: "socials", label: "Social Links" },
];

export default function ProfileTab() {
  const [subSection, setSubSection] = useState("core");

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-1.5 p-1.5 rounded-full bg-[var(--bg-card)] border border-[var(--border-glass)] w-fit backdrop-blur-md">
        {PROFILE_SUBSECTIONS.map((item) => {
          const isActive = subSection === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setSubSection(item.id)}
              className={`px-4 py-1.5 rounded-full text-xs font-mono transition-all cursor-pointer ${
                isActive
                  ? "bg-[var(--color-accent)] text-white font-semibold shadow-sm"
                  : "text-[var(--text-secondary)] hover:text-white hover:bg-white/5"
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      <div>
        {subSection === "core" && <CoreProfileTab />}
        {subSection === "about" && <AboutTab />}
        {subSection === "hero" && <HeroTab />}
        {subSection === "resume" && <ResumeTab />}
        {subSection === "education" && <EducationTab />}
        {subSection === "socials" && <SocialsTab />}
      </div>
    </div>
  );
}
