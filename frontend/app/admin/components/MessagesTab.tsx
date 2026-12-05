"use client";

import React, { useState, useEffect, useMemo } from "react";
import {
  ContactMessageRecord,
  fetchAdminMessages,
  markAdminMessageRead,
  deleteAdminMessage,
} from "@/lib/api/admin";

interface MessagesTabProps {
  onMessagesChange?: () => void;
}

type MessageFilter = "ALL" | "UNREAD" | "READ";

interface EmailDeliveryUiState {
  ownerLabel: string;
  ownerClass: string;
  visitorLabel: string;
  visitorClass: string;
  badgeText: string;
  badgeClass: string;
  noticeTitle?: string;
  noticeBody?: string;
  noticeBoxClass?: string;
}

function getEmailDeliveryUiState(emailStatus?: string): EmailDeliveryUiState {
  switch (emailStatus) {
    case "SENT":
      return {
        ownerLabel: "OWNER NOTIFICATION SENT",
        ownerClass: "text-emerald-400",
        visitorLabel: "VISITOR ACKNOWLEDGEMENT SENT",
        visitorClass: "text-emerald-400",
        badgeText: "OWNER SENT · VISITOR SENT",
        badgeClass: "bg-emerald-500/10 border-emerald-500/30 text-emerald-400",
      };
    case "PARTIAL_OWNER_ONLY":
      return {
        ownerLabel: "OWNER NOTIFICATION SENT",
        ownerClass: "text-emerald-400",
        visitorLabel: "VISITOR ACKNOWLEDGEMENT FAILED",
        visitorClass: "text-amber-400",
        badgeText: "OWNER SENT · VISITOR FAILED",
        badgeClass: "bg-amber-500/10 border-amber-500/30 text-amber-300",
        noticeTitle: "EMAIL NOTICE:",
        noticeBody:
          "Visitor acknowledgement could not be delivered. The enquiry was saved successfully and the owner notification was sent.",
        noticeBoxClass: "bg-amber-500/10 border-amber-500/25 text-amber-200",
      };
    case "PARTIAL_VISITOR_ONLY":
      return {
        ownerLabel: "OWNER NOTIFICATION FAILED",
        ownerClass: "text-red-400",
        visitorLabel: "VISITOR ACKNOWLEDGEMENT SENT",
        visitorClass: "text-emerald-400",
        badgeText: "OWNER FAILED · VISITOR SENT",
        badgeClass: "bg-amber-500/10 border-amber-500/30 text-amber-300",
        noticeTitle: "EMAIL NOTICE:",
        noticeBody:
          "Owner notification could not be delivered. The enquiry was saved successfully and the visitor acknowledgement was sent.",
        noticeBoxClass: "bg-amber-500/10 border-amber-500/25 text-amber-200",
      };
    case "FAILED":
      return {
        ownerLabel: "OWNER NOTIFICATION FAILED",
        ownerClass: "text-red-400",
        visitorLabel: "VISITOR ACKNOWLEDGEMENT FAILED",
        visitorClass: "text-red-400",
        badgeText: "OWNER FAILED · VISITOR FAILED",
        badgeClass: "bg-red-500/10 border-red-500/30 text-red-400",
        noticeTitle: "EMAIL NOTICE:",
        noticeBody:
          "Automated emails could not be delivered at this time. The enquiry was saved safely in PostgreSQL — use Reply Via Email below to respond.",
        noticeBoxClass: "bg-red-500/10 border-red-500/25 text-red-300",
      };
    default:
      return {
        ownerLabel: "OWNER NOTIFICATION PENDING",
        ownerClass: "text-zinc-400",
        visitorLabel: "VISITOR ACKNOWLEDGEMENT PENDING",
        visitorClass: "text-zinc-400",
        badgeText: "EMAIL PENDING CONFIG",
        badgeClass: "bg-zinc-800 border-zinc-700 text-zinc-400",
        noticeTitle: "EMAIL STATUS:",
        noticeBody:
          "Automated email delivery is not currently configured for this message. The enquiry was saved safely in PostgreSQL.",
        noticeBoxClass: "bg-zinc-800/80 border-zinc-700 text-zinc-300",
      };
  }
}

