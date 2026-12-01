"use client";

import React, { useEffect, useState } from "react";

export default function ReferenceBackground() {
  const [scrollY, setScrollY] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      setScrollY(window.scrollY);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <div className="ambient-bg" aria-hidden="true">
      {/* Drafting dot grid */}
      <div className="pinterest-dot-grid" />

      {/* Atmospheric organic ambient blobs */}
      <div className="ambient-blob blob-accent-1" />
      <div className="ambient-blob blob-accent-2" />
      <div className="ambient-blob blob-accent-3" />

      {/* Noise overlay */}
      <div className="noise-overlay" />

      {/* Floating Geometric Elements with subtle parallax */}
      <div className="scroll-geo-layer">
        {/* Orbital Ring Top Left */}
        <svg
          className="geo-shape"
          style={{
            top: "14vh",
            left: "6%",
            transform: `translateY(${scrollY * 0.08}px)`,
          }}
          width="110"
          height="110"
          viewBox="0 0 120 120"
        >
          <circle
            cx="60"
            cy="60"
            r="50"
            fill="none"
            stroke="currentColor"
            strokeWidth="1"
            strokeDasharray="8,6"
          />
        </svg>

        {/* Plus Cross Top Right */}
        <svg
          className="geo-shape"
          style={{
            top: "32vh",
            right: "10%",
            transform: `translateY(${scrollY * -0.06}px)`,
          }}
          width="36"
          height="36"
          viewBox="0 0 40 40"
        >
          <line x1="20" y1="5" x2="20" y2="35" stroke="currentColor" strokeWidth="1" />
          <line x1="5" y1="20" x2="35" y2="20" stroke="currentColor" strokeWidth="1" />
        </svg>

        {/* Diamond Mid Left */}
        <svg
          className="geo-shape"
          style={{
            top: "70vh",
            left: "12%",
            transform: `translateY(${scrollY * 0.1}px)`,
          }}
          width="36"
          height="36"
          viewBox="0 0 40 40"
        >
          <rect
            x="10"
            y="10"
            width="20"
            height="20"
            transform="rotate(45 20 20)"
            fill="none"
            stroke="currentColor"
            strokeWidth="1"
          />
        </svg>

        {/* Code Bracket Right */}
        <svg
          className="geo-shape"
          style={{
            top: "140vh",
            right: "8%",
            transform: `translateY(${scrollY * -0.08}px)`,
          }}
          width="30"
          height="60"
          viewBox="0 0 30 60"
        >
          <path
            d="M 22 5 L 8 30 L 22 55"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.2"
            strokeLinecap="round"
          />
        </svg>

        {/* Triangle Left */}
        <svg
          className="geo-shape"
          style={{
            top: "220vh",
            left: "8%",
            transform: `translateY(${scrollY * 0.07}px)`,
          }}
          width="45"
          height="45"
          viewBox="0 0 50 50"
        >
          <polygon
            points="25,5 45,42 5,42"
            fill="none"
            stroke="currentColor"
            strokeWidth="1"
          />
        </svg>

        {/* Arc Segment Right */}
        <svg
          className="geo-shape"
          style={{
            top: "300vh",
            right: "12%",
            transform: `translateY(${scrollY * -0.05}px)`,
          }}
          width="70"
          height="70"
          viewBox="0 0 80 80"
        >
          <path
            d="M 15 65 A 40 40 0 0 1 65 15"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.2"
            strokeLinecap="round"
          />
        </svg>
      </div>
    </div>
  );
}

