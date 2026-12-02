import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "Learn how PokeDev AI handles account information, submitted code, AI analysis, and application data.",
  alternates: {
    canonical: "/privacy",
  },
  robots: {
    index: true,
    follow: true,
  },
};

const sections = [
  {
    title: "Information We Handle",
    content:
      "PokeDev AI may store account information such as your name, email address, password hash, selected companion, XP, and learning progress. When you use the debugging feature, submitted code, error messages, additional context, and generated analysis results may be stored in your analysis history.",
  },
  {
    title: "AI Processing",
    content:
      "Code and debugging information submitted for analysis are sent to Groq's AI service to generate suggestions. Submitted code is analyzed as text and is not executed by PokeDev AI. Do not submit passwords, API keys, access tokens, or other confidential information.",
  },
  {
    title: "Storage and Services",
    content:
      "The project uses MongoDB for application data, Groq for AI-powered analysis, and Upstash Redis for rate limiting. PokeDev AI does not currently provide account verification or password-reset emails.",
  },
  {
    title: "Account and Analysis Data",
    content:
      "Authentication and progress information may be retained while an account is in use. Individual saved analyses can be deleted through the available history functionality. The project currently does not provide a self-service account deletion feature.",
  },
  {
    title: "Security",
    content:
      "The application uses measures such as password hashing, hashed authentication tokens, and server-side API credentials. No online service can guarantee absolute security.",
  },
  {
    title: "Project Scope",
    content:
      "PokeDev AI is a portfolio and educational project. Its features and data practices may change as the project evolves.",
  },
];

export default function PrivacyPage() {
  return (
    <main className="min-h-screen bg-[#0B0B0D] px-5 py-20 text-white sm:px-8">
      <div className="mx-auto max-w-3xl">
        <Link href="/" className="text-sm text-[#D6A84B] hover:text-[#E6BD69]">
          ← Back to home
        </Link>

        <p className="mt-10 text-xs font-semibold uppercase tracking-[0.25em] text-[#D6A84B]">
          PokeDev AI
        </p>

        <h1 className="mt-3 text-4xl font-bold tracking-tight sm:text-5xl">
          Privacy Policy
        </h1>

        <p className="mt-4 text-sm text-white/40">
          Last updated: December 2, 2026
        </p>

        <p className="mt-8 leading-7 text-white/65">
          This policy explains how information is handled when you use PokeDev
          AI, a developer learning and AI debugging portfolio project.
        </p>

        <div className="mt-12 space-y-9">
          {sections.map((section) => (
            <section key={section.title}>
              <h2 className="text-xl font-semibold text-[#E6BD69]">
                {section.title}
              </h2>
              <p className="mt-3 leading-7 text-white/60">{section.content}</p>
            </section>
          ))}

          <section>
            <h2 className="text-xl font-semibold text-[#E6BD69]">Contact</h2>
            <p className="mt-3 leading-7 text-white/60">
              For project-related questions, privacy concerns, or feedback, you
              can contact the project maintainer through the{" "}
              <a
                href="https://github.com/OmBaisane/PokeDev-AI/issues"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#D6A84B] underline underline-offset-4 hover:text-[#E6BD69]"
              >
                PokeDev AI GitHub Issues page
              </a>
              .
            </p>
          </section>
        </div>
      </div>
    </main>
  );
}
