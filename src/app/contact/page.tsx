import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowUpRight,
  Clock3,
  Mail,
  Music,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { ContactForm } from "@/components/ContactForm";

export const metadata: Metadata = {
  title: "Contact Developer | Sangeet",
  description:
    "Got a question, feedback, or an idea? Send a message to the developer of Sangeet.",
};

export default function ContactPage() {
  return (
    <div className="w-full bg-bg-base px-4 py-8 md:px-6 md:py-12">
      <div className="mx-auto max-w-6xl">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm font-medium text-text-subdued transition-colors hover:text-white"
        >
          <ArrowLeft size={18} />
          Back to Home
        </Link>

        <div className="mt-8 grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-start lg:gap-14">
          {/* Intro / story column */}
          <section className="lg:sticky lg:top-24">
            <div className="mb-6 flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-brand text-white shadow-lg shadow-brand/25">
                <Music size={22} fill="currentColor" />
              </div>
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-brand">
                  Sangeet / Contact
                </p>
                <p className="text-sm text-text-subdued">A direct line to the maker</p>
              </div>
            </div>

            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-brand/25 bg-brand/10 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-brand">
              <Sparkles size={13} />
              Let&apos;s build something good
            </div>

            <h1 className="text-4xl font-black leading-[1.1] tracking-tight text-white sm:text-5xl">
              Have something in mind?
              <span className="mt-2 block bg-gradient-to-r from-brand to-brand-hover bg-clip-text text-transparent">
                Let&apos;s talk.
              </span>
            </h1>

            <p className="mt-5 max-w-lg text-base leading-relaxed text-text-subdued">
              A bug, a feature idea, a collaboration, or just feedback on your
              favourite playlist — every note reaches me directly. No forms in
              the void, no automated runaround.
            </p>

            <div className="mt-7 h-px w-full bg-gradient-to-r from-brand/60 via-white/10 to-transparent" />

            <div className="mt-7 grid gap-3 sm:grid-cols-2">
              <div className="rounded-2xl border border-white/5 bg-bg-elevated/40 p-4">
                <ShieldCheck size={18} className="mb-3 text-brand" />
                <p className="text-sm font-semibold text-white">Straight to my inbox</p>
                <p className="mt-1.5 text-xs leading-relaxed text-text-subdued">
                  Your message lands at the email address below.
                </p>
              </div>
              <div className="rounded-2xl border border-white/5 bg-bg-elevated/40 p-4">
                <Clock3 size={18} className="mb-3 text-brand" />
                <p className="text-sm font-semibold text-white">Read personally</p>
                <p className="mt-1.5 text-xs leading-relaxed text-text-subdued">
                  I usually reply within a day. No bots on the other side.
                </p>
              </div>
            </div>

            <div className="group mt-6 rounded-2xl border border-brand/20 bg-gradient-to-br from-brand/10 to-transparent p-5">
              <div className="mb-2 flex items-center gap-2 text-brand">
                <Mail size={16} />
                <span className="text-[11px] font-semibold uppercase tracking-[0.18em]">
                  Prefer plain email?
                </span>
              </div>
              <a
                href="mailto:info@coderhimanshu.in"
                className="inline-flex items-center gap-2 text-lg font-bold text-white transition-colors hover:text-brand sm:text-xl"
              >
                info@coderhimanshu.in
                <ArrowUpRight
                  size={18}
                  className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                />
              </a>
              <p className="mt-2 text-xs text-text-subdued">
                The fastest way to reach me outside the app.
              </p>
            </div>

            <p className="mt-8 text-sm italic leading-relaxed text-text-subdued/80">
              &ldquo;Good music brings people together. A good conversation does
              the same.&rdquo;
            </p>
          </section>

          {/* Form column */}
          <ContactForm />
        </div>
      </div>
    </div>
  );
}
