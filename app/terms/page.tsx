import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Terms of Use",
  description:
    "Read the terms and conditions for using PokeDev AI's AI debugging and developer learning features.",
  alternates: {
    canonical: "/terms",
  },
  robots: {
    index: true,
    follow: true,
  },
};

const sections = [
  {
    title: "Project Purpose",
    content:
      "PokeDev AI is a portfolio and educational project designed to demonstrate AI-powered debugging assistance and gamified developer learning features.",
  },
  {
    title: "Acceptable Use",
    content:
      "You agree not to misuse the application, attempt unauthorized access, interfere with its services, or submit malicious content intended to compromise the platform.",
  },
  {
    title: "AI-Generated Suggestions",
    content:
      "AI-generated explanations, debugging suggestions, and code examples may be incomplete or incorrect. Always review, test, and understand suggested changes before using them in your projects. PokeDev AI does not guarantee that an AI-generated solution will work.",
  },
  {
    title: "Your Content",
    content:
      "You are responsible for the code, error messages, and other information you submit. Only submit content you have permission to use. Avoid sharing secrets, credentials, private keys, or confidential information.",
  },
  {
    title: "Availability and Changes",
    content:
      "Features, integrations, and application availability may change during development. The project is provided without a guarantee of uninterrupted availability or error-free operation.",
  },
  {
    title: "Limitation",
    content:
      "PokeDev AI is provided for learning, demonstration, and portfolio purposes. Do not rely on it as a substitute for professional security reviews, production testing, or expert technical advice.",
  },
];

export default function TermsPage() {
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
          Terms of Use
        </h1>

        <p className="mt-4 text-sm text-white/40">
          Last updated: December 2, 2026
        </p>

        <p className="mt-8 leading-7 text-white/65">
          By accessing or using PokeDev AI, you agree to these basic terms.
          Please read them before using the application.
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
              For questions about these terms or the project, you can contact
              the project maintainer through the{" "}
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
