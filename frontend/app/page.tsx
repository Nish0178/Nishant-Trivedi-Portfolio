"use client";

import React from "react";
import { CmsContentProvider, useCmsContent } from "@/app/context/CmsContentContext";
import ReferenceBackground from "@/app/components/background/ReferenceBackground";
import ThemeSwitcher from "@/app/components/navigation/ThemeSwitcher";
import Navbar from "@/app/components/navigation/Navbar";
import HeroReference from "@/app/components/hero/HeroReference";
import AboutReference from "@/app/components/about/AboutReference";
import SkillsReference from "@/app/components/skills/SkillsReference";
import ProjectsReference from "@/app/components/work/ProjectsReference";
import ExperienceReference from "@/app/components/experience/ExperienceReference";
import DeveloperActivity from "@/app/components/activity/DeveloperActivity";
import AchievementsReference from "@/app/components/achievements/AchievementsReference";
import PassionsReference from "@/app/components/passions/PassionsReference";
import ContactReference from "@/app/components/contact/ContactReference";
import FooterReference from "@/app/components/footer/FooterReference";

function PortfolioContent() {
  const { content } = useCmsContent();

  return (
    <div className="relative min-h-screen text-[var(--text-primary)]">
      {/* Ambient background with drafting dot grid & geometric shapes */}
      <ReferenceBackground />

      {/* Floating accent theme switcher */}
      <ThemeSwitcher />

      {/* Sleek pill navigation bar */}
      <Navbar resumeUrl={content.profile?.resumeUrl} />

      <main id="main-content">
        {/* 01. Hero section */}
        <HeroReference
          name={content.profile?.name || "Nishant Trivedi"}
          subRole={content.profile?.headline || "Full-Stack Developer • Android Developer"}
          bio={content.profile?.bio}
          resumeHref={content.profile?.resumeUrl || content.resume?.fileUrl}
        />

        {/* 02. About section */}
        <AboutReference />

        {/* 03. Skills & Technologies */}
        <SkillsReference />

        {/* 04. Featured Projects */}
        <ProjectsReference />

        {/* 05. Experience timeline */}
        <ExperienceReference />

        {/* 06. Developer Activity & Coding Rigor */}
        <DeveloperActivity />

        {/* 07. Key Achievements & Certifications */}
        <AchievementsReference />

        {/* 08. Beyond The Code (Authentic Interests) */}
        <PassionsReference />

        {/* 09. Contact section */}
        <ContactReference />
      </main>

      {/* 10. Minimalist Footer */}
      <FooterReference />
    </div>
  );
}

export default function HomePage() {
  return (
    <CmsContentProvider>
      <PortfolioContent />
    </CmsContentProvider>
  );
}
