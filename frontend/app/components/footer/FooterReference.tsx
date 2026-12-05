"use client";

import React from "react";
import Link from "next/link";
import { PERSONAL_INFO } from "@/lib/portfolio-data";
import { RevealOnScroll } from "../motion/MotionPrimitives";

interface SocialItem {
  id?: number;
  platform: string;
  url: string;
}

interface FooterProps {
  name?: string;
  location?: string;
  socials?: SocialItem[];
  resumeHref?: string;
  resumeVisible?: boolean;
}

export default function FooterReference({
  name = "Nishant Trivedi",
  location = "Lucknow, India",
  socials,
  resumeHref = "/resume",
  resumeVisible = true,
}: FooterProps) {
  const displaySocials: SocialItem[] =
    Array.isArray(socials) && socials.length > 0
      ? socials
      : [
          { platform: "GitHub", url: PERSONAL_INFO.socials.github },
          { platform: "LinkedIn", url: PERSONAL_INFO.socials.linkedin },
          { platform: "LeetCode", url: PERSONAL_INFO.socials.leetcode },
        ];

  return (
    <footer className="footer">
      <RevealOnScroll className="footer-container" y={14}>
        <div className="flex flex-col gap-1">
          <div className="footer-brand">
            <span>{name}</span>
            <span className="text-[var(--color-accent)]">.</span>
          </div>
          <p className="footer-copy">
            Full-Stack Developer &amp; Android Developer · {location}
          </p>
        </div>

        <div className="footer-links flex items-center flex-wrap gap-5 text-xs font-mono text-[var(--text-muted)]">
          <a href="#hero" className="hover:text-[var(--color-accent)] transition-colors">
            Top ↑
          </a>
          {displaySocials.map((soc, idx) => (
            <a
              key={`${soc.id || soc.platform}-${idx}`}
              href={soc.url}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[var(--color-accent)] transition-colors"
            >
              {soc.platform}
            </a>
          ))}
          {resumeVisible && resumeHref && (
            <Link href={resumeHref} className="hover:text-[var(--color-accent)] transition-colors">
              Resume ↗
            </Link>
          )}
          <Link href="/admin" className="text-[var(--color-accent)] hover:underline">
            Studio CMS ↗
          </Link>
        </div>

        <p className="footer-copy">
          &copy; {new Date().getFullYear()} {name}. All rights reserved.
        </p>
      </RevealOnScroll>
    </footer>
  );
}
