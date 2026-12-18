"use client";

import React, { useRef, useState } from "react";
import {
  AtSign,
  CheckCircle2,
  Loader2,
  MessageSquareText,
  Send,
  UserRound,
  Phone,
} from "lucide-react";

type Status = "idle" | "loading" | "success" | "error";

const inputClass =
  "w-full rounded-xl border border-white/10 bg-bg-base/70 px-4 py-3.5 text-sm text-white placeholder:text-text-subdued/70 outline-none transition-all focus:border-brand/70 focus:ring-2 focus:ring-brand/25 hover:border-white/20";

const iconClass = "absolute left-4 top-1/2 -translate-y-1/2 text-text-subdued";

export function ContactForm() {
  const formRef = useRef<HTMLFormElement>(null);
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setStatus("loading");

    const data = new FormData(event.currentTarget);
    const payload = {
      fullName: data.get("fullName"),
      phone: data.get("phone"),
      email: data.get("email"),
      subject: data.get("subject"),
      message: data.get("message"),
      company: data.get("company"),
    };

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const result = (await response.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
        message?: string;
      };

      if (!response.ok || !result.ok) {
        throw new Error(result.error || "Could not send your message. Please try again.");
      }

      formRef.current?.reset();
      setStatus("success");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
      setStatus("error");
    }
  }

  return (
    <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-bg-elevated/50 p-6 shadow-2xl backdrop-blur-xl md:p-8">
      <div className="pointer-events-none absolute -right-20 -top-20 h-52 w-52 rounded-full bg-brand/10 blur-3xl" />

      <div className="relative mb-7">
        <div className="mb-3 flex items-center gap-2 text-brand">
          <span className="h-px w-8 bg-brand/60" />
          <span className="text-[11px] font-semibold uppercase tracking-[0.2em]">
            The form
          </span>
        </div>
        <h2 className="text-2xl font-bold text-white">Send a message</h2>
        <p className="mt-2 text-sm leading-relaxed text-text-subdued">
          Fill in the details below. I read every message personally.
        </p>
      </div>

      {status === "success" && (
        <div
          role="status"
          aria-live="polite"
          className="relative mb-6 flex items-start gap-3 rounded-2xl border border-brand/30 bg-brand/10 px-4 py-3.5"
        >
          <CheckCircle2 size={20} className="mt-0.5 shrink-0 text-brand" />
          <div>
            <p className="text-sm font-semibold text-white">Message sent successfully</p>
            <p className="mt-1 text-xs leading-relaxed text-text-subdued">
              Thanks for reaching out. Your query is on its way to my inbox.
            </p>
          </div>
        </div>
      )}

      {status === "error" && error && (
        <div
          role="alert"
          aria-live="polite"
          className="relative mb-6 rounded-2xl border border-red-500/30 bg-red-500/10 px-4 py-3.5 text-sm text-red-200"
        >
          {error}
        </div>
      )}

      <form ref={formRef} onSubmit={handleSubmit} className="relative space-y-5">
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="fullName" className="mb-2 block text-xs font-semibold uppercase tracking-wider text-text-subdued">
              Full name
            </label>
            <div className="relative">
              <UserRound size={17} className={iconClass} aria-hidden="true" />
              <input
                id="fullName"
                name="fullName"
                type="text"
                required
                maxLength={100}
                autoComplete="name"
                placeholder="Your full name"
                className={`${inputClass} pl-11`}
              />
            </div>
          </div>

          <div>
            <label htmlFor="phone" className="mb-2 block text-xs font-semibold uppercase tracking-wider text-text-subdued">
              Contact number
            </label>
            <div className="relative">
              <Phone size={17} className={iconClass} aria-hidden="true" />
              <input
                id="phone"
                name="phone"
                type="tel"
                required
                minLength={7}
                maxLength={20}
                pattern="[0-9+\-\s()]{7,20}"
                autoComplete="tel"
                placeholder="+91 98765 43210"
                className={`${inputClass} pl-11`}
              />
            </div>
          </div>
        </div>

        <div>
          <label htmlFor="email" className="mb-2 block text-xs font-semibold uppercase tracking-wider text-text-subdued">
            Email address
          </label>
          <div className="relative">
            <AtSign size={17} className={iconClass} aria-hidden="true" />
            <input
              id="email"
              name="email"
              type="email"
              required
              maxLength={150}
              autoComplete="email"
              placeholder="you@example.com"
              className={`${inputClass} pl-11`}
            />
          </div>
        </div>

        <div>
          <label htmlFor="subject" className="mb-2 block text-xs font-semibold uppercase tracking-wider text-text-subdued">
            Subject
          </label>
          <div className="relative">
            <MessageSquareText size={17} className={iconClass} aria-hidden="true" />
            <input
              id="subject"
              name="subject"
              type="text"
              required
              maxLength={150}
              placeholder="What would you like to talk about?"
              className={`${inputClass} pl-11`}
            />
          </div>
        </div>

        <div>
          <label htmlFor="message" className="mb-2 block text-xs font-semibold uppercase tracking-wider text-text-subdued">
            Message
          </label>
          <textarea
            id="message"
            name="message"
            required
            rows={5}
            maxLength={5000}
            placeholder="Tell me a little more about it..."
            className={`${inputClass} resize-none leading-relaxed`}
          />
          <p className="mt-2 text-right text-[11px] text-text-subdued/70">
            The more context, the better I can help.
          </p>
        </div>

        {/* Honeypot field — hidden from humans, used to quietly reject bots. */}
        <div className="hidden" aria-hidden="true">
          <label htmlFor="company">Company</label>
          <input
            id="company"
            name="company"
            type="text"
            tabIndex={-1}
            autoComplete="off"
          />
        </div>

        <button
          type="submit"
          disabled={status === "loading"}
          className="group flex w-full items-center justify-center gap-2.5 rounded-xl bg-brand px-6 py-4 text-sm font-bold text-white shadow-lg shadow-brand/25 transition-all hover:bg-brand-hover hover:shadow-brand/40 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-70"
        >
          {status === "loading" ? (
            <>
              <Loader2 size={18} className="animate-spin" />
              Sending your message...
            </>
          ) : (
            <>
              <Send size={18} className="transition-transform group-hover:translate-x-0.5" />
              Send message
            </>
          )}
        </button>
      </form>

      <div className="relative mt-6 flex flex-col items-center justify-between gap-3 border-t border-white/5 pt-6 sm:flex-row">
        <p className="text-xs text-text-subdued">
          Or write directly to{" "}
          <a
            href="mailto:info@coderhimanshu.in"
            className="font-semibold text-brand transition-colors hover:text-brand-hover hover:underline"
          >
            info@coderhimanshu.in
          </a>
        </p>
        <button
          type="button"
          onClick={() => formRef.current?.reset()}
          className="text-xs font-medium text-text-subdued transition-colors hover:text-white"
        >
          Clear form
        </button>
      </div>
    </div>
  );
}
