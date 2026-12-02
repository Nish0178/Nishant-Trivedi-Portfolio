"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { ArrowUpRight, Menu, X, FileText } from "lucide-react";
import { EASING } from "../../lib/motion";

interface NavItem {
  id: string;
  label: string;
  href: string;
}

const NAV_ITEMS: NavItem[] = [
  { id: "hero", label: "Home", href: "#hero" },
  { id: "about", label: "About", href: "#about" },
  { id: "skills", label: "Skills", href: "#skills" },
  { id: "work", label: "Work", href: "#work" },
  { id: "experience", label: "Experience", href: "#experience" },
  { id: "activity", label: "Activity", href: "#activity" },
  { id: "achievements", label: "Achievements", href: "#achievements" },
  { id: "contact", label: "Contact", href: "#contact" },
];

export default function Navbar({
  resumeUrl,
  resumeVisible = true,
}: {
  resumeUrl?: string;
  resumeVisible?: boolean;
}) {
  const [activeSection, setActiveSection] = useState("hero");
  const [isScrolled, setIsScrolled] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      const totalScroll = document.documentElement.scrollHeight - window.innerHeight;
      const currentScroll = window.scrollY;
      setScrollProgress(totalScroll > 0 ? (currentScroll / totalScroll) * 100 : 0);
      setIsScrolled(currentScroll > 40);

      const sections = NAV_ITEMS.map((item) => document.querySelector(item.href) as HTMLElement).filter(Boolean);
      const scrollPosition = window.scrollY + 250;

      for (let i = sections.length - 1; i >= 0; i--) {
        const section = sections[i];
        if (section && section.offsetTop <= scrollPosition) {
          setActiveSection(section.id);
          break;
        }
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const closeMobile = () => {
    setIsMobileOpen(false);
    document.body.style.overflow = "";
  };

  const toggleMobile = () => {
    setIsMobileOpen((prev) => {
      const next = !prev;
      document.body.style.overflow = next ? "hidden" : "";
      return next;
    });
  };

  const prefersReduced = useReducedMotion();
  const effectiveResumeUrl = resumeVisible && resumeUrl ? resumeUrl : undefined;

  return (
    <>
      <div className="scroll-progress-bar" style={{ width: `${scrollProgress}%` }} />

      <header className={`header ${isScrolled ? "scrolled" : ""}`}>
        <div className="nav-container">
          <a href="#hero" className="nav-logo" aria-label="Nishant Trivedi Homepage">
            <span>Nishant</span>
            <span className="logo-accent">.</span>
          </a>

          <nav className="nav-pills" aria-label="Primary Navigation">
            {NAV_ITEMS.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <a
                  key={item.id}
                  href={item.href}
                  className={`nav-pill ${isActive ? "active" : ""}`}
                >
                  {isActive && (
                    <motion.span
                      layoutId={prefersReduced ? undefined : "navActivePill"}
                      className="nav-active-pill"
                      transition={{
                        type: "spring",
                        stiffness: 380,
                        damping: 32,
                      }}
                    />
                  )}
                  <span className="relative z-10">{item.label}</span>
                </a>
              );
            })}
          </nav>

          <div className="flex items-center gap-3">
            {effectiveResumeUrl && (
              <a
                href={effectiveResumeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="nav-resume-btn hidden sm:inline-flex"
                aria-label="View Resume"
              >
                <FileText className="w-3.5 h-3.5" />
                <span>Resume</span>
                <ArrowUpRight className="w-3 h-3 text-[var(--color-accent)]" />
              </a>
            )}

            <Link href="/admin" className="nav-admin-link hidden sm:inline-flex" title="Open Studio CMS">
              Studio ↗
            </Link>

            <button
              type="button"
              className="mobile-toggle"
              aria-label="Toggle navigation menu"
              aria-expanded={isMobileOpen}
              onClick={toggleMobile}
            >
              {isMobileOpen ? (
                <X className="w-5 h-5 text-white" />
              ) : (
                <>
                  <span />
                  <span />
                  <span />
                </>
              )}
            </button>
          </div>
        </div>
      </header>

      <div className={`mobile-drawer ${isMobileOpen ? "open" : ""}`} aria-hidden={!isMobileOpen}>
        <nav className="mobile-nav" aria-label="Mobile Navigation">
          {NAV_ITEMS.map((item, index) => (
            <a
              key={item.id}
              href={item.href}
              className={`mobile-link ${activeSection === item.id ? "active" : ""}`}
              onClick={closeMobile}
            >
              <span className="font-mono text-sm text-[var(--color-accent)] mr-3">{`0${index + 1} //`}</span>
              {item.label}
            </a>
          ))}
          <div className="pt-6 border-t border-[var(--border-glass)] flex flex-col gap-3">
            {effectiveResumeUrl && (
              <a
                href={effectiveResumeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary justify-center"
                onClick={closeMobile}
              >
                <FileText className="w-4 h-4" />
                <span>View Resume</span>
                <ArrowUpRight className="w-4 h-4" />
              </a>
            )}
            <Link href="/admin" className="btn-secondary justify-center" onClick={closeMobile}>
              Portfolio Studio ↗
            </Link>
          </div>
        </nav>
      </div>
    </>
  );
}
