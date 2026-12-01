"use client";

import React from "react";
import Link from "next/link";

export default function FooterReference() {
  return (
    <footer className="footer">
      <div className="footer-container">
        <div className="flex flex-col gap-1">
          <div className="footer-brand">
            <span>Nishant Trivedi</span>
            <span className="text-[var(--color-accent)]">.</span>
          </div>
          <p className="footer-copy">
            Full-Stack Developer &amp; Android Developer · Lucknow, India
          </p>
        </div>

        <div className="flex items-center gap-6 text-xs font-mono text-[var(--text-muted)]">
          <a href="#hero" className="hover:text-[var(--color-accent)] transition-colors">
            Top ↑
          </a>
          <a
            href="https://github.com/Nish0178"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-[var(--color-accent)] transition-colors"
          >
            GitHub
          </a>
          <a
            href="https://www.linkedin.com/in/nishant-trivedi-363ba3249"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-[var(--color-accent)] transition-colors"
          >
            LinkedIn
          </a>
          <a
            href="https://leetcode.com/u/Nishant_trivedi01111/"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-[var(--color-accent)] transition-colors"
          >
            LeetCode
          </a>
          <Link href="/admin" className="text-[var(--color-accent)] hover:underline">
            Studio CMS ↗
          </Link>
        </div>

        <p className="footer-copy">
          &copy; {new Date().getFullYear()} Nishant Trivedi. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
