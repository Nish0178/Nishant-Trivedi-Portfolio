"use client";

import React, { useState } from "react";
import { Mail, MapPin, Send, CheckCircle2, Copy, Check } from "lucide-react";
import { sendContactMessage } from "@/lib/api/contact";

export default function ContactReference() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "New Portfolio Inquery",
    message: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [copied, setCopied] = useState(false);

  const handleCopyEmail = () => {
    navigator.clipboard.writeText("trivedinishant880@gmail.com");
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
          text: `Message received successfully! Thank you for reaching out, ${formData.name}. Nishant will get back to you as soon as possible.`,
        });
        setFormData({ name: "", email: "", subject: "New Portfolio Inquiry", message: "" });
      } else {
        setFeedback({
          type: "error",
          text: res.message || "Failed to submit message. Please email directly at trivedinishant880@gmail.com",
        });
      }
    } catch {
      setFeedback({
        type: "error",
        text: "Network error. Please email directly at trivedinishant880@gmail.com",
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
        <div className="section-header">
          <span className="section-tagline">{"// LET'S COLLABORATE"}</span>
          <h2 id="contact-heading" className="section-title">
            Get In Touch
          </h2>
        </div>

        <div className="contact-grid">
          {/* Left Column: Direct Methods & Social Links */}
          <div className="contact-info">
            <div>
              <h3 className="contact-intro-title">Let&apos;s build something exceptional</h3>
              <p className="contact-intro-para mt-3">
                I am open to software engineering internships, full-time engineering roles, and collaborative projects. Whether you want to discuss full-stack architecture, Android development, or just connect, send me a transmission.
              </p>
            </div>

            <div className="contact-methods">
              {/* Email Card with Copy Button */}
              <div className="method-card">
                <Mail className="method-icon" />
                <div className="flex-1">
                  <span className="method-label">Direct Email</span>
                  <div className="flex items-center gap-2">
                    <a href="mailto:trivedinishant880@gmail.com" className="method-val hover:text-[var(--color-accent)] transition-colors">
                      trivedinishant880@gmail.com
                    </a>
                    <button
                      type="button"
                      onClick={handleCopyEmail}
                      className="p-1 rounded text-[var(--text-muted)] hover:text-white transition-colors"
                      title="Copy email to clipboard"
                      aria-label="Copy email address"
                    >
                      {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>
              </div>

              {/* Location Card */}
              <div className="method-card">
                <MapPin className="method-icon" />
                <div>
                  <span className="method-label">Location</span>
                  <div className="method-val">Lucknow, Uttar Pradesh, India (IST UTC+05:30)</div>
                </div>
              </div>
            </div>

            {/* Social Links Row */}
            <div>
              <span className="font-mono text-xs text-[var(--text-muted)] uppercase tracking-wider block mb-3">
                Verified Social Rails
              </span>
              <div className="social-links-row">
                <a
                  href="https://github.com/Nish0178"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="social-btn font-mono text-xs font-semibold"
                  aria-label="GitHub Profile"
                >
                  GH
                </a>
                <a
                  href="https://www.linkedin.com/in/nishant-trivedi-363ba3249"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="social-btn font-mono text-xs font-semibold"
                  aria-label="LinkedIn Profile"
                >
                  IN
                </a>
                <a
                  href="https://leetcode.com/u/Nishant_trivedi01111/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="social-btn font-mono text-xs font-semibold"
                  aria-label="LeetCode Profile"
                >
                  LC
                </a>
                <a
                  href="https://www.hackerrank.com/profile/trivedinishant81"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="social-btn font-mono text-xs font-semibold"
                  aria-label="HackerRank Profile"
                >
                  HR
                </a>
                <a
                  href="https://www.instagram.com/nishant_trivedi.2111/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="social-btn font-mono text-xs font-semibold"
                  aria-label="Instagram Profile"
                >
                  IG
                </a>
              </div>
            </div>
          </div>

          {/* Right Column: Contact Form with Floating Labels */}
          <div className="contact-form-container">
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
                <label htmlFor="contact-subject">Subject</label>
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

              <button type="submit" disabled={submitting} className="form-submit-btn">
                <span>{submitting ? "Transmitting..." : "Send Message"}</span>
                <Send className="w-4 h-4" />
              </button>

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
          </div>
        </div>
      </div>
    </section>
  );
}
