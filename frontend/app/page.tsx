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

  const rawResume = content.resume?.fileUrl || content.profile?.resumeUrl || "/resume";
  const resumeHref =
    !rawResume || /drive\.google\.com|Nishant_Trivedi_Resume\.pdf$/i.test(rawResume)
      ? "/resume"
      : rawResume;
  const resumeVisible = content.resume?.visible !== false;

  // Map verified CMS about stats safely, filtering out any stale unverified strings
  const rawAboutStats = content.about?.stats;
  const verifiedAboutStats = Array.isArray(rawAboutStats) && rawAboutStats.length > 0
    ? rawAboutStats
        .filter((s) => !/12\+|2\+\s*years/i.test(`${s.number} ${s.label}`))
        .map((s) => ({ number: s.number, label: s.label }))
    : undefined;

  return (
    <div className="relative min-h-screen text-[var(--text-primary)]">
      <ReferenceBackground />
      <ThemeSwitcher />

      <Navbar resumeUrl={resumeHref} resumeVisible={resumeVisible} />

      <main id="main-content">
        <HeroReference
          name={content.profile?.name || "Nishant Trivedi"}
          bio={content.profile?.bio || content.hero?.bio}
          resumeHref={resumeHref}
          resumeVisible={resumeVisible}
          availabilityStatus={content.settings?.availabilityStatus}
        />

        <AboutReference
          bioParagraph1={content.about?.bioParagraph1}
          bioParagraph2={content.about?.bioParagraph2}
          education={content.education}
          verifiedStats={verifiedAboutStats}
        />

        <SkillsReference cmsSkills={content.skills} />

        <ProjectsReference cmsProjects={content.projects} />

        <ExperienceReference cmsExperiences={content.experiences} />

        <DeveloperActivity />

        <AchievementsReference
          cmsAchievements={content.achievements}
          cmsCertificates={content.certificates}
        />

        <PassionsReference />

        <ContactReference
          email={content.settings?.email || content.profile?.email}
          location={content.settings?.location || content.profile?.location}
          socials={content.socials}
        />
      </main>

      <FooterReference
        name={content.profile?.name || "Nishant Trivedi"}
        location={content.settings?.location || content.profile?.location || "Lucknow, India"}
        socials={content.socials}
        resumeHref={resumeHref}
        resumeVisible={resumeVisible}
      />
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
