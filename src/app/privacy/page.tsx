import React from "react";
import Link from "next/link";
import { Music, ArrowLeft } from "lucide-react";

export default function PrivacyPage() {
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
            <h1 className="text-2xl font-bold text-white">Privacy Policy</h1>
            <p className="text-text-subdued text-sm">Last updated: May 2026</p>
          </div>
        </div>

        <div className="bg-bg-elevated/40 backdrop-blur-xl border border-white/5 rounded-3xl p-8 shadow-2xl space-y-6 text-text-subdued leading-relaxed">
          <section>
            <h2 className="text-lg font-semibold text-white mb-3">1. Information We Collect</h2>
            <p>We collect information you provide during account registration, including your email address and display name. We also collect data about your usage of the Service, such as songs you play and playlists you create.</p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-white mb-3">2. How We Use Your Information</h2>
            <p>Your information is used to provide, maintain, and improve the Service, including personalizing your experience, syncing your playlists across devices, and communicating with you about the Service.</p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-white mb-3">3. Data Storage & Security</h2>
            <p>Your data is stored securely using Supabase, a managed backend service. We implement industry-standard security measures to protect your personal information. However, no method of transmission over the internet is 100% secure.</p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-white mb-3">4. Third-Party Services</h2>
            <p>We use the following third-party services:</p>
            <ul className="list-disc pl-5 mt-2 space-y-1">
              <li><strong>Supabase</strong> &mdash; Authentication and database storage</li>
              <li><strong>JioSaavn API</strong> &mdash; Music metadata and streaming</li>
              <li><strong>Google OAuth</strong> &mdash; Optional social sign-in</li>
            </ul>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-white mb-3">5. Cookies</h2>
            <p>We use essential cookies for authentication and session management. We do not use tracking cookies or third-party analytics cookies.</p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-white mb-3">6. Your Rights</h2>
            <p>You may request access to, correction of, or deletion of your personal data at any time. Contact the developer to exercise these rights. You may also delete your account and associated data through your account settings.</p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-white mb-3">7. Data Retention</h2>
            <p>We retain your data for as long as your account is active. If you delete your account, your personal data is removed within 30 days. Liked songs and playlist data may be retained in anonymized form.</p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-white mb-3">8. Changes to This Policy</h2>
            <p>We may update this Privacy Policy from time to time. We will notify users of material changes via email or through the Service.</p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-white mb-3">9. Contact</h2>
            <p>For privacy-related inquiries, please reach out via <a href="https://coderhimanshu.in" target="_blank" rel="noopener noreferrer" className="text-brand hover:underline">coderhimanshu.in</a>.</p>
          </section>
        </div>
      </div>
    </div>
  );
}
