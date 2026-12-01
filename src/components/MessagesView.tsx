"use client";

import React, { useState } from "react";
import {
  ArrowLeft,
  CheckCircle2,
  ExternalLink,
  Headphones,
  MessageCircle,
  Send,
} from "lucide-react";
import { ChatThread } from "@/lib/types";

// ── Update this to your real Bela Homes WhatsApp number (digits only, with country code) ──
const BELA_WHATSAPP_NUMBER = "2348012345678";
const BELA_WHATSAPP_GREETING = encodeURIComponent(
  "Hello, I'm reaching out from the Bela Homes & Innovations website. I'd like to get more information about a property."
);
const BELA_WHATSAPP_URL = `https://wa.me/${BELA_WHATSAPP_NUMBER}?text=${BELA_WHATSAPP_GREETING}`;

interface MessagesViewProps {
  threads: ChatThread[];
  activeThreadId: string | null;
  onSelectThread: (threadId: string | null) => void;
  onSendMessage: (threadId: string, text: string) => void;
}

const QUICK_REPLIES = [
  "I'd like to schedule a property inspection.",
  "What documents are required to rent?",
  "Can I get more details on a specific listing?",
  "What are your office working hours?",
];

export function MessagesView({
  threads,
  activeThreadId,
  onSelectThread,
  onSendMessage,
}: MessagesViewProps) {
  const [draft, setDraft] = useState("");
  const currentThread =
    threads.find((t) => t.id === activeThreadId) || threads[0] || null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentThread || !draft.trim()) return;
    onSendMessage(currentThread.id, draft.trim());
    setDraft("");
  };

  return (
    <div className="animate-page-in max-w-6xl mx-auto px-4 sm:px-6 py-5 pb-28 sm:pb-10">
      {/* Page Header */}
      <div className="mb-5">
        <h1 className="text-[22px] sm:text-[24px] font-bold tracking-[-0.02em] text-[#111315]">
          Customer Service
        </h1>
        <p className="text-[16px] text-[#5E6470]">
          Chat with the Bela Homes &amp; Innovations support team. We're here to
          help you find your perfect home.
        </p>
      </div>

      {/* WhatsApp Contact Banner */}
      <a
        href={BELA_WHATSAPP_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center justify-between gap-4 p-4 sm:p-5 mb-5 rounded-2xl bg-[#0D7A5F] text-[#FFFFFF] hover:bg-[#0b6a52] transition-colors group"
      >
        <div className="flex items-center gap-3.5">
          {/* WhatsApp icon drawn with SVG for no-extra-dep */}
          <span className="w-12 h-12 rounded-xl bg-[#FFFFFF]/15 flex items-center justify-center shrink-0">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="currentColor"
              className="w-7 h-7 text-[#FFFFFF]"
            >
              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z" />
              <path d="M12 0C5.373 0 0 5.373 0 12c0 2.127.558 4.126 1.533 5.86L.057 23.526a.75.75 0 00.918.918l5.666-1.476A11.95 11.95 0 0012 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 21.75a9.717 9.717 0 01-4.953-1.354l-.355-.21-3.695.962.983-3.595-.23-.37A9.712 9.712 0 012.25 12C2.25 6.615 6.615 2.25 12 2.25S21.75 6.615 21.75 12 17.385 21.75 12 21.75z" />
            </svg>
          </span>
          <div>
            <div className="text-[16px] font-bold">
              Chat with Us on WhatsApp
            </div>
            <div className="text-[14px] text-[#FFFFFF]/80">
              Instant replies from our customer support team · Tap to open WhatsApp
            </div>
          </div>
        </div>
        <ExternalLink className="w-5 h-5 text-[#FFFFFF]/70 group-hover:text-[#FFFFFF] shrink-0" />
      </a>

      {/* Info Cards Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-5">
        <div className="flex items-start gap-3 p-4 rounded-2xl bg-[#FFFFFF] border border-[#E5E7EB]">
          <span className="w-10 h-10 rounded-xl bg-[#F6F7F9] border border-[#E5E7EB] flex items-center justify-center shrink-0">
            <Headphones className="w-5 h-5 text-[#0D7A5F]" />
          </span>
          <div>
            <div className="text-[16px] font-semibold text-[#111315]">
              Support Hours
            </div>
            <div className="text-[14px] text-[#5E6470]">
              Mon – Sat: 8:00 AM – 7:00 PM (WAT)
            </div>
            <div className="text-[14px] text-[#5E6470]">
              Sunday: 10:00 AM – 4:00 PM (WAT)
            </div>
          </div>
        </div>

        <div className="flex items-start gap-3 p-4 rounded-2xl bg-[#FFFFFF] border border-[#E5E7EB]">
          <span className="w-10 h-10 rounded-xl bg-[#F6F7F9] border border-[#E5E7EB] flex items-center justify-center shrink-0">
            <MessageCircle className="w-5 h-5 text-[#0D7A5F]" />
          </span>
          <div>
            <div className="text-[16px] font-semibold text-[#111315]">
              Active Conversations
            </div>
            <div className="text-[14px] text-[#5E6470]">
              {threads.length} open{" "}
              {threads.length === 1 ? "thread" : "threads"} with our team
            </div>
            <div className="text-[14px] text-[#5E6470]">
              Average reply time: &lt; 5 minutes
            </div>
          </div>
        </div>
      </div>

      {/* Chat Threads Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Thread List */}
        <div
          className={`lg:col-span-4 space-y-2.5 ${
            activeThreadId ? "hidden lg:block" : "block"
          }`}
        >
          <h2 className="text-[16px] font-semibold text-[#111315] mb-1">
            Recent Conversations
          </h2>
          {threads.length === 0 ? (
            <div className="p-5 rounded-2xl bg-[#FFFFFF] border border-[#E5E7EB] text-center text-[14px] text-[#5E6470]">
              No conversations yet. Book an inspection on any property to start
              a support thread.
            </div>
          ) : (
            threads.map((thread) => {
              const lastMsg = thread.messages[thread.messages.length - 1];
              const selected = currentThread?.id === thread.id;
              return (
                <button
                  key={thread.id}
                  type="button"
                  onClick={() => onSelectThread(thread.id)}
                  className={`w-full text-left p-4 rounded-2xl border transition-all ${
                    selected
                      ? "bg-[#FFFFFF] border-[#0D7A5F] shadow-sm"
                      : "bg-[#FFFFFF] border-[#E5E7EB] hover:bg-[#F6F7F9]"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[16px] font-semibold text-[#111315] truncate">
                      Bela Homes Support
                    </span>
                    {thread.verified && (
                      <CheckCircle2 className="w-4 h-4 text-[#0D7A5F] shrink-0" />
                    )}
                  </div>
                  <div className="text-[14px] font-medium text-[#0D7A5F] truncate mt-0.5">
                    Re: {thread.propertyTitle}
                  </div>
                  <p className="text-[14px] text-[#5E6470] truncate mt-1">
                    {lastMsg ? lastMsg.text : "Start a conversation"}
                  </p>
                </button>
              );
            })
          )}

          {/* WhatsApp CTA in sidebar */}
          <a
            href={BELA_WHATSAPP_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-2 min-h-[48px] w-full rounded-2xl border border-[#0D7A5F] text-[#0D7A5F] text-[14px] font-semibold hover:bg-[#0D7A5F]/5 transition-colors"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="currentColor"
              className="w-5 h-5"
            >
              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z" />
              <path d="M12 0C5.373 0 0 5.373 0 12c0 2.127.558 4.126 1.533 5.86L.057 23.526a.75.75 0 00.918.918l5.666-1.476A11.95 11.95 0 0012 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 21.75a9.717 9.717 0 01-4.953-1.354l-.355-.21-3.695.962.983-3.595-.23-.37A9.712 9.712 0 012.25 12C2.25 6.615 6.615 2.25 12 2.25S21.75 6.615 21.75 12 17.385 21.75 12 21.75z" />
            </svg>
            Open WhatsApp Chat
          </a>
        </div>

        {/* Active Chat Panel */}
        <div
          className={`lg:col-span-8 rounded-2xl bg-[#FFFFFF] border border-[#E5E7EB] flex flex-col min-h-[480px] max-h-[650px] overflow-hidden ${
            activeThreadId ? "block" : "hidden lg:flex"
          }`}
        >
          {currentThread ? (
            <>
              {/* Chat Header */}
              <div className="p-4 border-b border-[#E5E7EB] flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => onSelectThread(null)}
                  aria-label="Back to conversations"
                  className="lg:hidden w-11 h-11 rounded-full border border-[#E5E7EB] flex items-center justify-center text-[#111315]"
                >
                  <ArrowLeft className="w-5 h-5" />
                </button>

                {/* Customer service avatar */}
                <div className="w-10 h-10 rounded-full bg-[#0D7A5F] flex items-center justify-center shrink-0">
                  <Headphones className="w-5 h-5 text-[#FFFFFF]" />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <h2 className="text-[18px] font-semibold text-[#111315] truncate">
                      Bela Homes Customer Support
                    </h2>
                    <CheckCircle2 className="w-4 h-4 text-[#0D7A5F] shrink-0" />
                  </div>
                  <p className="text-[14px] text-[#5E6470] truncate">
                    Re: {currentThread.propertyTitle} •{" "}
                    {currentThread.neighborhood}
                  </p>
                </div>

                {/* WhatsApp quick-link in chat header */}
                <a
                  href={BELA_WHATSAPP_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Continue on WhatsApp"
                  title="Continue on WhatsApp"
                  className="min-h-[44px] min-w-[44px] rounded-xl border border-[#E5E7EB] bg-[#F6F7F9] flex items-center justify-center text-[#0D7A5F] hover:bg-[#0D7A5F]/10 shrink-0"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    className="w-5 h-5"
                  >
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z" />
                    <path d="M12 0C5.373 0 0 5.373 0 12c0 2.127.558 4.126 1.533 5.86L.057 23.526a.75.75 0 00.918.918l5.666-1.476A11.95 11.95 0 0012 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 21.75a9.717 9.717 0 01-4.953-1.354l-.355-.21-3.695.962.983-3.595-.23-.37A9.712 9.712 0 012.25 12C2.25 6.615 6.615 2.25 12 2.25S21.75 6.615 21.75 12 17.385 21.75 12 21.75z" />
                  </svg>
                </a>
              </div>

              {/* Message Bubbles */}
              <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#F6F7F9]">
                {currentThread.messages.map((msg) => {
                  const isUser = msg.sender === "user";
                  return (
                    <div
                      key={msg.id}
                      className={`flex ${
                        isUser ? "justify-end" : "justify-start"
                      }`}
                    >
                      {!isUser && (
                        <div className="w-7 h-7 rounded-full bg-[#0D7A5F] flex items-center justify-center shrink-0 mr-2 mt-1">
                          <Headphones className="w-3.5 h-3.5 text-[#FFFFFF]" />
                        </div>
                      )}
                      <div
                        className={`max-w-[80%] rounded-2xl px-4 py-3 space-y-1 ${
                          isUser
                            ? "bg-[#111315] text-[#FFFFFF] rounded-br-sm"
                            : "bg-[#FFFFFF] text-[#111315] border border-[#E5E7EB] rounded-bl-sm"
                        }`}
                      >
                        {!isUser && (
                          <div className="text-[14px] font-semibold text-[#0D7A5F] mb-0.5">
                            Bela Homes Support
                          </div>
                        )}
                        <p className="text-[16px] leading-[1.45]">{msg.text}</p>
                        <div
                          className={`text-[14px] ${
                            isUser ? "text-[#FFFFFF]/70" : "text-[#5E6470]"
                          }`}
                        >
                          {msg.timestamp}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Quick Reply Pills */}
              <div className="px-4 py-2.5 border-t border-[#E5E7EB] bg-[#FFFFFF] flex gap-2 overflow-x-auto no-scrollbar">
                {QUICK_REPLIES.map((qr) => (
                  <button
                    key={qr}
                    type="button"
                    onClick={() => onSendMessage(currentThread.id, qr)}
                    className="min-h-[40px] shrink-0 px-3.5 rounded-full bg-[#F6F7F9] border border-[#E5E7EB] text-[14px] font-medium text-[#111315] hover:border-[#111315]"
                  >
                    {qr}
                  </button>
                ))}
              </div>

              {/* Composer */}
              <form
                onSubmit={handleSubmit}
                className="p-3 border-t border-[#E5E7EB] bg-[#FFFFFF] flex items-center gap-2"
              >
                <input
                  type="text"
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  placeholder="Message Bela Homes support..."
                  className="min-h-[48px] flex-1 px-4 rounded-xl border border-[#E5E7EB] bg-[#F6F7F9] text-[16px] text-[#111315] focus:outline-none focus:bg-[#FFFFFF] focus:border-[#111315]"
                />
                <button
                  type="submit"
                  aria-label="Send message"
                  className="min-h-[48px] min-w-[48px] px-4 rounded-xl bg-[#111315] text-[#FFFFFF] flex items-center justify-center hover:bg-[#111315]/90"
                >
                  <Send className="w-5 h-5" />
                </button>
              </form>
            </>
          ) : (
            <div className="flex flex-col items-center justify-center flex-1 p-8 text-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-[#F6F7F9] border border-[#E5E7EB] flex items-center justify-center">
                <Headphones className="w-7 h-7 text-[#0D7A5F]" />
              </div>
              <div>
                <h3 className="text-[18px] font-semibold text-[#111315]">
                  Bela Homes Customer Support
                </h3>
                <p className="text-[16px] text-[#5E6470] mt-1">
                  Select a conversation or book an inspection on any property to
                  open a support chat.
                </p>
              </div>
              <a
                href={BELA_WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[48px] px-6 rounded-xl bg-[#0D7A5F] text-[#FFFFFF] text-[16px] font-semibold inline-flex items-center gap-2 hover:bg-[#0b6a52]"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  className="w-5 h-5"
                >
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z" />
                  <path d="M12 0C5.373 0 0 5.373 0 12c0 2.127.558 4.126 1.533 5.86L.057 23.526a.75.75 0 00.918.918l5.666-1.476A11.95 11.95 0 0012 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 21.75a9.717 9.717 0 01-4.953-1.354l-.355-.21-3.695.962.983-3.595-.23-.37A9.712 9.712 0 012.25 12C2.25 6.615 6.615 2.25 12 2.25S21.75 6.615 21.75 12 17.385 21.75 12 21.75z" />
                </svg>
                Chat with Us on WhatsApp
              </a>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
