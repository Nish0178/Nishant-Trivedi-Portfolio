"use client";

import React, { useState, useEffect } from "react";
import { Palette } from "lucide-react";

interface Swatch {
  id: string;
  name: string;
  color: string;
}

const SWATCHES: Swatch[] = [
  { id: "electric-blue", name: "Electric Blue", color: "#0056ff" },
  { id: "terracotta", name: "Terracotta", color: "#e07252" },
  { id: "violet-glow", name: "Violet Glow", color: "#4f3beb" },
  { id: "emerald", name: "Emerald", color: "#10b981" },
  { id: "rose", name: "Rose", color: "#f43f5e" },
];

export default function ThemeSwitcher() {
  const [isOpen, setIsOpen] = useState(false);
  const [activeAccent, setActiveAccent] = useState("electric-blue");

  useEffect(() => {
    const saved = localStorage.getItem("portfolio_theme_accent");
    if (saved) {
      setActiveAccent(saved);
      document.documentElement.setAttribute("data-theme-accent", saved);
    }
  }, []);

  const handleSelectAccent = (id: string) => {
    setActiveAccent(id);
    document.documentElement.setAttribute("data-theme-accent", id);
    localStorage.setItem("portfolio_theme_accent", id);
  };

  return (
    <div className={`theme-switcher ${isOpen ? "open" : ""}`} aria-label="Theme Accent Switcher">
      <div className="theme-palette">
        {SWATCHES.map((s) => (
          <button
            key={s.id}
            type="button"
            className={`theme-swatch ${activeAccent === s.id ? "active" : ""}`}
            style={{ "--swatch": s.color } as React.CSSProperties}
            title={s.name}
            aria-label={`Change accent to ${s.name}`}
            onClick={() => handleSelectAccent(s.id)}
          />
        ))}
      </div>

      <button
        type="button"
        className="theme-toggle-btn"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-label="Toggle accent color palette"
      >
        <Palette className="w-5 h-5" />
      </button>
    </div>
  );
}

