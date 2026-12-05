"use client";

import Link from "next/link";
import { useEffect } from "react";

type ErrorPageProps = {
  error: Error & {
    digest?: string;
  };
  reset: () => void;
};

export default function ErrorPage({ error, reset }: ErrorPageProps) {
  useEffect(() => {
    // Keep the error available for debugging without exposing details to users.
    console.error("Application route error:", error);
  }, [error]);

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#0B0B0D] px-6 py-16 text-[#F5F2E9]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 left-1/2 h-96 w-96 -translate-x-1/2 rounded-full bg-red-500/[0.07] blur-[120px]"
      />

      <div className="relative z-10 mx-auto w-full max-w-lg text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-red-400/20 bg-red-400/8 text-3xl">
          !
        </div>

        <p className="mt-7 text-xs font-bold uppercase tracking-[0.25em] text-[#D6A84B]">
          Something went wrong
        </p>

        <h1 className="mt-3 text-3xl font-extrabold sm:text-4xl">
          An unexpected error occurred.
        </h1>

        <p className="mx-auto mt-4 max-w-md text-sm leading-7 text-white/50">
          Something interrupted this page. You can try again or return to the
          home page.
        </p>

        {error.digest && (
          <p className="mt-5 font-mono text-[10px] text-white/30">
            Error reference: {error.digest}
          </p>
        )}

        <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">
          <button
            type="button"
            onClick={reset}
            className="rounded-xl bg-[#D6A84B] px-6 py-3 text-sm font-bold text-[#17130B] transition hover:bg-[#E6BD69] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E6BD69]"
          >
            Try Again
          </button>

          <Link
            href="/"
            className="rounded-xl border border-white/10 bg-white/4 px-6 py-3 text-sm font-bold text-white transition hover:border-[#D6A84B]/40 hover:bg-white/8 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E6BD69]"
          >
            Back to Home
          </Link>
        </div>

        <p className="mt-12 font-mono text-[10px] tracking-[0.2em] text-white/25">
          POKEDEV AI
        </p>
      </div>
    </main>
  );
}