export default function MessagesTab({ onMessagesChange }: MessagesTabProps = {}) {
  const [messages, setMessages] = useState<ContactMessageRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedMessage, setSelectedMessage] = useState<ContactMessageRecord | null>(null);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; message: string } | null>(null);

  // Search & Filter state
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<MessageFilter>("ALL");

  const loadMessages = async () => {
    setLoading(true);
    try {
      const data = await fetchAdminMessages();
      setMessages(data);
    } catch {
      setFeedback({ type: "error", message: "Failed to fetch contact messages." });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMessages();
  }, []);

  const filteredMessages = useMemo(() => {
    return messages.filter((m) => {
      if (statusFilter === "UNREAD" && m.read) return false;
      if (statusFilter === "READ" && !m.read) return false;

      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase().trim();
      const name = (m.name || "").toLowerCase();
      const email = (m.email || "").toLowerCase();
      const subject = (m.subject || "").toLowerCase();
      const msg = (m.message || "").toLowerCase();

      return name.includes(q) || email.includes(q) || subject.includes(q) || msg.includes(q);
    });
  }, [messages, searchQuery, statusFilter]);

  const unreadCount = useMemo(() => messages.filter((m) => !m.read).length, [messages]);
  const readCount = useMemo(() => messages.filter((m) => m.read).length, [messages]);

  const handleToggleRead = async (m: ContactMessageRecord, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    const newStatus = !m.read;
    const ok = await markAdminMessageRead(m.id, newStatus);
    if (ok) {
      setMessages((prev) =>
        prev.map((item) => (item.id === m.id ? { ...item, read: newStatus } : item))
      );
      if (selectedMessage && selectedMessage.id === m.id) {
        setSelectedMessage({ ...selectedMessage, read: newStatus });
      }
      onMessagesChange?.();
    }
  };

  const handleDelete = async (id: number, sender: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    if (!window.confirm(`Are you sure you want to delete transmission from "${sender}"?`)) return;

    const ok = await deleteAdminMessage(id);
    if (ok) {
      setFeedback({ type: "success", message: `Transmission from "${sender}" deleted.` });
      if (selectedMessage && selectedMessage.id === id) {
        setSelectedMessage(null);
      }
      loadMessages();
      onMessagesChange?.();
    } else {
      setFeedback({ type: "error", message: "Failed to delete transmission." });
    }
  };

  const handleOpenDetails = async (m: ContactMessageRecord) => {
    setSelectedMessage(m);
    if (!m.read) {
      // Automatically mark as read when inspected
      await markAdminMessageRead(m.id, true);
      setMessages((prev) =>
        prev.map((item) => (item.id === m.id ? { ...item, read: true } : item))
      );
      setSelectedMessage((prev) => prev && prev.id === m.id ? { ...prev, read: true } : prev);
      onMessagesChange?.();
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-white/10">
        <div>
          <div className="text-xs font-mono text-amber-500 uppercase tracking-wider mb-1">
            SECURE COMMUNICATIONS
          </div>
          <h2 className="text-2xl sm:text-3xl font-normal text-white">
            Contact Messages & Transmissions
          </h2>
          <p className="text-xs font-mono text-zinc-400 mt-1">
            Persisted visitor transmissions from the public contact terminal.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={loadMessages}
            disabled={loading}
            className="px-3.5 py-2 rounded-lg bg-[#141824] hover:bg-[#1c2233] border border-white/10 text-xs font-mono text-zinc-300 hover:text-white transition-all flex items-center space-x-2 cursor-pointer disabled:opacity-50"
          >
            <span className={loading ? "animate-spin" : ""}>↻</span>
            <span>REFRESH INBOX</span>
          </button>
        </div>
      </div>

      {/* Feedback Banner */}
      {feedback && (
        <div
          className={`p-4 rounded-xl border text-xs font-mono flex items-center justify-between ${
            feedback.type === "success"
              ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-300"
              : "bg-red-500/10 border-red-500/30 text-red-300"
          }`}
        >
          <span>{feedback.message}</span>
          <button
            onClick={() => setFeedback(null)}
            className="text-zinc-400 hover:text-white ml-4 cursor-pointer"
          >
            ✕
          </button>
        </div>
      )}

      {/* Search & Filter Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-4 rounded-xl bg-[#0e111a] border border-white/10">
        {/* Search Input */}
        <div className="relative flex-1 max-w-md">
          <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-zinc-500 pointer-events-none">
            🔍
          </span>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by sender, email, subject, text..."
            className="w-full pl-9 pr-9 py-2 rounded-lg bg-[#141824] border border-white/10 text-xs font-mono text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-amber-400/60 transition-colors"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery("")}
              className="absolute inset-y-0 right-0 flex items-center pr-3 text-zinc-400 hover:text-white cursor-pointer"
              title="Clear search"
            >
              ✕
            </button>
          )}
        </div>

        {/* Status Filter Pills */}
        <div className="flex flex-wrap items-center gap-1.5 text-xs font-mono">
          {(
            [
              { key: "ALL", label: `ALL (${messages.length})` },
              { key: "UNREAD", label: `UNREAD (${unreadCount})` },
              { key: "READ", label: `READ (${readCount})` },
            ] as const
          ).map((item) => {
            const isActive = statusFilter === item.key;
            return (
              <button
                key={item.key}
                onClick={() => setStatusFilter(item.key)}
                className={`px-3 py-1.5 rounded-lg border transition-all cursor-pointer text-[11px] font-mono ${
                  isActive
                    ? "bg-amber-500/15 border-amber-500/40 text-amber-300 font-bold"
                    : "bg-[#141824] border-white/10 text-zinc-400 hover:text-zinc-200 hover:bg-[#1a2030]"
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Telemetry Count */}
      <div className="flex items-center justify-between text-[11px] font-mono text-zinc-400 px-1">
        <span>
          Showing <strong className="text-zinc-200">{filteredMessages.length}</strong> of{" "}
          <strong className="text-zinc-200">{messages.length}</strong> transmissions
        </span>
        {(searchQuery || statusFilter !== "ALL") && (
          <button
            onClick={() => {
              setSearchQuery("");
              setStatusFilter("ALL");
            }}
            className="text-amber-400 hover:text-amber-300 underline cursor-pointer"
          >
            Reset filters
          </button>
        )}
      </div>

      {/* Messages Feed */}
      {loading ? (
        <div className="p-12 text-center text-xs font-mono text-amber-500 animate-pulse">
          FETCHING INBOX FROM POSTGRESQL...
        </div>
      ) : messages.length === 0 ? (
        <div className="p-12 text-center rounded-xl bg-[#0e111a] border border-white/10 text-zinc-400 text-xs font-mono">
          No transmissions received yet. The contact inbox is clear.
        </div>
      ) : filteredMessages.length === 0 ? (
        <div className="p-12 text-center rounded-xl bg-[#0e111a] border border-white/10 text-zinc-400 text-xs font-mono space-y-2">
          <p>No transmissions match &quot;{searchQuery}&quot; under the &quot;{statusFilter}&quot; filter.</p>
          <button
            onClick={() => {
              setSearchQuery("");
              setStatusFilter("ALL");
            }}
            className="text-amber-400 hover:text-amber-300 underline cursor-pointer text-xs font-mono"
          >
            Clear search and reset filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3">
          {filteredMessages.map((m) => (
            <div
              key={m.id}
              onClick={() => handleOpenDetails(m)}
              className={`p-5 rounded-xl border transition-all cursor-pointer flex flex-col md:flex-row md:items-center justify-between gap-4 ${
                !m.read
                  ? "bg-[#141824]/90 border-amber-500/40 shadow-lg shadow-amber-500/5"
                  : "bg-[#0e111a] border-white/10 hover:border-white/20 opacity-80 hover:opacity-100"
              }`}
            >
              <div className="space-y-1.5 flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  {!m.read && (
                    <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse"></span>
                  )}
                  <span className="text-sm font-semibold text-white">
                    {m.name}
                  </span>
                  <span className="text-xs font-mono text-zinc-400">
                    &lt;{m.email}&gt;
                  </span>
                  <span className="text-[11px] font-mono text-zinc-400">
                    {new Date(m.createdAt).toLocaleString()}
                  </span>
                  <span
                    className={`text-[10px] font-mono uppercase px-2 py-0.5 rounded border ${
                      !m.read
                        ? "bg-amber-500/15 border-amber-500/40 text-amber-300 font-bold"
                        : "bg-zinc-800/80 border-zinc-700 text-zinc-400"
                    }`}
                  >
                    {m.read ? "READ" : "UNREAD"}
                  </span>
                  {(() => {
                    const delivery = getEmailDeliveryUiState(m.emailStatus);
                    return (
                      <span
                        className={`text-[10px] font-mono uppercase px-2 py-0.5 rounded border ${delivery.badgeClass}`}
                      >
                        {delivery.badgeText}
                      </span>
                    );
                  })()}
                </div>

                <div className="text-xs font-mono text-amber-300 font-medium">
                  {m.subject || "General Inquiry"}
                </div>

                <p className="text-xs text-zinc-400 line-clamp-2">
                  {m.message}
                </p>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-2 self-start md:self-center shrink-0">
                <button
                  onClick={(e) => handleToggleRead(m, e)}
                  className={`px-3 py-1.5 rounded-lg border text-xs font-mono uppercase cursor-pointer transition-all ${
                    m.read
                      ? "bg-zinc-800 border-zinc-700 text-zinc-400 hover:text-white"
                      : "bg-amber-500/10 border-amber-500/30 text-amber-300 hover:bg-amber-500/20"
                  }`}
                >
                  {m.read ? "MARK UNREAD" : "MARK READ"}
                </button>
                <button
                  onClick={(e) => handleDelete(m.id, m.name, e)}
                  className="px-3 py-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 text-xs font-mono text-red-400 hover:text-red-300 cursor-pointer transition-all"
                >
                  DELETE
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Message Details Modal */}
      {selectedMessage && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-[#0e111a] border border-white/10 rounded-2xl max-w-2xl w-full p-6 sm:p-8 space-y-6">
            <div className="flex items-start justify-between pb-4 border-b border-white/10">
              <div>
                <div className="text-xs font-mono text-amber-500 uppercase tracking-wider mb-1">
                  TRANSMISSION DETAILS
                </div>
                <h3 className="text-xl font-normal text-white">
                  {selectedMessage.subject || "Contact Submission"}
                </h3>
              </div>
              <button
                onClick={() => setSelectedMessage(null)}
                className="text-zinc-400 hover:text-white cursor-pointer text-lg"
              >
                ✕
              </button>
            </div>

            {(() => {
              const modalDelivery = getEmailDeliveryUiState(selectedMessage.emailStatus);
              return (
                <div className="space-y-4 text-xs font-mono">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-4 rounded-xl bg-[#141824] border border-white/5">
                    <div>
                      <span className="text-zinc-400">SENDER:</span>{" "}
                      <span className="text-white font-sans font-semibold">
                        {selectedMessage.name}
                      </span>
                    </div>
                    <div>
                      <span className="text-zinc-400">EMAIL:</span>{" "}
                      <a
                        href={`mailto:${selectedMessage.email}`}
                        className="text-amber-400 underline hover:text-amber-300"
                      >
                        {selectedMessage.email}
                      </a>
                    </div>
                    <div>
                      <span className="text-zinc-400">TIMESTAMP:</span>{" "}
                      <span className="text-zinc-200">
                        {new Date(selectedMessage.createdAt).toLocaleString()}
                      </span>
                    </div>
                    <div>
                      <span className="text-zinc-400">INBOX STATUS:</span>{" "}
                      <span className={`font-bold ${!selectedMessage.read ? "text-amber-400" : "text-zinc-300"}`}>
                        {!selectedMessage.read ? "UNREAD" : "READ"}
                      </span>
                    </div>
                    <div className="sm:col-span-2 pt-2 border-t border-white/5 flex flex-wrap gap-x-5 gap-y-2">
                      <div>
                        <span className="text-zinc-400">DATABASE:</span>{" "}
                        <span className="text-emerald-400 font-semibold">
                          PERSISTED IN POSTGRESQL
                        </span>
                      </div>
                      <div>
                        <span className="text-zinc-400">OWNER EMAIL:</span>{" "}
                        <span className={`font-semibold ${modalDelivery.ownerClass}`}>
                          {modalDelivery.ownerLabel}
                        </span>
                      </div>
                      <div>
                        <span className="text-zinc-400">VISITOR EMAIL:</span>{" "}
                        <span className={`font-semibold ${modalDelivery.visitorClass}`}>
                          {modalDelivery.visitorLabel}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div>
                    <div className="text-zinc-400 uppercase mb-2">
                      TRANSMISSION BODY:
                    </div>
                    <div className="p-4 rounded-xl bg-[#141824] border border-white/5 text-zinc-200 text-sm font-sans whitespace-pre-wrap leading-relaxed">
                      {selectedMessage.message}
                    </div>
                  </div>

                  {modalDelivery.noticeBody && (
                    <div className={`p-3 rounded-lg border text-xs ${modalDelivery.noticeBoxClass}`}>
                      <span className="font-bold">{modalDelivery.noticeTitle}</span>{" "}
                      {modalDelivery.noticeBody}
                    </div>
                  )}
                </div>
              );
            })()}

            <div className="pt-4 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <a
                href={`mailto:${selectedMessage.email}?subject=${encodeURIComponent(
                  `Re: ${selectedMessage.subject || "Your message to Nishant Trivedi"}`
                )}`}
                className="px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-zinc-950 font-bold uppercase text-xs font-mono transition-all text-center"
              >
                REPLY VIA EMAIL →
              </a>
              <div className="flex items-center gap-2 justify-end">
                <button
                  onClick={() => handleToggleRead(selectedMessage)}
                  className="px-3 py-2 rounded-lg bg-[#141824] hover:bg-[#1c2233] text-zinc-300 text-xs font-mono uppercase cursor-pointer"
                >
                  {selectedMessage.read ? "MARK UNREAD" : "MARK READ"}
                </button>
                <button
                  onClick={() => handleDelete(selectedMessage.id, selectedMessage.name)}
                  className="px-3 py-2 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 text-xs font-mono uppercase cursor-pointer"
                >
                  DELETE
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
