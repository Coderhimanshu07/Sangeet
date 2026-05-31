import React from "react";
import Link from "next/link";
import { Music, ArrowLeft } from "lucide-react";

export default function TermsPage() {
  return (
    <div className="min-h-screen w-full bg-bg-base px-4 py-10">
      <div className="max-w-3xl mx-auto">
        <Link href="/" className="inline-flex items-center gap-2 text-text-subdued hover:text-white transition-colors mb-8">
          <ArrowLeft size={18} />
          <span>Back to Home</span>
        </Link>

        <div className="flex items-center gap-3 mb-8">
          <div className="w-10 h-10 rounded-xl bg-brand flex items-center justify-center text-white shadow-lg shadow-brand/20">
            <Music size={22} fill="currentColor" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">Terms & Conditions</h1>
            <p className="text-text-subdued text-sm">Last updated: May 2026</p>
          </div>
        </div>

        <div className="bg-bg-elevated/40 backdrop-blur-xl border border-white/5 rounded-3xl p-8 shadow-2xl space-y-6 text-text-subdued leading-relaxed">
          <section>
            <h2 className="text-lg font-semibold text-white mb-3">1. Acceptance of Terms</h2>
            <p>By accessing or using संGeet (&ldquo;the Service&rdquo;), you agree to be bound by these Terms & Conditions. If you do not agree, please do not use the Service.</p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-white mb-3">2. Description of Service</h2>
            <p>संGeet is a music streaming platform that allows users to search, play, and curate playlists. The Service streams audio content from third-party sources and requires an internet connection.</p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-white mb-3">3. User Accounts</h2>
            <p>You are responsible for maintaining the confidentiality of your account credentials and for all activities under your account. You must provide accurate information during registration.</p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-white mb-3">4. Acceptable Use</h2>
            <p>You agree not to misuse the Service, including but not limited to: interfering with the Service, accessing it through automated means, or using it for any unlawful purpose.</p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-white mb-3">5. Intellectual Property</h2>
            <p>All content streamed through the Service is owned by their respective rights holders. संGeet does not claim ownership of any audio content. You may not redistribute or reproduce copyrighted material without permission.</p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-white mb-3">6. Limitation of Liability</h2>
            <p>संGeet is provided &ldquo;as is&rdquo; without warranties of any kind. We are not liable for any damages arising from your use of the Service, including service interruptions or data loss.</p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-white mb-3">7. Changes to Terms</h2>
            <p>We reserve the right to update these terms at any time. Continued use of the Service after changes constitutes acceptance of the new terms.</p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-white mb-3">8. Contact</h2>
            <p>For questions about these terms, please contact the developer at <a href="https://coderhimanshu.in" target="_blank" rel="noopener noreferrer" className="text-brand hover:underline">coderhimanshu.in</a>.</p>
          </section>
        </div>
      </div>
    </div>
  );
}
