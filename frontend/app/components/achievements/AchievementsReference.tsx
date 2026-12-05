"use client";

import React, { useMemo, useState, useEffect, useCallback, useRef } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ACHIEVEMENTS, CERTIFICATIONS, AchievementData } from "@/lib/portfolio-data";
import { CertificateContent } from "@/lib/api/content";
import {
  Trophy,
  Award,
  CheckCircle2,
  Eye,
  X,
  ExternalLink,
  Download,
  Maximize2,
  ShieldCheck,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { RevealOnScroll, StaggerGroup, StaggerItem } from "../motion/MotionPrimitives";
import { EASING } from "../../lib/motion";

interface CmsAchievementInput {
  id?: number;
  title: string;
  badge: string;
  issuerOrVenue?: string;
  year?: string;
  description?: string;
}

interface AchievementsReferenceProps {
  cmsAchievements?: CmsAchievementInput[];
  cmsCertificates?: CertificateContent[];
}

export default function AchievementsReference({
  cmsAchievements,
  cmsCertificates,
}: AchievementsReferenceProps) {
  const [selectedCert, setSelectedCert] = useState<CertificateContent | null>(null);
  const [cardsPerView, setCardsPerView] = useState<number>(3);
  const [activePage, setActivePage] = useState<number>(0);
  const [isHovered, setIsHovered] = useState<boolean>(false);
  const [isFocusWithin, setIsFocusWithin] = useState<boolean>(false);
  const [timerResetKey, setTimerResetKey] = useState<number>(0);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const prefersReduced = useReducedMotion();

  const achievements: AchievementData[] = useMemo(() => {
    if (Array.isArray(cmsAchievements) && cmsAchievements.length > 0) {
      return cmsAchievements.map((a, idx) => ({
        id: String(a.id ?? idx),
        title: a.title,
        badge: a.badge,
        issuerOrVenue: a.issuerOrVenue || "",
        year: a.year || "",
        description: a.description || "",
      }));
    }
    return ACHIEVEMENTS;
  }, [cmsAchievements]);

  const certificates: CertificateContent[] = useMemo(() => {
    if (Array.isArray(cmsCertificates) && cmsCertificates.length > 0) {
      return cmsCertificates.filter((c) => c.visible !== false);
    }
    if (Array.isArray(cmsCertificates)) {
      return [];
    }
    return CERTIFICATIONS.map((c, idx) => ({
      id: idx + 1,
      title: c.name,
      issuer: c.issuer,
      domain: c.domain,
      status: c.status,
      sortOrder: idx + 1,
      visible: true,
    }));
  }, [cmsCertificates]);

  // Responsive card density matching viewport breakpoints (1 mobile, 2 tablet, 3 desktop)
  useEffect(() => {
    const updateCardsPerView = () => {
      const w = window.innerWidth;
      if (w < 640) {
        setCardsPerView(1);
      } else if (w < 1024) {
        setCardsPerView(2);
      } else {
        setCardsPerView(3);
      }
    };
    updateCardsPerView();
    window.addEventListener("resize", updateCardsPerView, { passive: true });
    return () => window.removeEventListener("resize", updateCardsPerView);
  }, []);

  const effectivePerView = Math.max(1, Math.min(cardsPerView, certificates.length || 1));
  const pageCount = Math.max(1, Math.ceil(certificates.length / effectivePerView));
  const clampedPage = Math.min(activePage, pageCount - 1);
  const startIndex = Math.min(
    clampedPage * effectivePerView,
    Math.max(0, certificates.length - effectivePerView)
  );

  // Keep active page in bounds if CMS updates certificate count or viewport resizes
  useEffect(() => {
    if (activePage !== clampedPage) {
      setActivePage(clampedPage);
    }
  }, [activePage, clampedPage]);

  const isAutoSlidePaused =
    isHovered || isFocusWithin || Boolean(selectedCert) || Boolean(prefersReduced) || pageCount <= 1;

  useEffect(() => {
    if (isAutoSlidePaused) return;
    const intervalId = window.setInterval(() => {
      setActivePage((prev) => (prev + 1) % pageCount);
    }, 4500);
    return () => window.clearInterval(intervalId);
  }, [isAutoSlidePaused, pageCount, timerResetKey]);

  const goToPage = useCallback(
    (index: number) => {
      const normalized = ((index % pageCount) + pageCount) % pageCount;
      setActivePage(normalized);
      setTimerResetKey((k) => k + 1);
    },
    [pageCount]
  );

  const handleTouchStart = useCallback((e: React.TouchEvent<HTMLDivElement>) => {
    const touch = e.touches[0];
    if (!touch) return;
    touchStartRef.current = { x: touch.clientX, y: touch.clientY };
  }, []);

  const handleTouchEnd = useCallback(
    (e: React.TouchEvent<HTMLDivElement>) => {
      const start = touchStartRef.current;
      touchStartRef.current = null;
      if (!start || pageCount <= 1) return;
      const touch = e.changedTouches[0];
      if (!touch) return;

      const dx = touch.clientX - start.x;
      const dy = touch.clientY - start.y;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.15) {
        if (dx < 0) {
          goToPage(clampedPage + 1);
        } else {
          goToPage(clampedPage - 1);
        }
      }
    },
    [clampedPage, goToPage, pageCount]
  );

  const handleCarouselKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLDivElement>) => {
      if (selectedCert || pageCount <= 1) return;
      if (e.key === "ArrowRight") {
        e.preventDefault();
        goToPage(clampedPage + 1);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        goToPage(clampedPage - 1);
      }
    },
    [clampedPage, goToPage, pageCount, selectedCert]
  );

  const closeModal = useCallback(() => {
    setSelectedCert(null);
  }, []);

  // Lock body scroll and close on Escape while certificate modal is open
  useEffect(() => {
    if (!selectedCert) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        closeModal();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [selectedCert, closeModal]);

  return (
    <section className="achievements-section" id="achievements" aria-labelledby="achievements-heading">
      <div className="parallax-watermark" aria-hidden="true">
        HONORS
      </div>

      <div className="section-container">
        <RevealOnScroll className="section-header">
          <span className="section-tagline">{"// MILESTONES & CREDENTIALS"}</span>
          <h2 id="achievements-heading" className="section-title">
            Key Achievements
          </h2>
        </RevealOnScroll>

        {/* Milestone Cards Grid */}
        <StaggerGroup className="achievements-grid">
          {achievements.map((item, idx) => (
            <StaggerItem key={`${item.id || "ach"}-${idx}`} className="achievement-card">
              <div className="flex items-center justify-between mb-4">
                <div className="w-10 h-10 rounded-xl bg-[var(--color-accent-subtle)] border border-[var(--border-glass-glow)] flex items-center justify-center">
                  <Trophy className="achievement-icon !mb-0 !w-5 !h-5" />
                </div>
                {item.year && (
                  <span className="font-mono text-xs text-[var(--color-accent)] font-semibold">
                    {item.year}
                  </span>
                )}
              </div>
              <h3 className="achievement-title">{item.title}</h3>
              <div className="achievement-role">
                {item.badge}
                {item.issuerOrVenue ? ` · ${item.issuerOrVenue}` : ""}
              </div>
              <p className="achievement-desc">{item.description}</p>
            </StaggerItem>
          ))}
        </StaggerGroup>

        {/* Interactive Verified Credentials & Certifications */}
        <RevealOnScroll delay={0.12} className="mt-14 pt-12 border-t border-[var(--border-glass)]">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <span className="section-tagline">{"// VERIFIED CREDENTIALS"}</span>
              <h3 className="font-heading text-2xl sm:text-3xl font-extrabold text-[var(--text-primary)] flex items-center gap-2.5 tracking-tight">
                <Award className="w-6 h-6 text-[var(--color-accent)]" />
                <span>Certificates &amp; Technical Credentials</span>
              </h3>
            </div>
            <span className="font-mono text-xs text-[var(--text-muted)]">
              Click any credential card to inspect details &amp; certificate view
            </span>
          </div>

          {certificates.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[var(--border-glass)] bg-[var(--bg-card)] px-6 py-12 text-center">
              <p className="font-mono text-xs text-[var(--text-muted)]">
                No verified credentials published yet.
              </p>
            </div>
          ) : (
            <div
              className={`cert-carousel-shell ${certificates.length === 1 ? "cert-carousel-single" : ""}`}
              role="region"
              aria-roledescription="carousel"
              aria-label="Certificates and technical credentials"
              onMouseEnter={() => setIsHovered(true)}
              onMouseLeave={() => setIsHovered(false)}
              onFocusCapture={(e) => {
                try {
                  if ((e.target as HTMLElement)?.matches?.(":focus-visible")) {
                    setIsFocusWithin(true);
                  }
                } catch {}
              }}
              onBlurCapture={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
                  setIsFocusWithin(false);
                }
              }}
              onTouchStart={handleTouchStart}
              onTouchEnd={handleTouchEnd}
              onKeyDown={handleCarouselKeyDown}
              data-paused={isAutoSlidePaused ? "true" : "false"}
              data-active-page={clampedPage}
              data-page-count={pageCount}
              data-cert-count={certificates.length}
            >
              <div
                className="cert-carousel-viewport"
                style={
                  {
                    "--certs-per-view": effectivePerView,
                    "--cert-gap": "1.25rem",
                  } as React.CSSProperties
                }
              >
                <motion.div
                  className="cert-carousel-track"
                  initial={false}
                  animate={{
                    x: `calc(-${startIndex} * ((100% + var(--cert-gap)) / ${effectivePerView}))`,
                  }}
                  transition={
                    prefersReduced
                      ? { duration: 0 }
                      : { duration: 0.72, ease: [0.22, 1, 0.36, 1] }
                  }
                >
                  {certificates.map((cert, cIdx) => {
                    const hasImage = Boolean(cert.imageUrl && cert.imageUrl.trim());
                    return (
                      <div key={`${cert.id || "cert"}-${cIdx}`} className="cert-carousel-item">
                        <button
                          type="button"
                          onClick={() => setSelectedCert(cert)}
                          className="cert-card group cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-accent)]"
                          aria-label={`Inspect certificate: ${cert.title} issued by ${cert.issuer}`}
                        >
                          <div className="cert-thumb-box">
                            {hasImage ? (
                              <img
                                src={cert.imageUrl}
                                alt={`${cert.title} certificate`}
                                loading="lazy"
                              />
                            ) : (
                              <div className="w-full h-full flex flex-col items-center justify-center p-4 relative">
                                <div
                                  className="w-16 h-16 rounded-2xl border border-[var(--border-glass-glow)] bg-[var(--color-accent-subtle)] flex items-center justify-center mb-2 group-hover:scale-105 transition-transform duration-300"
                                  aria-hidden="true"
                                >
                                  <ShieldCheck className="w-7 h-7 text-[var(--color-accent)]" />
                                </div>
                                <span className="font-mono text-[10px] uppercase tracking-widest text-[var(--text-muted)]">
                                  {cert.domain || "Credential Record"}
                                </span>
                              </div>
                            )}

                            <div className="absolute inset-0 bg-gradient-to-t from-[#090a10] via-transparent to-transparent opacity-80 pointer-events-none" />

                            <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-black/70 border border-white/15 backdrop-blur-md font-mono text-[10px] text-white/90 inline-flex items-center gap-1 opacity-85 group-hover:opacity-100 group-hover:border-[var(--color-accent)] transition-all">
                              <Eye className="w-3 h-3 text-[var(--color-accent)]" />
                              <span>View</span>
                            </span>
                          </div>

                          <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-3 w-full">
                            <div>
                              <div className="flex items-center justify-between gap-2 mb-1.5">
                                <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--color-accent)]">
                                  {cert.domain || "Verified Credential"}
                                </span>
                                {cert.issueDate && (
                                  <span className="font-mono text-[10px] text-[var(--text-muted)]">
                                    {cert.issueDate}
                                  </span>
                                )}
                              </div>
                              <h4 className="cert-name group-hover:text-white transition-colors">
                                {cert.title}
                              </h4>
                            </div>

                            <div className="flex items-center justify-between pt-3 border-t border-[var(--border-glass)] w-full">
                              <span className="cert-issuer truncate pr-2">{cert.issuer}</span>
                              <span className="font-mono text-[10px] text-emerald-400 inline-flex items-center gap-1 shrink-0">
                                <CheckCircle2 className="w-3 h-3" />
                                {cert.status || "Verified"}
                              </span>
                            </div>
                          </div>
                        </button>
                      </div>
                    );
                  })}
                </motion.div>
              </div>

              {pageCount > 1 && (
                <div className="cert-carousel-controls">
                  <button
                    type="button"
                    onClick={() => goToPage(clampedPage - 1)}
                    aria-label="Previous certificates slide"
                    className="cert-nav-btn"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>

                  <div
                    className="cert-pagination-dots"
                    role="tablist"
                    aria-label="Certificate slides pagination"
                  >
                    {Array.from({ length: pageCount }).map((_, idx) => {
                      const isActive = idx === clampedPage;
                      return (
                        <button
                          key={idx}
                          type="button"
                          role="tab"
                          aria-selected={isActive}
                          aria-label={`Go to certificate slide ${idx + 1} of ${pageCount}`}
                          onClick={() => goToPage(idx)}
                          className={`cert-pagination-dot ${isActive ? "is-active" : ""}`}
                        />
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    onClick={() => goToPage(clampedPage + 1)}
                    aria-label="Next certificates slide"
                    className="cert-nav-btn"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}

              <span className="sr-only" aria-live="polite">
                {`Showing certificate slide ${clampedPage + 1} of ${pageCount}`}
              </span>
            </div>
          )}
        </RevealOnScroll>
      </div>

      {/* Certificate Viewer Modal / Lightbox */}
      <AnimatePresence>
        {selectedCert && (
          <motion.div
            key="cert-lightbox"
            role="dialog"
            aria-modal="true"
            aria-labelledby="cert-modal-title"
            className="fixed inset-0 z-[120] bg-black/85 backdrop-blur-xl flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
            initial={prefersReduced ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={prefersReduced ? undefined : { opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={closeModal}
          >
            <motion.div
              className="relative w-full max-w-4xl rounded-2xl bg-[#0a0b12] border border-[var(--border-glass-glow)] shadow-[0_28px_80px_rgba(0,0,0,0.85),0_0_50px_var(--color-accent-subtle)] overflow-hidden my-auto"
              initial={prefersReduced ? false : { opacity: 0, scale: 0.95, y: 14 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={prefersReduced ? undefined : { opacity: 0, scale: 0.97, y: 8 }}
              transition={{ duration: 0.3, ease: EASING.cinematic }}
              onClick={(e) => e.stopPropagation()}
            >
              {/* Modal Header */}
              <div className="flex items-start justify-between gap-4 p-5 sm:p-6 border-b border-[var(--border-glass)] bg-white/[0.02]">
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-[var(--color-accent)]">
                    <span>{selectedCert.domain || "Certificate"}</span>
                    {selectedCert.issueDate && (
                      <>
                        <span className="text-[var(--text-muted)]">·</span>
                        <span className="text-[var(--text-muted)]">{selectedCert.issueDate}</span>
                      </>
                    )}
                    <span className="inline-flex items-center gap-1 text-emerald-400 ml-1">
                      <CheckCircle2 className="w-3 h-3" />
                      {selectedCert.status || "Verified"}
                    </span>
                  </div>
                  <h3
                    id="cert-modal-title"
                    className="font-heading text-xl sm:text-2xl font-bold text-white leading-snug"
                  >
                    {selectedCert.title}
                  </h3>
                  <p className="font-mono text-xs text-[var(--text-secondary)]">
                    Issued by {selectedCert.issuer}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={closeModal}
                  aria-label="Close certificate viewer"
                  autoFocus
                  className="p-2 rounded-full border border-[var(--border-glass)] bg-white/[0.04] text-[var(--text-secondary)] hover:text-white hover:border-[var(--color-accent)] transition-colors shrink-0 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Modal Visual Canvas */}
              <div className="p-5 sm:p-6 bg-[#05060a] flex items-center justify-center">
                {selectedCert.imageUrl ? (
                  <motion.img
                    src={selectedCert.imageUrl}
                    alt={`${selectedCert.title} full certificate`}
                    initial={prefersReduced ? false : { opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.35, ease: EASING.cinematic }}
                    className="max-h-[68vh] w-auto max-w-full object-contain rounded-xl border border-white/10 shadow-2xl"
                  />
                ) : (
                  <div className="w-full py-12 px-6 rounded-xl border border-dashed border-[var(--border-glass)] bg-white/[0.02] text-center space-y-3">
                    <div className="w-14 h-14 mx-auto rounded-2xl bg-[var(--color-accent-subtle)] border border-[var(--border-glass-glow)] flex items-center justify-center">
                      <ShieldCheck className="w-7 h-7 text-[var(--color-accent)]" />
                    </div>
                    <h4 className="font-heading text-lg font-bold text-white">
                      {selectedCert.title}
                    </h4>
                    <p className="text-sm text-[var(--text-secondary)] max-w-md mx-auto">
                      {selectedCert.description ||
                        `Verified credential issued by ${selectedCert.issuer}. Upload the official certificate image in Studio CMS to display the high-resolution document here.`}
                    </p>
                  </div>
                )}
              </div>

              {/* Modal Actions Footer */}
              <div className="flex flex-wrap items-center justify-between gap-3 px-5 sm:px-6 py-4 border-t border-[var(--border-glass)] bg-white/[0.02]">
                <p className="text-xs text-[var(--text-muted)] font-mono">
                  {selectedCert.description || "Verified institutional credential"}
                </p>

                <div className="flex flex-wrap items-center gap-2.5">
                  {selectedCert.imageUrl && (
                    <>
                      <a
                        href={selectedCert.imageUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="proj-link !py-2 !px-3.5 text-xs"
                      >
                        <Maximize2 className="w-3.5 h-3.5 text-[var(--color-accent)]" />
                        <span>Open full size</span>
                      </a>
                      <a
                        href={selectedCert.imageUrl}
                        download={`${selectedCert.title.replace(/[^a-zA-Z0-9]+/g, "_")}`}
                        className="proj-link !py-2 !px-3.5 text-xs"
                      >
                        <Download className="w-3.5 h-3.5 text-[var(--color-accent)]" />
                        <span>Download</span>
                      </a>
                    </>
                  )}
                  {selectedCert.credentialUrl && (
                    <a
                      href={selectedCert.credentialUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="proj-link !py-2 !px-3.5 text-xs bg-[var(--color-accent)] border-[var(--color-accent)] text-white hover:text-white"
                    >
                      <span>Verify Credential</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
