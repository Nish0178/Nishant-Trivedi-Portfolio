"use client";

import React, { useState } from "react";
import { Mail, MapPin, Send, CheckCircle2, Copy, Check, Github, Linkedin, Instagram, Code2, Terminal, Globe } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { sendContactMessage } from "@/lib/api/contact";
import { PERSONAL_INFO } from "@/lib/portfolio-data";
import { RevealOnScroll } from "../motion/MotionPrimitives";

interface SocialItem {
  id?: number;
  platform: string;
  url: string;
  icon?: string;
}

interface ContactProps {
  email?: string;
  location?: string;
  socials?: SocialItem[];
}

function renderSocialIcon(platform: string) {
  const lower = platform.toLowerCase();
  if (lower.includes("github")) return <Github className="w-4 h-4" />;
  if (lower.includes("linkedin")) return <Linkedin className="w-4 h-4" />;
  if (lower.includes("instagram")) return <Instagram className="w-4 h-4" />;
  if (lower.includes("leetcode")) return <Code2 className="w-4 h-4" />;
  if (lower.includes("hackerrank")) return <Terminal className="w-4 h-4" />;
  return <Globe className="w-4 h-4" />;
}

export default function ContactReference({
  email = PERSONAL_INFO.email,
  location = PERSONAL_INFO.location,
  socials,
}: ContactProps) {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });
  const prefersReduced = useReducedMotion();
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [copied, setCopied] = useState(false);

  const displayEmail = email || PERSONAL_INFO.email;
  const displayLocation = location || `${PERSONAL_INFO.location} (${PERSONAL_INFO.timezone})`;
  const displaySocials: SocialItem[] =
    Array.isArray(socials) && socials.length > 0
      ? socials
      : [
          { platform: "GitHub", url: PERSONAL_INFO.socials.github },
          { platform: "LinkedIn", url: PERSONAL_INFO.socials.linkedin },
          { platform: "LeetCode", url: PERSONAL_INFO.socials.leetcode },
          { platform: "HackerRank", url: PERSONAL_INFO.socials.hackerrank },
          { platform: "Instagram", url: PERSONAL_INFO.socials.instagram },
        ];

  const handleCopyEmail = () => {
    navigator.clipboard.writeText(displayEmail);
    setCopied(true);
    setTimeout(() => setCopied(false), 2200);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.message) return;

    setSubmitting(true);
    setFeedback(null);

    try {
      const res = await sendContactMessage({
        name: formData.name.trim(),
        email: formData.email.trim(),
        subject: formData.subject || "Portfolio Contact Inquiry",
        message: formData.message.trim(),
      });

      if (res.success) {
        setFeedback({
          type: "success",
          text: `Message received. Thank you for reaching out, ${formData.name} — I'll get back to you soon.`,
        });
        setFormData({ name: "", email: "", subject: "", message: "" });
      } else {
        setFeedback({
          type: "error",
          text: res.message || `Failed to submit message. Please email directly at ${displayEmail}`,
        });
      }
    } catch {
      setFeedback({
        type: "error",
        text: `Network error. Please email directly at ${displayEmail}`,
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="contact-section" id="contact" aria-labelledby="contact-heading">
      <div className="parallax-watermark" aria-hidden="true">
        CONNECT
      </div>

      <div className="section-container">
        <RevealOnScroll className="section-header">
          <span className="section-tagline">{"// LET'S COLLABORATE"}</span>
          <h2 id="contact-heading" className="section-title">
            Get In Touch
          </h2>
        </RevealOnScroll>

        <div className="contact-grid">
          {/* Left Column: Direct Methods & Social Links */}
          <RevealOnScroll delay={0.08} className="contact-info">
            <div>
              <h3 className="contact-intro-title">Let&apos;s build something dependable</h3>
              <p className="contact-intro-para mt-3">
                I am open to software engineering internships, full-time roles, and collaborative engineering projects. Send a direct message below or connect through any verified profile.
              </p>
            </div>

            <div className="contact-methods">
              <div className="method-card">
                <Mail className="method-icon shrink-0" />
                <div className="flex-1 min-w-0">
                  <span className="method-label">Direct Email</span>
                  <div className="flex items-center gap-2">
                    <a
                      href={`mailto:${displayEmail}`}
                      className="method-val hover:text-[var(--color-accent)] transition-colors truncate"
                    >
                      {displayEmail}
                    </a>
                    <button
                      type="button"
                      onClick={handleCopyEmail}
                      className="p-1 rounded text-[var(--text-muted)] hover:text-white transition-colors shrink-0"
                      title="Copy email to clipboard"
                      aria-label="Copy email address"
                    >
                      {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>
              </div>

              <div className="method-card">
                <MapPin className="method-icon shrink-0" />
                <div>
                  <span className="method-label">Location</span>
                  <div className="method-val">{displayLocation}</div>
                </div>
              </div>
            </div>

            <div>
              <span className="font-mono text-xs text-[var(--text-muted)] uppercase tracking-wider block mb-3">
                Verified Profiles
              </span>
              <div className="social-links-row">
                {displaySocials.map((soc, sIdx) => (
                  <a
                    key={`${soc.id || soc.platform}-${sIdx}`}
                    href={soc.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="social-btn"
                    aria-label={`${soc.platform} Profile`}
                    title={soc.platform}
                  >
                    {renderSocialIcon(soc.platform)}
                  </a>
                ))}
              </div>
            </div>
          </RevealOnScroll>

          {/* Right Column: Contact Form with Floating Labels */}
          <RevealOnScroll delay={0.14} className="contact-form-container">
            <form onSubmit={handleSubmit} className="contact-form">
              <div className="form-row">
                <div className="form-group">
                  <input
                    type="text"
                    id="contact-name"
                    name="name"
                    required
                    placeholder=" "
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  />
                  <label htmlFor="contact-name">Your Name</label>
                </div>

                <div className="form-group">
                  <input
                    type="email"
                    id="contact-email"
                    name="email"
                    required
                    placeholder=" "
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  />
                  <label htmlFor="contact-email">Your Email</label>
                </div>
              </div>

              <div className="form-group">
                <input
                  type="text"
                  id="contact-subject"
                  name="subject"
                  placeholder=" "
                  value={formData.subject}
                  onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                />
                <label htmlFor="contact-subject">Subject (Optional)</label>
              </div>

              <div className="form-group">
                <textarea
                  id="contact-message"
                  name="message"
                  rows={5}
                  required
                  placeholder=" "
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                />
                <label htmlFor="contact-message">Your Message</label>
              </div>

              <motion.button
                type="submit"
                disabled={submitting}
                className="form-submit-btn"
                whileHover={prefersReduced ? undefined : { y: -2, scale: 1.01 }}
                whileTap={prefersReduced ? undefined : { scale: 0.99 }}
              >
                {submitting ? (
                  <>
                    <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Sending...</span>
                  </>
                ) : (
                  <>
                    <span>Send Message</span>
                    <Send className="w-4 h-4" />
                  </>
                )}
              </motion.button>

              {feedback && (
                <div
                  className={`p-4 rounded-xl text-sm font-mono flex items-start gap-2.5 ${
                    feedback.type === "success"
                      ? "bg-emerald-500/10 text-emerald-300 border border-emerald-500/20"
                      : "bg-rose-500/10 text-rose-300 border border-rose-500/20"
                  }`}
                >
                  {feedback.type === "success" && <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />}
                  <span>{feedback.text}</span>
                </div>
              )}
            </form>
          </RevealOnScroll>
        </div>
      </div>
    </section>
  );
}
